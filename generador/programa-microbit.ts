/**
 * GENERADOR DE SEÑALES Y OSCILOSCOPIO · fisicabit.com
 * Programa para la micro:bit (V2 recomendada; en la V1 funciona con menos calidad).
 * Se maneja desde fisicabit.com → EXTRAS → GENERADOR DE SEÑALES u OSCILOSCOPIO.
 *
 * Pines: P0, P1 y P2 (la masa es GND). Cada uno puede ser una SALIDA del
 * generador o una ENTRADA del osciloscopio.
 *
 * Salidas. La micro:bit no tiene un conversor digital-analógico: su «salida
 * analógica» es PWM, una cuadrada muy rápida (la portadora) a la que se le
 * cambia el ancho. Con una resistencia y un capacitor (filtro RC) queda una
 * tensión que sigue la forma de onda. Dos modos:
 *   0 · Formas de onda: seno, cuadrada, triangular, rampas, ruido, continua y
 *       arbitraria, de 0,001 Hz a 2 kHz, cada pin con su frecuencia. Es
 *       síntesis digital directa: un acumulador de fase y una tabla.
 *   1 · PWM directo: una cuadrada hecha por el temporizador de la placa, de
 *       4 Hz a decenas de kHz, la misma frecuencia en los tres pines y un
 *       ciclo de trabajo para cada uno.
 *
 * Entradas (de 0 a 3,3 V, nunca más ni tensiones negativas). Dos maneras:
 *   · Captura: guarda un tramo de muestras lo más rápido que puede, con
 *     disparo por flanco y muestras anteriores al disparo, y lo manda entero.
 *   · Registro: para señales lentas, manda cada muestra apenas la toma.
 * El osciloscopio va solo en la variante USB: con Bluetooth el programa no
 * entra en la micro:bit V1 y la transmisión sería demasiado lenta.
 *
 * Botón A: iniciar / detener el generador.
 */
const SALIDAS = [AnalogPin.P0, AnalogPin.P1, AnalogPin.P2]
const DIGITALES = [DigitalPin.P0, DigitalPin.P1, DigitalPin.P2]
const CICLO = 268435456                 // 2^28: una vuelta completa de la fase
const V1 = control.hardwareVersion().charAt(0) == "1"

let portadora = V1 ? 512 : 64           // período del PWM, en microsegundos
let modo = 0                            // 0: formas de onda · 1: PWM directo
let marcha = false
let cambio = false                      // hay que volver a preparar las salidas
let informe = 0
let vueltas = 0                         // actualizaciones por segundo, medidas
let porBluetooth = false

// Un valor por salida (P0, P1, P2)
let forma = [1, 0, 0]                   // 0 apagada · 1 seno · 2 cuadrada · 3 triangular · 4 ruido · 5 continua · 6 arbitraria
let frec = [100000, 100000, 100000]     // frecuencia en milihertz
let amp = [1023, 1023, 1023]            // pico a pico: 0..1023 es 0..3,3 V
let nivel = [512, 512, 512]             // centro de la onda
let fase = [0, 0, 0]                    // 0..255 es 0..360°
let ancho = [128, 128, 128]             // ciclo de trabajo o simetría: 0..256
let sucio = [true, true, true]
let tabla = [pins.createBuffer(256), pins.createBuffer(256), pins.createBuffer(256)]
let arbi = [pins.createBuffer(64), pins.createBuffer(64), pins.createBuffer(64)]
let ph = [0, 0, 0]                      // fase actual, de 0 a CICLO
let inc = [0, 0, 0]                     // avance de la fase por microsegundo (o por milisegundo)
let lento = [false, false, false]
let ultimo = [-1, -1, -1]               // último valor escrito (-1: pin sin usar · -2: hay que prepararlo)

// Barrido de frecuencia
let barre = [0, 0, 0]                   // 0 no · 1 repetir · 2 ida y vuelta · 3 una vez
let bF1 = [100000, 100000, 100000]
let bF2 = [1000000, 1000000, 1000000]
let bMs = [10000, 10000, 10000]
let bLog = [1, 1, 1]
let bT = [0, 0, 0]

// PWM directo
let pwmPeriodo = 1000                   // microsegundos
let pwmAncho = [512, 0, 0]              // 0..1023

let entrada = ""
let botonA = false

// Reloj de las formas de onda
let gOn = false
let gT0 = 0
let gResto = 0

// Osciloscopio
let entra = [false, false, false]       // pines que se usan como entradas
//SIN-BT (
let sucesos = 0                         // órdenes recibidas y toques del botón
let oPide = false                       // hay una captura pedida
let oCancela = false
let oId = 0
let oN = 200                            // muestras por canal
let oBytes = 1                          // 1: 8 bits · 2: 10 bits
let oDt = 0                             // microsegundos entre muestras (0: lo más rápido posible)
let oModo = 0                           // 0 sin disparo · 1 automático · 2 normal
let oPin = 1                            // pin que dispara
let oNivel = 512
let oSube = true
let oPre = 0                            // muestras anteriores al disparo
let oEspera = 200                       // automático: milisegundos que espera el disparo
let oBuf: Buffer[] = [null, null, null]
let sDt = 0                             // registro: microsegundos entre muestras (0: apagado)
let sProx = 0
let sCuenta = 0
let sMs = 0
let sBuf = pins.createBuffer(6)
//SIN-BT )

function ponerFrecuencia(c: number, mHz: number) {
    // Por debajo de 4 Hz la fase avanza por milisegundo: así la frecuencia
    // se puede ajustar de a millonésimas de hertz.
    if (mHz < 4000) {
        lento[c] = true
        inc[c] = Math.round(mHz * 268.435456)
    } else {
        lento[c] = false
        inc[c] = Math.round(mHz * 0.268435456)
    }
}

// Un ciclo de la onda en 256 puntos de 8 bits, ya con amplitud, centro y fase
function armarTabla(c: number) {
    const t = tabla[c]
    const f = forma[c]
    const a = amp[c] / 8
    const n0 = nivel[c] / 4
    const s = ancho[c] / 256
    for (let i = 0; i < 256; i++) {
        const p = (i + fase[c]) & 255
        let w = 0
        if (f == 1) {
            w = Math.sin(p * 0.02454369260617026)
        } else if (f == 2) {
            w = p < ancho[c] ? 1 : -1
        } else if (f == 3) {
            if (ancho[c] >= 256) {
                w = ((p + 128) & 255) / 128 - 1
            } else if (ancho[c] <= 0) {
                w = 1 - ((p + 128) & 255) / 128
            } else {
                let q = p / 256 + s / 2
                if (q >= 1) q -= 1
                w = q < s ? 2 * q / s - 1 : 1 - 2 * (q - s) / (1 - s)
            }
        } else if (f == 6) {
            const j = p >> 2
            const y0 = arbi[c].getUint8(j)
            const y1 = arbi[c].getUint8((j + 1) & 63)
            w = (y0 + (y1 - y0) * (p & 3) / 4) / 127.5 - 1
        }
        t.setUint8(i, Math.constrain(Math.round(n0 + a * w), 0, 255))
    }
}

function sincronizar() {
    for (let c = 0; c < 3; c++) {
        ph[c] = 0
        bT[c] = 0
    }
}

function reiniciarSalidas() {
    for (let c = 0; c < 3; c++) {
        if (ultimo[c] != -1) ultimo[c] = -2
    }
}

function dibujar() {
    if (marcha) {
        basic.showLeds(`
            . . . . .
            . # . . .
            # . # . #
            . . . # .
            . . . . .
            `, 0)
    } else {
        basic.showLeds(`
            . . . . .
            . . . . .
            # # # # #
            . . . . .
            . . . . .
            `, 0)
    }
}

// Prepara los pines según la configuración actual
function aplicar() {
    cambio = false
    if (!marcha) {
        for (let c = 0; c < 3; c++) {
            if (ultimo[c] != -1) pins.digitalWritePin(DIGITALES[c], 0)
            ultimo[c] = -1
        }
        dibujar()
        return
    }
    if (modo == 1) {
        for (let c = 0; c < 3; c++) {
            if (entra[c]) continue
            if (pwmAncho[c] == 0 && ultimo[c] == -1) continue      // un pin que nunca se usó se deja como está
            pins.analogWritePin(SALIDAS[c], pwmAncho[c])
            pins.analogSetPeriod(SALIDAS[c], pwmPeriodo)
            pins.analogWritePin(SALIDAS[c], pwmAncho[c])
            ultimo[c] = -2
        }
    } else {
        for (let c = 0; c < 3; c++) {
            if (forma[c] == 0 || entra[c]) {
                if (ultimo[c] != -1) pins.digitalWritePin(DIGITALES[c], 0)
                ultimo[c] = -1
                continue
            }
            if (sucio[c]) {
                armarTabla(c)
                sucio[c] = false
            }
            if (barre[c] == 0) ponerFrecuencia(c, frec[c])
            if (ultimo[c] < 0) {
                pins.analogWritePin(SALIDAS[c], 0)
                pins.analogSetPeriod(SALIDAS[c], portadora)
                ultimo[c] = 0
            }
        }
    }
    dibujar()
}

//SIN-BT (
// Reparte los pines: los de la máscara pasan a ser entradas del osciloscopio
function reservar(m: number) {
    for (let c = 0; c < 3; c++) {
        const e = (m & (1 << c)) != 0
        if (e == entra[c]) continue
        entra[c] = e
        if (e) {
            ultimo[c] = -1
            pins.analogReadPin(SALIDAS[c])      // con leerlo una vez deja de ser salida
        }
        cambio = true
    }
}
//SIN-BT )

function barrer(c: number, e: number) {
    const T = bMs[c]
    bT[c] += e
    let u = 0
    if (barre[c] == 3) {
        if (bT[c] > T) bT[c] = T
        u = bT[c] / T
    } else if (barre[c] == 2) {
        while (bT[c] >= 2 * T) bT[c] -= 2 * T
        u = bT[c] / T
        if (u > 1) u = 2 - u
    } else {
        while (bT[c] >= T) bT[c] -= T
        u = bT[c] / T
    }
    if (bLog[c] == 1) ponerFrecuencia(c, bF1[c] * Math.pow(bF2[c] / bF1[c], u))
    else ponerFrecuencia(c, bF1[c] + (bF2[c] - bF1[c]) * u)
}

function responder(r: string, bt: boolean) {
    //BT if (bt) { bluetooth.uartWriteString(r + "\n"); return }
    serial.writeString(r + "\n")
}

// Órdenes que manda la página, una por línea y separadas por comas
function orden(texto: string, bt: boolean) {
    const txt = texto.trim()
    if (txt.length == 0) return
    const p = txt.split(",")
    const o = p[0]
    const n: number[] = []
    for (let i = 1; i < p.length; i++) n.push(parseInt(p[i]) | 0)
    const c = n.length > 0 ? n[0] : -1
    const canal = c >= 0 && c < 3
    let r = "K"
    if (o == "?") {
        // El último dato avisa si este programa trae el osciloscopio (la variante Bluetooth no)
        r = "GEN,2," + (V1 ? 1 : 2) + "," + portadora + "," + (marcha ? 1 : 0) + "," + modo
//SIN-BT (
        r = r + ",1"
//SIN-BT )
        //BT r = r + ",0"
    } else if (o == "C" && canal && n.length >= 7) {
        forma[c] = Math.constrain(n[1], 0, 6)
        frec[c] = Math.constrain(n[2], 1, 2000000)
        amp[c] = Math.constrain(n[3], 0, 1023)
        nivel[c] = Math.constrain(n[4], 0, 1023)
        fase[c] = n[5] & 255
        ancho[c] = Math.constrain(n[6], 0, 256)
        sucio[c] = true
        cambio = true
    } else if (o == "F" && canal && n.length >= 2) {
        frec[c] = Math.constrain(n[1], 1, 2000000)
        if (barre[c] == 0) ponerFrecuencia(c, frec[c])
    } else if (o == "A" && canal && p.length >= 4) {
        const h = p[3]
        for (let i = 0; i + 1 < h.length; i += 2) {
            arbi[c].setUint8((n[1] + (i >> 1)) & 63, parseInt(h.substr(i, 2), 16) | 0)
        }
        sucio[c] = true
        cambio = true
    } else if (o == "B" && canal && n.length >= 6) {
        barre[c] = Math.constrain(n[1], 0, 3)
        bF1[c] = Math.constrain(n[2], 1, 2000000)
        bF2[c] = Math.constrain(n[3], 1, 2000000)
        bMs[c] = Math.max(n[4], 100)
        bLog[c] = n[5]
        bT[c] = 0
        if (barre[c] == 0) ponerFrecuencia(c, frec[c])
    } else if (o == "P" && n.length >= 4) {
        pwmPeriodo = Math.constrain(n[0], 4, 262000)
        for (let i = 0; i < 3; i++) pwmAncho[i] = Math.constrain(n[i + 1], 0, 1023)
        cambio = true
    } else if (o == "M" && n.length >= 1) {
        modo = n[0] == 1 ? 1 : 0
        reiniciarSalidas()
        cambio = true
    } else if (o == "W" && n.length >= 1) {
        portadora = Math.constrain(n[0], 16, 20000)
        reiniciarSalidas()
        cambio = true
    } else if (o == "R" && n.length >= 1) {
        marcha = n[0] == 1
        sincronizar()
        cambio = true
    } else if (o == "Y") {
        sincronizar()
//SIN-BT (
    } else if (o == "E" && n.length >= 1) {
        reservar(n[0] & 7)
    } else if (o == "O" && n.length >= 10) {
        oId = n[0]
        oN = Math.constrain(n[1], 16, V1 ? 256 : 1000)
        oBytes = n[2] == 2 ? 2 : 1
        oDt = Math.constrain(n[3], 0, 1000000)
        oModo = Math.constrain(n[4], 0, 2)
        oPin = n[5]
        oNivel = Math.constrain(n[6], 0, 1023)
        oSube = n[7] != 0
        oPre = Math.constrain(n[8], 0, oN - 1)
        oEspera = Math.constrain(n[9], 10, 10000)
        sDt = 0
        oPide = true
    } else if (o == "S" && n.length >= 1) {
        sDt = n[0] <= 0 ? 0 : Math.constrain(n[0], 500, 10000000)
        sProx = control.micros()
        sCuenta = 0
        sMs = 0
        oPide = false
        oCancela = true
    } else if (o == "X") {
        oPide = false
        oCancela = true
        sDt = 0
//SIN-BT )
    } else {
        r = "E"
    }
    informe = 2
//SIN-BT (
    sucesos++
//SIN-BT )
    porBluetooth = bt
    responder(r, bt)
}

// Lee lo que haya llegado por USB sin detener el programa
function leerSerie() {
    const s = serial.readString()
    if (s.length == 0) return
    entrada = entrada + s
    let i = entrada.indexOf("\n")
    while (i >= 0) {
        const linea = entrada.substr(0, i)
        entrada = entrada.substr(i + 1)
        orden(linea, false)
        i = entrada.indexOf("\n")
    }
    if (entrada.length > 120) entrada = ""
}

function revisarBoton() {
    const a = input.buttonIsPressed(Button.A)
    if (a && !botonA) {
        marcha = !marcha
        sincronizar()
        cambio = true
//SIN-BT (
        sucesos++
//SIN-BT )
    }
    botonA = a
}

// Una vuelta de las formas de onda: mira el reloj, avanza la fase de cada
// salida y escribe el valor que toca.
function paso(t: number) {
    if (!marcha || modo != 0) {
        gOn = false
        return
    }
    if (!gOn) {
        gOn = true
        gT0 = t
        gResto = 0
    }
    const dt = (t - gT0) & 0x3fffffff
    gT0 = t
    gResto += dt
    let ms = 0
    if (gResto >= 1000) {
        ms = Math.idiv(gResto, 1000)
        gResto -= ms * 1000
    }
    for (let c = 0; c < 3; c++) {
        const f = forma[c]
        if (f == 0 || entra[c]) continue
        let v = nivel[c]
        if (f != 5) {
            const avance = lento[c] ? ms : dt
            if (avance > 0) {
                if (avance <= 1000) ph[c] = (ph[c] + inc[c] * avance) & 0xfffffff
                else ph[c] = (ph[c] + (inc[c] * avance) % CICLO) & 0xfffffff
            }
            if (f == 4) {
                v = Math.constrain(nivel[c] + (((Math.randomRange(0, 1023) - 512) * amp[c]) >> 10), 0, 1023)
            } else {
                v = tabla[c].getUint8(ph[c] >> 20)
                v = (v << 2) | (v >> 6)
            }
        }
        if (v != ultimo[c]) {
            ultimo[c] = v
            pins.analogWritePin(SALIDAS[c], v)
        }
    }
}

// Lo que se hace cada 20 ms: órdenes nuevas, botón y barridos
function atender(e: number) {
    leerSerie()
    revisarBoton()
    if (marcha && modo == 0) {
        for (let c = 0; c < 3; c++) {
            if (barre[c] > 0 && forma[c] > 0) barrer(c, e)
        }
    }
    if (cambio) aplicar()
}

//SIN-BT (
// Registro del osciloscopio: cuando llega la hora lee las entradas y manda
// la muestra enseguida (cuatro cifras hexadecimales por entrada).
function registrar(t: number) {
    const d = (t - sProx) & 0x3fffffff
    if (d >= 0x20000000) return
    sProx = (d > sDt ? t + sDt : sProx + sDt) & 0x3fffffff     // si se atrasó más de una muestra, sigue desde ahora
    let k = 0
    for (let c = 0; c < 3; c++) {
        if (entra[c]) {
            sBuf.setNumber(NumberFormat.UInt16BE, k, pins.analogReadPin(SALIDAS[c]))
            k += 2
        }
    }
    if (k > 0) responder(":" + sBuf.slice(0, k).toHex(), porBluetooth)
    sCuenta++
}

// Captura del osciloscopio: guarda n muestras de cada entrada y las manda.
// La memoria da la vuelta: mientras espera el disparo conserva las últimas,
// así el tramo que se manda incluye lo que pasó antes del disparo.
function capturar() {
    oPide = false
    oCancela = false
    const cual: number[] = []
    let kt = -1
    for (let c = 0; c < 3; c++) {
        if (entra[c]) {
            if (c == oPin) kt = cual.length
            cual.push(c)
        }
    }
    const nc = cual.length
    if (nc == 0) {
        responder("z," + oId, porBluetooth)     // no hay entradas elegidas: avisa que no hay nada
        return
    }
    const n = oN
    const dos = oBytes == 2
    const largo = n * oBytes
    for (let k = 0; k < nc; k++) {
        const c = cual[k]
        if (!oBuf[c] || oBuf[c].length != largo) oBuf[c] = pins.createBuffer(largo)
    }
    const conDisparo = oModo > 0 && kt >= 0
    const pre = conDisparo ? oPre : 0
    const guarda = pre + (n >> 2)           // muestras seguidas que pide antes de aceptar un disparo
    const holgado = oDt >= 1000             // entre muestra y muestra sobra tiempo para atender órdenes
    // Una lectura de prueba: deja listos los pines y mide cuánto tarda cada una
    let t = control.micros()
    for (let k = 0; k < nc; k++) pins.analogReadPin(SALIDAS[cual[k]])
    const entre = Math.idiv((control.micros() - t) & 0x3fffffff, nc)
    let i = 0                               // dónde va la próxima muestra
    let validas = 0                         // muestras seguidas, sin interrupciones
    let marca = 1
    let faltan = conDisparo ? -1 : n        // las que faltan para terminar (-1: espera el disparo)
    let armado = false
    let hubo = 0                            // 0 sin disparo · 1 disparó · 2 se cansó de esperar
    t = control.micros()
    const tArm = t
    let tIni = t
    let tCasa = t
    let prox = t
    while (true) {
        t = control.micros()
        if (oDt > 0) {
            let d = (t - prox) & 0x3fffffff
            while (d >= 0x20000000) {
                t = control.micros()
                d = (t - prox) & 0x3fffffff
            }
            prox = (d > oDt ? t + oDt : prox + oDt) & 0x3fffffff
        }
        paso(t)
        let vt = 0
        for (let k = 0; k < nc; k++) {
            const c = cual[k]
            const v = pins.analogReadPin(SALIDAS[c])
            if (dos) oBuf[c].setNumber(NumberFormat.UInt16LE, i << 1, v)
            else oBuf[c].setUint8(i, v >> 2)
            if (k == kt) vt = v
        }
        if (validas == 0) tIni = t
        validas++
        i++
        if (i >= n) i = 0
        if (faltan > 0) {
            faltan--
            if (faltan == 0) break
        } else {
            if (oSube) {
                if (vt < oNivel - 8) {
                    armado = true
                } else if (armado && vt >= oNivel) {
                    armado = false
                    if (validas > guarda) hubo = 1
                }
            } else {
                if (vt > oNivel + 8) {
                    armado = true
                } else if (armado && vt <= oNivel) {
                    armado = false
                    if (validas > guarda) hubo = 1
                }
            }
            if (hubo == 0 && oModo == 1 && validas > guarda && ((t - tArm) & 0x3fffffff) > oEspera * 1000) hubo = 2
            if (hubo > 0) {
                tIni = t
                marca = validas
                faltan = n - pre - 1
                if (faltan <= 0) break
            }
        }
        if (((t - tCasa) & 0x3fffffff) >= 20000 && (faltan < 0 || holgado)) {
            // Mira si llegó una orden. Si no llegó nada casi no lleva tiempo y la
            // captura sigue; si llegó, lo guardado hasta acá ya no sirve.
            const e = Math.idiv((t - tCasa) & 0x3fffffff, 1000)
            tCasa = t
            const antes = sucesos
            atender(e)
            if (oPide || oCancela) return
            if (sucesos != antes && faltan < 0) {
                validas = 0
                armado = false
                i = 0
            }
        }
    }
    // Encabezado: número de captura, muestras, pines, bytes por muestra, tiempo medido (µs)
    // y cuántos intervalos abarca, posición del disparo, si disparó y tiempo de cada lectura
    let mascara = 0
    for (let k = 0; k < nc; k++) mascara |= 1 << cual[k]
    responder("o," + oId + "," + n + "," + mascara + "," + oBytes + "," + ((t - tIni) & 0x3fffffff) + "," + (validas - marca) + "," + pre + "," + hubo + "," + entre, porBluetooth)
    for (let k = 0; k < nc; k++) {
        const b = oBuf[cual[k]]
        const desde = i * oBytes            // la muestra más vieja
        let q = 0
        while (q < largo) {
            let a = desde + q
            if (a >= largo) a -= largo
            let m = Math.min(48, largo - q)
            if (a + m > largo) m = largo - a
            responder("d," + b.slice(a, m).toHex(), porBluetooth)
            q += m
        }
    }
    responder("z," + oId, porBluetooth)
}

// Capturas una detrás de otra: después de mandar una espera un momento la
// orden siguiente, sin volver al ritmo lento del «para siempre».
function seguido() {
    let t0 = control.micros()
    while (((control.micros() - t0) & 0x3fffffff) < 200000) {
        if (oPide) {
            capturar()
            t0 = control.micros()
        }
        leerSerie()
        revisarBoton()
        if (cambio) aplicar()
        if ((marcha && modo == 0) || sDt > 0) return
    }
}

//SIN-BT )
// Bucle de las formas de onda y del registro. No cede el control (ninguna
// pausa) para que la onda no tenga saltos.
function generar() {
    let tAnt = control.micros()
    let espera = 0
    let cuenta = 0
    let segundo = 0
    let turnos = 0
//SIN-BT (
    while ((marcha && modo == 0) || sDt > 0) {
//SIN-BT )
        //BT while (marcha && modo == 0) {
        const t = control.micros()
        espera += (t - tAnt) & 0x3fffffff
        tAnt = t
        paso(t)
//SIN-BT (
        if (sDt > 0) registrar(t)
//SIN-BT )
        cuenta++
        if (espera >= 20000) {
            // Cada 20 ms: órdenes nuevas, botón, barrido y medida de velocidad
            const e = Math.idiv(espera, 1000)
            espera -= e * 1000
            atender(e)
//SIN-BT (
            if (oPide) capturar()
            if (sDt > 0) sMs += e
//SIN-BT )
            segundo += e
            if (segundo >= 1000) {
                vueltas = Math.idiv(cuenta * 1000, segundo)
                cuenta = 0
                segundo = 0
                if (informe > 0) {
                    informe--
                    if (informe == 0) responder("T," + vueltas, porBluetooth)
                }
//SIN-BT (
                if (sDt > 0) responder("U," + sCuenta + "," + sMs, porBluetooth)
//SIN-BT )
            }
            turnos++
            //BT if (turnos >= 5) { turnos = 0; basic.pause(1) }
        }
    }
}

serial.setRxBufferSize(200)
serial.readString()
//BT bluetooth.startUartService()
//BT bluetooth.onUartDataReceived(serial.delimiters(Delimiters.NewLine), function () {
//BT     orden(bluetooth.uartReadUntil(serial.delimiters(Delimiters.NewLine)), true)
//BT })
dibujar()
//INICIO
basic.forever(function () {
//SIN-BT (
    if ((marcha && modo == 0) || sDt > 0) {
//SIN-BT )
    //BT if (marcha && modo == 0) {
        generar()
    } else {
        leerSerie()
        revisarBoton()
        if (cambio) aplicar()
//SIN-BT (
        if (oPide) seguido()
//SIN-BT )
    }
})
