#!/usr/bin/env node
/*
 * Genera manuales/Manual-completo-fisicabit.docx a partir de los capítulos en Markdown (../capitulos/*.md).
 *
 *   node generar-docx.js            → documento completo (dos pasadas: la 2.ª pone los números de página del índice)
 *   node generar-docx.js --rapido   → una sola pasada, índice sin números de página
 *   node generar-docx.js 05 13      → solo los capítulos cuyo archivo empieza con esos prefijos (para probar; sale en .tmp/prueba.docx)
 *   node generar-docx.js --pdf      → además deja un PDF en .tmp/pdf para revisar cómo quedó
 *
 * Requiere: npm install docx   ·   para los números de página del índice: LibreOffice (soffice) y pdftotext.
 *
 * Markdown admitido (el mismo que se ve bien en GitHub):
 *   # Título de capítulo  ("5 · Conectar la micro:bit")      ## sección      ### subsección
 *   # PARTE II — Obtener los datos                            (portadilla de parte)
 *   párrafos con **negrita**, *cursiva*, `código` y [enlaces](https://…)
 *   - viñetas (con dos espacios de sangría para el segundo nivel)      1. pasos numerados
 *   ![](../img/archivo.png)  y en la línea siguiente  *Epígrafe de la figura.*
 *   ![](a.png) ![](b.png)    varias imágenes en la misma línea: salen lado a lado
 *   ![](x.png){w=9}          ancho forzado en centímetros
 *   > [!TIP] / [!NOTE] / [!WARNING] / [!IMPORTANT]  recuadros de Sugerencia / Nota / Atención / Importante
 *   > **Ejemplo.** …         recuadro de ejemplo (cualquier cita que no empiece con [!…])
 *   | tablas | con | barras |      ``` bloques de código ```      <!-- salto --> salto de página
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const D = require('docx');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, HeadingLevel, AlignmentType, BorderStyle, ShadingType, LevelFormat,
  PageBreak, Table, TableRow, TableCell, WidthType, VerticalAlign, Bookmark, InternalHyperlink, ExternalHyperlink,
  Header, Footer, PageNumber, TabStopType, TabStopPosition, LeaderType, TableLayoutType,
} = D;

const AQUI = __dirname;
const CAPS = path.join(AQUI, '..', 'capitulos');
const IMG = path.join(AQUI, '..', 'img');
const SALIDA = path.join(AQUI, '..', '..', 'Manual-completo-fisicabit.docx');
const TMP = path.join(AQUI, '.tmp');
fs.mkdirSync(TMP, { recursive: true });

const args = process.argv.slice(2);
const RAPIDO = args.includes('--rapido');
const FILTRO = args.filter(a => !a.startsWith('--'));

// ---------- datos del documento ----------
const TITULO = 'fisicabit';
const SUBTITULO = 'micro:bit DataLab Pro';
const BAJADA = 'Manual de usuario completo';
const VERSION = 'Versión del sitio documentada: noviembre de 2026 · fisicabit.com';

// ---------- medidas y estilo (blanco y negro, tipografía Montserrat, como el sitio) ----------
const FONT = 'Montserrat', MONO = 'Courier New';
const NEGRO = '000000', GRIS = '555555', CLARO = 'F3F3F3', LINEA = 'CCCCCC';
const cm = (x) => Math.round(x * 567);                 // centímetros → twips (DXA)
const MARGEN = cm(2), ANCHO = cm(21) - 2 * MARGEN;      // A4, 17 cm útiles
const ANCHO_CM = 17;
const PT = (x) => Math.round(x * 2);                   // puntos → medios puntos
const CUERPO = PT(10.5);

// ---------- utilidades ----------
const sinAcentos = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const norm = (s) => sinAcentos(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const slug = (s) => 'm_' + norm(s).replace(/ /g, '_').slice(0, 34);
function pngSize(file) { const b = fs.readFileSync(file); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }

// ---------- texto en línea: **negrita**, *cursiva*, `código`, [enlace](url) ----------
function runs(text, base = {}) {
  const out = [];
  const re = /(`[^`]+`|\*\*[^*]+?\*\*|\*[^*\s][^*]*?\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0, m;
  const plain = (t) => { if (t) out.push(new TextRun({ text: t, font: FONT, size: CUERPO, ...base })); };
  while ((m = re.exec(text))) {
    plain(text.slice(last, m.index)); last = m.index + m[0].length;
    const tok = m[0];
    if (tok.startsWith('`')) out.push(new TextRun({ text: tok.slice(1, -1), font: MONO, size: (base.size || CUERPO) - 1, shading: { type: ShadingType.CLEAR, fill: 'EDEDED' }, ...('color' in base ? { color: base.color } : {}) }));
    else if (tok.startsWith('**')) out.push(...runs(tok.slice(2, -2), { ...base, bold: true }));
    else if (tok.startsWith('*')) out.push(...runs(tok.slice(1, -1), { ...base, italics: true }));
    else { const mm = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/); out.push(new ExternalHyperlink({ link: mm[2], children: [new TextRun({ text: mm[1], font: FONT, size: CUERPO, underline: {}, ...base })] })); }
  }
  plain(text.slice(last));
  return out;
}
const textoPlano = (s) => s.replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

// ---------- lectura del Markdown → bloques ----------
function leer(md) {
  const L = md.replace(/\r/g, '').split('\n');
  const B = []; let i = 0;
  const esLista = (s) => /^(\s*)([-*]|\d+\.)\s+/.test(s);
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    if (/^<!--\s*salto\s*-->/.test(l.trim())) { B.push({ t: 'salto' }); i++; continue; }
    if (/^<!--/.test(l.trim())) { while (i < L.length && !/-->/.test(L[i])) i++; i++; continue; }
    if (/^```/.test(l)) { const c = []; i++; while (i < L.length && !/^```/.test(L[i])) c.push(L[i++]); i++; B.push({ t: 'codigo', lineas: c }); continue; }
    let m;
    if ((m = l.match(/^(#{1,4})\s+(.*)$/))) { B.push({ t: 'h', n: m[1].length, texto: m[2].trim() }); i++; continue; }
    if (/^!\[/.test(l.trim())) {
      const ims = []; const re = /!\[[^\]]*\]\(([^)]+)\)(\{w=([\d.]+)\})?/g; let mm;
      while ((mm = re.exec(l))) ims.push({ archivo: path.basename(mm[1]), w: mm[3] ? parseFloat(mm[3]) : null });
      i++; let cap = '';
      if (i < L.length && /^\*[^*].*\*\s*$/.test(L[i].trim())) { cap = L[i].trim().slice(1, -1); i++; }
      B.push({ t: 'fig', ims, cap }); continue;
    }
    if (/^>/.test(l)) {
      const c = []; while (i < L.length && /^>/.test(L[i])) c.push(L[i++].replace(/^>\s?/, ''));
      let tipo = 'EJEMPLO'; const mm = c[0].match(/^\[!(\w+)\]\s*(.*)$/);
      if (mm) { tipo = mm[1].toUpperCase(); c[0] = mm[2]; if (!c[0]) c.shift(); }
      B.push({ t: 'caja', tipo, bloques: leer(c.join('\n')) }); continue;
    }
    if (/^\|/.test(l.trim())) {
      const filas = []; while (i < L.length && /^\|/.test(L[i].trim())) filas.push(L[i++].trim());
      const celdas = (f) => f.replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map(x => x.trim().replace(/\\\|/g, '|'));
      const cuerpo = filas.filter((f, k) => !(k === 1 && /^\|[\s:|-]+\|?$/.test(f)));
      B.push({ t: 'tabla', cab: celdas(cuerpo[0]), filas: cuerpo.slice(1).map(celdas) }); continue;
    }
    if (esLista(l)) {
      const items = [];
      while (i < L.length && (esLista(L[i]) || (/^\s{2,}\S/.test(L[i]) && items.length))) {
        const mm = L[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
        if (mm) items.push({ nivel: mm[1].length >= 2 ? 1 : 0, num: /\d/.test(mm[2]), texto: mm[3] });
        else items[items.length - 1].texto += ' ' + L[i].trim();
        i++;
      }
      B.push({ t: 'lista', items }); continue;
    }
    const p = [l.trim()]; i++;
    while (i < L.length && L[i].trim() && !/^(#{1,4}\s|>|\||```|!\[|<!--)/.test(L[i]) && !esLista(L[i])) p.push(L[i++].trim());
    B.push({ t: 'p', texto: p.join(' ') });
  }
  return B;
}

// ---------- capítulos ----------
let archivos = fs.readdirSync(CAPS).filter(f => f.endsWith('.md')).sort();
if (FILTRO.length) archivos = archivos.filter(f => FILTRO.some(p => f.startsWith(p)));
const bloques = [];
for (const f of archivos) bloques.push(...leer(fs.readFileSync(path.join(CAPS, f), 'utf8')), { t: 'finArchivo' });

// encabezados para el índice (partes, capítulos y secciones)
const indice = [];
{ let n = 0; for (const b of bloques) if (b.t === 'h' && b.n <= 2) { b.ancla = slug(b.texto) + '_' + (++n); indice.push(b); } }

// ---------- construcción ----------
let listaN = 0;             // cada lista numerada reinicia su cuenta
function construir(paginas) {
  const hijos = [];
  let cap = '', nFig = 0;
  const P = (o) => new Paragraph(o);
  // párrafos vacíos de separación: se quitan si quedan justo antes de un capítulo, para que no generen una hoja en blanco
  const separadores = new Set();
  const separador = (o) => { const p = P({ children: [], ...o }); separadores.add(p); return p; };
  const sinSeparadoresAlFinal = () => { while (separadores.has(hijos[hijos.length - 1])) hijos.pop(); };

  const parrafo = (texto, o = {}) => P({ spacing: { after: 130, line: 300 }, alignment: AlignmentType.LEFT, children: runs(texto), ...o });

  function titulo(b) {
    const texto = b.texto;
    const esParte = b.n === 1 && /^PARTE\b/i.test(texto);
    const marca = (hijosRun) => [new Bookmark({ id: b.ancla || slug(texto), children: hijosRun })];
    if (esParte) {
      const [a, resto] = texto.split(/\s+—\s+/);
      sinSeparadoresAlFinal();
      for (let k = 0; k < 7; k++) hijos.push(P({ pageBreakBefore: k === 0, spacing: { before: 0, after: 0, line: 480 }, children: [] }));
      hijos.push(P({ spacing: { before: 0, after: 0 }, shading: { type: ShadingType.CLEAR, fill: NEGRO }, children: [new TextRun({ text: ' ', size: 16 })] }));
      hijos.push(P({ heading: HeadingLevel.HEADING_1, spacing: { before: 0, after: 0 }, shading: { type: ShadingType.CLEAR, fill: NEGRO }, indent: { left: 240 },
        children: marca([new TextRun({ text: a.toUpperCase(), font: FONT, size: PT(13), bold: true, color: 'FFFFFF', characterSpacing: 60 }),
          new TextRun({ text: resto ? '  ·  ' : '', font: FONT, size: PT(13), color: 'FFFFFF' }),
          new TextRun({ text: resto || '', font: FONT, size: PT(24), bold: true, color: 'FFFFFF', break: resto ? 1 : 0 })]) }));
      hijos.push(P({ spacing: { before: 0, after: 300 }, shading: { type: ShadingType.CLEAR, fill: NEGRO }, children: [new TextRun({ text: ' ', size: 16 })] }));
      return;
    }
    if (b.n === 1) {
      const m = texto.match(/^([0-9A-Z]{1,2})\s*·\s*(.*)$/);
      cap = m ? m[1] : ''; nFig = 0;
      sinSeparadoresAlFinal();
      if (m) hijos.push(P({ pageBreakBefore: true, spacing: { before: 0, after: 60 }, children: [new TextRun({ text: (/^\d/.test(m[1]) ? 'CAPÍTULO ' : 'APÉNDICE ') + m[1], font: FONT, size: PT(9), bold: true, color: GRIS, characterSpacing: 80 })] }));
      hijos.push(P({ heading: HeadingLevel.HEADING_1, pageBreakBefore: !m, spacing: { before: 0, after: 260 }, border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: NEGRO, space: 6 } },
        children: marca([new TextRun({ text: m ? m[2] : texto, font: FONT, size: PT(22), bold: true, color: NEGRO })]) }));
      return;
    }
    if (b.n === 2) return void hijos.push(P({ heading: HeadingLevel.HEADING_2, keepNext: true, spacing: { before: 340, after: 130 },
      children: marca([new TextRun({ text: texto, font: FONT, size: PT(14), bold: true, color: NEGRO })]) }));
    if (b.n === 3) return void hijos.push(P({ heading: HeadingLevel.HEADING_3, keepNext: true, spacing: { before: 240, after: 100 },
      children: [new TextRun({ text: texto, font: FONT, size: PT(11.5), bold: true, color: NEGRO })] }));
    hijos.push(P({ keepNext: true, spacing: { before: 180, after: 80 }, children: [new TextRun({ text: texto.toUpperCase(), font: FONT, size: PT(9), bold: true, color: GRIS, characterSpacing: 40 })] }));
  }

  function lista(b, extra = {}, dest = hijos) {
    const ref = b.items.some(x => x.num) ? ++listaN : 0;
    for (const it of b.items) dest.push(P({
      numbering: it.num ? { reference: 'pasos', level: it.nivel, instance: ref } : { reference: 'vinetas', level: it.nivel },
      spacing: { after: 70, line: 290 }, children: runs(it.texto), ...extra,
    }));
    if (!extra.shading) dest.push(separador({ spacing: { after: 60 } }));
  }

  function codigo(b, dest = hijos) {
    b.lineas.forEach((ln, k) => dest.push(P({
      shading: { type: ShadingType.CLEAR, fill: 'F0F0F0' }, border: { left: { style: BorderStyle.SINGLE, size: 24, color: NEGRO, space: 8 } },
      spacing: { after: k === b.lineas.length - 1 ? 200 : 0, line: 250 }, indent: { left: 200 }, keepLines: true,
      children: [new TextRun({ text: ln.replace(/\t/g, '    ') || ' ', font: MONO, size: PT(8.5) })],
    })));
  }

  function tabla(b) {
    const n = b.cab.length;
    const largo = (s) => Math.min(60, Math.max(...textoPlano(s).split(/\s+/).map(w => w.length), textoPlano(s).length / 3.2));
    let pesos = b.cab.map((c, k) => Math.max(largo(c), ...b.filas.map(f => largo(f[k] || '')), 6));
    const suma = pesos.reduce((a, x) => a + x, 0);
    let anchos = pesos.map(p => Math.max(Math.round(ANCHO * p / suma), cm(1.9)));
    const dif = ANCHO - anchos.reduce((a, x) => a + x, 0); anchos[anchos.indexOf(Math.max(...anchos))] += dif;
    const celda = (txt, cab, w, junto) => new TableCell({
      width: { size: w, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
      shading: { type: ShadingType.CLEAR, fill: cab ? NEGRO : 'FFFFFF' }, margins: { top: 70, bottom: 70, left: 110, right: 110 },
      children: [P({ keepNext: junto, spacing: { after: 0, line: 260 }, children: runs(txt || '', cab ? { bold: true, color: 'FFFFFF', size: PT(9) } : { size: PT(9.5) }) })],
    });
    // «conservar con el siguiente»: el encabezado no se separa de la primera fila, las tablas cortas van enteras
    // y en las largas la última fila nunca queda sola en la hoja siguiente
    const nf = b.filas.length;
    const junto = (k) => k < nf - 1 && (nf <= 8 || k >= nf - 3);
    hijos.push(new Table({
      width: { size: ANCHO, type: WidthType.DXA }, columnWidths: anchos, layout: TableLayoutType.FIXED,
      borders: { top: { style: BorderStyle.SINGLE, size: 8, color: NEGRO }, bottom: { style: BorderStyle.SINGLE, size: 8, color: NEGRO },
        left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: LINEA }, insideVertical: { style: BorderStyle.SINGLE, size: 4, color: LINEA } },
      rows: [new TableRow({ tableHeader: true, cantSplit: true, children: b.cab.map((c, k) => celda(c, true, anchos[k], true)) }),
        ...b.filas.map((f, q) => new TableRow({ cantSplit: true, children: Array.from({ length: n }, (_, k) => celda(f[k], false, anchos[k], junto(q))) }))],
    }));
    hijos.push(separador({ spacing: { after: 160 } }));
  }

  // tamaño de una imagen (cm): el natural de la captura, sin pasar del ancho disponible ni de un alto máximo
  function medida(im, anchoMax, altoMax) {
    const f = path.join(IMG, im.archivo);
    if (!fs.existsSync(f)) return null;
    const { w, h } = pngSize(f);
    let wc = im.w || (w >= 1700 ? anchoMax : Math.min(anchoMax, Math.max(4, (w / 2) * 0.0205)));
    wc = Math.min(wc, anchoMax);
    let hc = wc * h / w;
    if (hc > altoMax) { hc = altoMax; wc = hc * w / h; }
    return { f, px: { width: Math.round(wc / 2.54 * 96), height: Math.round(hc / 2.54 * 96) } };
  }
  const imagen = (m) => new ImageRun({ type: 'png', data: fs.readFileSync(m.f), transformation: m.px });
  const falta = (im) => new TextRun({ text: `[falta la imagen ${im.archivo}]`, font: FONT, size: PT(9), color: 'CC0000' });

  function figura(b) {
    nFig++;
    const n = b.ims.length;
    if (n === 1) {
      const m = medida(b.ims[0], ANCHO_CM, 17.5);
      hijos.push(P({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 140, after: 50 }, children: [m ? imagen(m) : falta(b.ims[0])] }));
    } else {
      const cw = Math.floor(ANCHO / n);
      hijos.push(new Table({
        width: { size: cw * n, type: WidthType.DXA }, columnWidths: Array(n).fill(cw), layout: TableLayoutType.FIXED,
        borders: Object.fromEntries(['top', 'bottom', 'left', 'right', 'insideHorizontal', 'insideVertical'].map(k => [k, { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }])),
        rows: [new TableRow({ cantSplit: true, children: b.ims.map(im => { const m = medida(im, ANCHO_CM / n - 0.5, 18.5);
          return new TableCell({ width: { size: cw, type: WidthType.DXA }, verticalAlign: VerticalAlign.TOP, margins: { top: 40, bottom: 40, left: 60, right: 60 },
            children: [P({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 60, after: 20 }, children: [m ? imagen(m) : falta(im)] })] }); }) })],
      }));
    }
    hijos.push(P({ alignment: AlignmentType.CENTER, spacing: { before: 40, after: 240, line: 260 },
      children: [new TextRun({ text: `Figura ${cap ? cap + '.' : ''}${nFig}`, font: FONT, size: PT(8.5), bold: true, color: GRIS }),
        ...(b.cap ? [new TextRun({ text: ' — ', font: FONT, size: PT(8.5), color: GRIS }), ...runs(b.cap, { size: PT(8.5), color: GRIS, italics: true })] : [])] }));
  }

  const ROTULO = { TIP: 'SUGERENCIA', NOTE: 'NOTA', WARNING: 'ATENCIÓN', CAUTION: 'ATENCIÓN', IMPORTANT: 'IMPORTANTE', EJEMPLO: 'EJEMPLO' };
  function caja(b) {
    const fuerte = b.tipo === 'WARNING' || b.tipo === 'CAUTION' || b.tipo === 'IMPORTANT';
    const est = { shading: { type: ShadingType.CLEAR, fill: CLARO }, border: { left: { style: BorderStyle.SINGLE, size: fuerte ? 48 : 30, color: NEGRO, space: 10 } }, indent: { left: 140, right: 120 } };
    const mostrarRotulo = !(b.tipo === 'EJEMPLO' && b.bloques[0] && b.bloques[0].t === 'p' && /^\*\*[^*]+\*\*/.test(b.bloques[0].texto));
    if (mostrarRotulo) hijos.push(P({ ...est, keepNext: true, spacing: { before: 160, after: 0, line: 280 },
      children: [new TextRun({ text: (fuerte ? '▲ ' : '') + (ROTULO[b.tipo] || b.tipo), font: FONT, size: PT(8.5), bold: true, characterSpacing: 50 })] }));
    b.bloques.forEach((x, k) => {
      const ult = k === b.bloques.length - 1, pri = k === 0 && !mostrarRotulo;
      if (x.t === 'p') hijos.push(P({ ...est, spacing: { before: pri ? 160 : 0, after: ult ? 220 : 60, line: 285 }, children: runs(x.texto) }));
      else if (x.t === 'lista') { const ref = x.items.some(i => i.num) ? ++listaN : 0;
        x.items.forEach((it, q) => hijos.push(P({ shading: est.shading, border: est.border,
          numbering: it.num ? { reference: 'pasos', level: it.nivel, instance: ref } : { reference: 'vinetas', level: it.nivel },
          spacing: { after: ult && q === x.items.length - 1 ? 220 : 50, line: 280 }, children: runs(it.texto) }))); }
      else if (x.t === 'codigo') codigo(x);
    });
  }

  for (const b of bloques) {
    if (b.t === 'h') titulo(b);
    else if (b.t === 'p') hijos.push(parrafo(b.texto));
    else if (b.t === 'lista') lista(b);
    else if (b.t === 'codigo') codigo(b);
    else if (b.t === 'tabla') tabla(b);
    else if (b.t === 'fig') figura(b);
    else if (b.t === 'caja') caja(b);
    else if (b.t === 'salto') hijos.push(P({ children: [new PageBreak()] }));
  }

  // ----- portada -----
  const banda = (children, o = {}) => P({ shading: { type: ShadingType.CLEAR, fill: NEGRO }, alignment: AlignmentType.LEFT, indent: { left: 300, right: 300 }, spacing: { before: 0, after: 0 }, children, ...o });
  const heroe = fs.existsSync(path.join(IMG, 'b07-capturando.png')) ? medida({ archivo: 'b07-capturando.png' }, ANCHO_CM, 10.5) : null;
  const portada = [
    P({ spacing: { before: 1500 }, children: [] }),
    banda([new TextRun({ text: ' ', size: 28 })]),
    banda([new TextRun({ text: TITULO, font: FONT, size: PT(46), bold: true, color: 'FFFFFF' })]),
    banda([new TextRun({ text: SUBTITULO, font: FONT, size: PT(18), color: 'FFFFFF' })], { spacing: { before: 0, after: 0 } }),
    banda([new TextRun({ text: ' ', size: 28 })]),
    P({ spacing: { before: 420, after: 80 }, indent: { left: 300 }, children: [new TextRun({ text: BAJADA.toUpperCase(), font: FONT, size: PT(16), bold: true, characterSpacing: 60 })] }),
    P({ spacing: { after: 420, line: 300 }, indent: { left: 300, right: 300 }, children: [new TextRun({ text: 'Captura, gráficas y análisis de datos con la micro:bit, paso a paso: conexión, panel lateral de las gráficas, ajuste de curvas, informe, protocolo de práctico y todas las herramientas de EXTRAS.', font: FONT, size: PT(11), color: GRIS })] }),
    ...(heroe ? [P({ alignment: AlignmentType.CENTER, spacing: { after: 420 }, border: { top: { style: BorderStyle.SINGLE, size: 6, color: NEGRO, space: 4 }, bottom: { style: BorderStyle.SINGLE, size: 6, color: NEGRO, space: 4 } }, children: [imagen(heroe)] })] : []),
    P({ indent: { left: 300 }, spacing: { after: 60 }, children: [new TextRun({ text: VERSION, font: FONT, size: PT(9.5), color: GRIS })] }),
    P({ indent: { left: 300 }, spacing: { after: 60 }, children: [new TextRun({ text: 'Sitio desarrollado por Martin Ferreira y Pablo Godoy · Licencia Creative Commons BY-SA 4.0', font: FONT, size: PT(9.5), color: GRIS })] }),
  ];

  // ----- índice: entradas fijas (con número de página si ya se conoce) dentro de un campo TOC que Word puede actualizar -----
  const tab = [{ type: TabStopType.RIGHT, position: ANCHO, leader: LeaderType.DOT }];
  const entradas = indice.map((h, k) => {
    const parte = h.n === 1 && /^PARTE\b/i.test(h.texto), capit = h.n === 1 && !parte;
    const pag = paginas && paginas[k] ? String(paginas[k]) : '';
    const est = parte ? { bold: true, size: PT(9), characterSpacing: 40 } : capit ? { bold: true, size: PT(10) } : { size: PT(9.5), color: '333333' };
    const txt = parte ? h.texto.toUpperCase() : h.texto;
    return P({ style: capit || parte ? 'TOC1' : 'TOC2', tabStops: tab, spacing: { before: parte ? 220 : capit ? 90 : 0, after: parte ? 40 : 20, line: 260 }, indent: { left: capit || parte ? 0 : 340 },
      children: [...(k === 0 ? [new TextRun('«TOC_INI»')] : []),
        new InternalHyperlink({ anchor: h.ancla, children: [new TextRun({ text: txt, font: FONT, ...est }), ...(pag ? [new TextRun({ children: [new D.Tab(), pag], font: FONT, ...est })] : [])] }),
        ...(k === indice.length - 1 ? [new TextRun('«TOC_FIN»')] : [])] });
  });
  const contenido = [
    P({ children: [new PageBreak()] }),
    P({ spacing: { before: 0, after: 260 }, border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: NEGRO, space: 6 } }, children: [new TextRun({ text: 'Contenido', font: FONT, size: PT(22), bold: true })] }),
    ...entradas,
  ];

  const pie = new Footer({ children: [P({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: PT(8.5), color: GRIS })] })] });
  const cabecera = new Header({ children: [P({ alignment: AlignmentType.RIGHT, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: LINEA, space: 4 } },
    children: [new TextRun({ text: 'fisicabit · micro:bit DataLab Pro — Manual de usuario', font: FONT, size: PT(8), color: GRIS })] })] });
  const vacio = () => ({ children: [P({ children: [] })] });

  const nivel = (n, formato, texto, izq, colg) => ({ level: n, format: formato, text: texto, alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: izq, hanging: colg } } } });
  return new Document({
    creator: 'fisicabit', title: `${TITULO} · ${SUBTITULO} — ${BAJADA}`, description: VERSION, language: 'es-UY',
    styles: {
      default: {
        document: { run: { font: FONT, size: CUERPO, language: { value: 'es-UY' } } },
        heading1: { run: { font: FONT, size: PT(22), bold: true, color: NEGRO }, paragraph: { spacing: { before: 0, after: 260 }, keepNext: true } },
        heading2: { run: { font: FONT, size: PT(14), bold: true, color: NEGRO }, paragraph: { spacing: { before: 340, after: 130 }, keepNext: true } },
        heading3: { run: { font: FONT, size: PT(11.5), bold: true, color: NEGRO }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true } },
      },
      paragraphStyles: [
        { id: 'TOC1', name: 'toc 1', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: PT(10), bold: true }, paragraph: { spacing: { before: 90, after: 20 } } },
        { id: 'TOC2', name: 'toc 2', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: PT(9.5) }, paragraph: { spacing: { before: 0, after: 20 }, indent: { left: 340 } } },
      ],
    },
    numbering: { config: [
      { reference: 'vinetas', levels: [nivel(0, LevelFormat.BULLET, '•', 400, 260), nivel(1, LevelFormat.BULLET, '–', 800, 260)] },
      { reference: 'pasos', levels: [nivel(0, LevelFormat.DECIMAL, '%1.', 440, 340), nivel(1, LevelFormat.LOWER_LETTER, '%2)', 840, 300)] },
    ] },
    sections: [{
      properties: { titlePage: true, page: { size: { width: cm(21), height: cm(29.7) }, margin: { top: cm(2.2), bottom: cm(2), left: MARGEN, right: MARGEN, header: cm(1), footer: cm(0.9) } } },
      headers: { default: cabecera, first: new Header(vacio()) }, footers: { default: pie, first: new Footer(vacio()) },
      children: [...portada, ...contenido, ...hijos],
    }],
  });
}

// ---------- escritura + campo TOC ----------
async function escribir(doc, destino) {
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(destino, buf);
  // Convierte las marcas «TOC_INI»/«TOC_FIN» en un campo de tabla de contenido: Word lo puede actualizar
  // (clic derecho → Actualizar campo) y mientras tanto muestra las entradas ya escritas.
  const py = `
import zipfile, re, sys, shutil
src = sys.argv[1]; tmp = src + '.tmp'
zin = zipfile.ZipFile(src); zout = zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED)
ini = '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\\\o "1-2" \\\\h \\\\z \\\\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>'
fin = '<w:r><w:fldChar w:fldCharType="end"/></w:r>'
for it in zin.infolist():
    if it.filename.endswith('/'): continue
    data = zin.read(it.filename)
    if it.filename == 'word/document.xml':
        s = data.decode('utf8')
        s, a = re.subn(r'<w:r>(?:(?!</w:r>).)*?«TOC_INI»</w:t></w:r>', lambda m: ini, s, flags=re.S)
        s, b = re.subn(r'<w:r>(?:(?!</w:r>).)*?«TOC_FIN»</w:t></w:r>', lambda m: fin, s, flags=re.S)
        if a != 1 or b != 1: print('aviso: marcas del índice', a, b)
        # la librería deja todos los marcadores con el mismo número: se numeran en orden (inicio y fin de a pares)
        n = [0]
        def renum(m):
            if m.group(1) == 'Start': n[0] += 1
            return re.sub(r'w:id="\\d+"', 'w:id="%d"' % n[0], m.group(0))
        s = re.sub(r'<w:bookmark(Start|End)\\b[^>]*/>', renum, s)
        data = s.encode('utf8')
    zout.writestr(it, data)
zout.close(); zin.close(); shutil.move(tmp, src)
`;
  const f = path.join(TMP, 'toc.py'); fs.writeFileSync(f, py);
  execSync(`python3 "${f}" "${destino}"`, { stdio: 'inherit' });
}

// ---------- números de página del índice: se leen del PDF que arma LibreOffice ----------
function paginasDesdePdf(docxFile) {
  const dir = path.join(TMP, 'pdf'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const soffice = process.env.SOFFICE || 'soffice';
  execSync(`${soffice} --headless --convert-to pdf --outdir "${dir}" "${docxFile}"`, { stdio: 'ignore', timeout: 600000 });
  const pdf = path.join(dir, path.basename(docxFile).replace(/\.docx$/, '.pdf'));
  const texto = execSync(`pdftotext -layout "${pdf}" -`, { maxBuffer: 1 << 28 }).toString('utf8');
  const pags = texto.split('\f').map(norm);
  let desde = pags.findIndex((p, k) => k > 0 && !/^contenido\b/.test(p) && !pags.slice(1, k + 1).every(q => /\.{6,}| \d+$/.test(q)));
  // el índice ocupa las primeras páginas: se empieza a buscar después de la última que repite "contenido"/entradas
  const finIndice = (() => { let u = 1; for (let k = 1; k < Math.min(pags.length, 14); k++) { const c = indice.slice(0, 40).filter(h => pags[k].includes(norm(h.texto))).length; if (c >= 6) u = k; } return u + 1; })();
  let pag = finIndice; const res = [];
  for (const h of indice) {
    const clave = norm(/^PARTE\b/i.test(h.texto) ? h.texto.split(/\s+—\s+/).pop() : h.texto.replace(/^([0-9A-Z]{1,2})\s*·\s*/, ''));
    let k = pag; while (k < pags.length && !pags[k].includes(clave)) k++;
    if (k < pags.length) pag = k; else k = pag;
    res.push(k + 1);
  }
  return { paginas: res, total: pags.length - 1, pdf };
}

(async () => {
  const cuenta = (t) => bloques.filter(b => b.t === t).length;
  console.log(`${archivos.length} archivos · ${indice.filter(h => h.n === 1).length} capítulos/partes · ${cuenta('fig')} figuras · ${cuenta('tabla')} tablas`);
  const faltan = [...new Set(bloques.filter(b => b.t === 'fig').flatMap(b => b.ims).filter(im => !fs.existsSync(path.join(IMG, im.archivo))).map(im => im.archivo))];
  if (faltan.length) console.log('FALTAN IMÁGENES:', faltan.join(', '));
  const destino = FILTRO.length ? path.join(TMP, 'prueba.docx') : SALIDA;
  listaN = 0; await escribir(construir(null), destino);
  if (!RAPIDO) {
    try {
      const { paginas, total } = paginasDesdePdf(destino);
      listaN = 0; await escribir(construir(paginas), destino);
      console.log(`índice con números de página · ${total} páginas`);
    } catch (e) { console.log('No se pudieron calcular los números de página del índice (¿falta LibreOffice o pdftotext?):', String(e.message).slice(0, 120)); }
  }
  if (args.includes('--pdf')) { try { const dir = path.join(TMP, 'pdf'); execSync(`${process.env.SOFFICE || 'soffice'} --headless --convert-to pdf --outdir "${dir}" "${destino}"`, { stdio: 'ignore', timeout: 600000 }); console.log('PDF de revisión en', dir); } catch (e) { console.log('no se pudo generar el PDF de revisión'); } }
  console.log('→', destino, (fs.statSync(destino).size / 1e6).toFixed(1) + ' MB');
})().catch(e => { console.error(e); process.exit(1); });
