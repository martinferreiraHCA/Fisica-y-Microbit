// Genera los CSV de ejemplo usados en las capturas del manual (datos simulados, deterministas)
const fs = require('fs');
let seed = 7;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 - 0.5; };
const w = (name, header, rows) => fs.writeFileSync(require('path').join(__dirname, '..', 'datos', name), header + '\n' + rows.map(r => r.join(',')).join('\n') + '\n');

// 1) Péndulo: aceleración X (mg) amortiguada, 10 Hz, 30 s
{ const rows = []; for (let i = 0; i < 300; i++) { const t = i * 0.1;
    rows.push([t.toFixed(3), Math.round(920 * Math.exp(-t / 9) * Math.cos(2 * Math.PI * 0.55 * t) + rnd() * 16)]); }
  w('pendulo_aceleracion.csv', 'Tiempo,Aceleración X (mg)', rows); }

// 2) Carrito en plano inclinado: posición (cm) con sensor de ultrasonido, 20 Hz, MRUV a = 0,62 m/s²
{ const rows = []; for (let i = 0; i < 46; i++) { const t = i * 0.05;
    const x = 8.0 + 0.5 * 62 * t * t + rnd() * 0.5; rows.push([t.toFixed(3), x.toFixed(2)]); }
  w('carrito_plano_inclinado.csv', 'Tiempo,Posición (cm)', rows); }

// 3) Capacitor: carga y descarga RC (V), tau = 2,2 s
{ const rows = []; for (let i = 0; i <= 240; i++) { const t = i * 0.1; let v;
    if (t < 12) v = 3.1 * (1 - Math.exp(-t / 2.2)); else v = 3.1 * (1 - Math.exp(-12 / 2.2)) * Math.exp(-(t - 12) / 2.2);
    rows.push([t.toFixed(3), (v + rnd() * 0.02).toFixed(3)]); }
  w('capacitor_carga_descarga.csv', 'Tiempo,Voltaje (V)', rows); }

// 4) Enfriamiento de agua: temperatura (°C) cada 30 s durante 30 min + temperatura ambiente
{ const rows = []; for (let i = 0; i <= 60; i++) { const t = i * 30;
    const T = 21.5 + 48 * Math.exp(-t / 780) + rnd() * 0.25; rows.push([t.toFixed(1), T.toFixed(2), (21.5 + rnd() * 0.2).toFixed(2)]); }
  w('enfriamiento_agua.csv', 'Tiempo,Temperatura agua (°C),Temperatura ambiente (°C)', rows); }

// 5) Ley de Hooke (tabla manual): masa (g) vs estiramiento (cm)
{ const rows = [[0,0],[50,1.9],[100,4.1],[150,6.0],[200,8.2],[250,10.1],[300,12.3]];
  w('hooke_tabla.csv', 'Masa (g),Estiramiento (cm)', rows); }

// 6) Segunda corrida del carrito (para "conjunto de comparación"): más inclinación, a = 0,95 m/s²
{ const rows = []; for (let i = 0; i < 38; i++) { const t = i * 0.05;
    const x = 8.0 + 0.5 * 95 * t * t + rnd() * 0.5; rows.push([t.toFixed(3), x.toFixed(2)]); }
  w('carrito_mayor_inclinacion.csv', 'Tiempo,Posición (cm)', rows); }
console.log(fs.readdirSync(require('path').join(__dirname, '..', 'datos')));
