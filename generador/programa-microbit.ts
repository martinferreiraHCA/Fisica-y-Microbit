/**
 * GENERADOR DE SEÑALES · fisicabit.com
 * Programa para la micro:bit (V2 recomendada; en la V1 funciona con menos calidad).
 * Se maneja desde fisicabit.com → EXTRAS → GENERADOR DE SEÑALES.
 *
 * Salidas: P0, P1 y P2 (la masa es GND). La micro:bit no tiene un conversor
 * digital-analógico: su «salida analógica» es PWM, una cuadrada muy rápida
 * (la portadora) a la que se le cambia el ancho. Con una resistencia y un
 * capacitor (filtro RC) queda una tensión que sigue la forma de onda.
 *
 * Dos modos:
 *   0 · Formas de onda: seno, cuadrada, triangular, rampas, ruido, continua y
 *       arbitraria, de 0,001 Hz a 2 kHz, cada pin con su frecuencia.
 *   1 · PWM directo: una cuadrada hecha por el temporizador de la placa, de
 *       4 Hz a decenas de kHz, la misma frecuencia en los tres pines y un
 *       ciclo de trabajo para cada uno.
 *
 * Botón A: iniciar / detener.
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
            pins.analogWritePin(SALIDAS[c], pwmAncho[c])
            pins.analogSetPeriod(SALIDAS[c], pwmPeriodo)
            pins.analogWritePin(SALIDAS[c], pwmAncho[c])
            ultimo[c] = -2
        }
    } else {
        for (let c = 0; c < 3; c++) {
            if (forma[c] == 0) {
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
        r = "GEN,1," + (V1 ? 1 : 2) + "," + portadora + "," + (marcha ? 1 : 0) + "," + modo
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
    } else {
        r = "E"
    }
    informe = 2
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
    }
    botonA = a
}

// Bucle de las formas de onda: mira el reloj, avanza la fase de cada salida
// y escribe el valor que toca. No cede el control (ninguna pausa) para que
// la onda no tenga saltos.
function generar() {
    let t0 = control.micros()
    let resto = 0
    let espera = 0
    let cuenta = 0
    let segundo = 0
    let turnos = 0
    while (marcha && modo == 0) {
        const t = control.micros()
        const dt = (t - t0) & 0x3fffffff
        t0 = t
        resto += dt
        let ms = 0
        if (resto >= 1000) {
            ms = Math.idiv(resto, 1000)
            resto -= ms * 1000
        }
        for (let c = 0; c < 3; c++) {
            const f = forma[c]
            if (f == 0) continue
            let v = nivel[c]
            if (f != 5) {
                const paso = lento[c] ? ms : dt
                if (paso > 0) {
                    if (paso <= 1000) ph[c] = (ph[c] + inc[c] * paso) & 0xfffffff
                    else ph[c] = (ph[c] + (inc[c] * paso) % CICLO) & 0xfffffff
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
        cuenta++
        espera += dt
        if (espera >= 20000) {
            // Cada 20 ms: órdenes nuevas, botón, barrido y medida de velocidad
            const e = Math.idiv(espera, 1000)
            espera -= e * 1000
            leerSerie()
            revisarBoton()
            for (let c = 0; c < 3; c++) {
                if (barre[c] > 0 && forma[c] > 0) barrer(c, e)
            }
            if (cambio) aplicar()
            segundo += e
            if (segundo >= 1000) {
                vueltas = Math.idiv(cuenta * 1000, segundo)
                cuenta = 0
                segundo = 0
                if (informe > 0) {
                    informe--
                    if (informe == 0) responder("T," + vueltas, porBluetooth)
                }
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
    if (marcha && modo == 0) {
        generar()
    } else {
        leerSerie()
        revisarBoton()
        if (cambio) aplicar()
    }
})
