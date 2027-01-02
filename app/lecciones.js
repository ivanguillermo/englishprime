// Cada lección es una lista de pantallas. Para crear otra, agrega su número con sus pantallas.
const decir = (t, etiqueta) => `<button class="b" data-say="${esc(t)}">🔊 ${esc(etiqueta || t)}</button>`;
// Las lecciones se leen de la hoja de Google (pestañas Pantallas, Dialogos, Gramatica, Completar, Oraciones y Palabras)
let hechas = [], sopa = [], inicio = null, SOPA = [], COMPLETAR = [], ORACIONES = [];
const img = (src, estilo) => /^(https:\/\/|img\/)/.test(src) ? `<img src="${esc(src)}" alt="" style="${estilo}" onerror="this.remove()">` : '';
const lineas = t => esc(t).replace(/\n/g, '<br>');
const mezclar = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

const TIPOS = {
  texto: p => '',
  preguntas: () => [1, 2, 3, 4, 5].map(i => `<input data-campo="p${i}" placeholder="Palabra ${i}" style="width:100%;padding:8px;margin-bottom:6px">`).join('') +
    '<p>Tu saludo:</p><textarea data-campo="saludo" rows="3" style="width:100%"></textarea>',
  dialogo: (p, de) => de('Dialogos').map(r => `<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px">
    ${img('img/' + String(r.personaje).toLowerCase() + '.png', 'width:44px;height:44px;border-radius:50%;object-fit:cover')}
    <div style="flex:1"><b style="color:var(--azul)">${esc(r.personaje)}</b><br>${esc(r.frase)}</div><button class="b" data-say="${esc(r.frase)}">🔊</button></div>`).join(''),
  gramatica: (p, de) => de('Gramatica').map(r => `<h4>${esc(r.titulo)}</h4><p><b>${esc(r.formula)}</b><br>${lineas(r.ejemplos)}</p>`).join(''),
  completar: (p, de) => {
    COMPLETAR = de('Completar');
    return COMPLETAR.map((c, i) => `<p>${i + 1}. ${esc(c.antes)} <select data-campo="c${i}"><option value="">…</option>${mezclar(String(c.opciones).split(';')).map(o => `<option>${esc(o.trim())}</option>`).join('')}</select> ${esc(c.despues)}</p>`).join('') +
      '<button class="b" data-revisar>Revisar</button><p id="nota" aria-live="polite"></p>';
  },
  imagenes: (p, de) => '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + de('Palabras').filter(w => w.imagen).map(w =>
    `<div style="text-align:center">${img(w.imagen, 'width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px')}<br>${decir(w.palabra)}</div>`).join('') + '</div>',
  ordenar: (p, de) => {
    ORACIONES = de('Oraciones').map(r => String(r.oracion).trim().split(/\s+/));
    hechas = ORACIONES.map(() => []);
    return '<p>Toca las palabras en orden.</p>' + ORACIONES.map((o, i) => `<div style="margin-bottom:14px">${mezclar(o).map(w => `<button class="b" data-ficha="${i}">${esc(w)}</button>`).join('')}
      <p id="or${i}" style="min-height:1.3em;font-weight:700"></p><button class="b" data-borrar="${i}">Borrar</button></div>`).join('');
  },
  sopa: (p, de) => {
    SOPA = de('Palabras').filter(w => String(w.sopa).toLowerCase() === 'si').map(w => String(w.palabra).toUpperCase())
      .filter(w => /^[A-Z]{2,10}$/.test(w)).sort((a, b) => b.length - a.length);
    crearSopa();
    return `<p>Toca la primera y la última letra de cada palabra.</p><div style="display:grid;grid-template-columns:repeat(10,1fr);gap:2px">${sopa.flat().map((l, i) =>
      `<button data-celda="${i}" style="aspect-ratio:1;padding:0;border:1px solid var(--claro);border-radius:4px;background:#fff;color:var(--negro);font-weight:700">${l}</button>`).join('')}</div>
      <p>${SOPA.map(w => `<span id="w-${w}" style="margin-right:10px">${w}</span>`).join(' ')}</p>`;
  },
  palabras: (p, de) => {
    const g = {};
    de('Palabras').filter(w => w.grupo).forEach(w => (g[w.grupo] = g[w.grupo] || []).push(w.palabra));
    return Object.entries(g).map(([t, l]) => `<h4>${esc(t)}</h4>${l.map(w => decir(w)).join('')}`).join('');
  },
  resumen: () => btnVisto('objetivo', leccion)
};

// LECCIONES[n] arma las pantallas de la lección n con las filas de la hoja
const LECCIONES = new Proxy({}, { get: (_, n) => {
  const de = tabla => ((D.contenido || {})[tabla] || []).filter(f => f.leccion == n);
  const filas = de('Pantallas').filter(p => TIPOS[p.tipo]);
  if (!filas.length) return undefined;
  return filas.map(p => () => `<h3>${esc(p.titulo)}</h3>${img(p.imagen, 'display:block;max-width:70%;margin:auto')}
    ${p.texto ? `<p>${lineas(p.texto)}</p>` : ''}${p.audio ? decir(p.audio, 'Escuchar') : ''}${TIPOS[p.tipo](p, de)}`);
} });

function crearSopa() {
  sopa = Array.from({ length: 10 }, () => Array(10).fill(''));
  inicio = null;
  for (const w of SOPA) {
    for (let t = 0; t < 500; t++) {
      const v = Math.random() < 0.5, f = Math.floor(Math.random() * (v ? 11 - w.length : 10)), c = Math.floor(Math.random() * (v ? 10 : 11 - w.length));
      const pos = [...w].map((l, i) => [f + (v ? i : 0), c + (v ? 0 : i), l]);
      if (pos.every(([y, x, l]) => !sopa[y][x] || sopa[y][x] === l)) { pos.forEach(([y, x, l]) => sopa[y][x] = l); break; }
    }
  }
  sopa = sopa.map(r => r.map(l => l || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]));
}
function tocarCelda(b) {
  const i = Number(b.dataset.celda);
  if (inicio === null) { inicio = i; b.style.outline = '3px solid var(--rojo)'; return; }
  const a = inicio, celdas = document.querySelectorAll('[data-celda]');
  celdas[a].style.outline = ''; inicio = null;
  const df = Math.floor(i / 10) - Math.floor(a / 10), dc = i % 10 - a % 10;
  if (df && dc) return;
  const paso = df ? 10 * Math.sign(df) : Math.sign(dc), n = Math.abs(df || dc);
  const ids = Array.from({ length: n + 1 }, (_, k) => a + k * paso);
  const texto = ids.map(k => celdas[k].textContent).join('');
  const w = SOPA.find(w => w === texto || w === [...texto].reverse().join(''));
  if (!w) return;
  ids.forEach(k => celdas[k].style.background = 'var(--claro)');
  $('w-' + w).style.textDecoration = 'line-through';
}
let leccion = 0, paso = 0, respuestas = {};
function verPaso() {
  const pasos = LECCIONES[leccion];
  $('view').innerHTML = `<div class="c"><small>Pantalla ${paso + 1} de ${pasos.length}</small>${pasos[paso]()}<p>
    <button class="b" data-paso="-1">${paso ? 'Atrás' : 'Salir de la lección'}</button>
    ${paso < pasos.length - 1 ? '<button class="b" data-paso="1">Siguiente</button>' : ''}</p></div>`;
  document.querySelectorAll('[data-campo]').forEach(c => c.value = respuestas[c.dataset.campo] || '');
  scrollTo(0, 0);
}
document.addEventListener('input', e => { if (e.target.dataset.campo) respuestas[e.target.dataset.campo] = e.target.value; });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.leccion) { leccion = Number(b.dataset.leccion); paso = 0; verPaso(); }
  if (b.dataset.paso) { paso += Number(b.dataset.paso); if (paso < 0) render(); else verPaso(); }
  if (b.dataset.celda) tocarCelda(b);
  if (b.dataset.ficha) {
    const i = Number(b.dataset.ficha);
    hechas[i].push(b.textContent); b.disabled = true; b.style.opacity = 0.4;
    const frase = hechas[i].join(' '), completa = hechas[i].length === ORACIONES[i].length;
    $('or' + i).textContent = frase + (completa ? (frase === ORACIONES[i].join(' ') ? ' ✅' : ' ❌ Borra e inténtalo otra vez') : '');
  }
  if (b.dataset.borrar) {
    const i = Number(b.dataset.borrar);
    hechas[i] = []; $('or' + i).textContent = '';
    document.querySelectorAll(`[data-ficha="${i}"]`).forEach(x => { x.disabled = false; x.style.opacity = 1; });
  }
  if ('revisar' in b.dataset) {
    let ok = 0;
    COMPLETAR.forEach((c, i) => {
      const sel = document.querySelector(`[data-campo="c${i}"]`), bien = sel.value === String(c.correcta).trim();
      if (bien) ok++;
      sel.style.border = '2px solid ' + (bien ? 'green' : 'var(--rojo)');
    });
    $('nota').textContent = `${ok} de ${COMPLETAR.length} correctas.` + (ok < COMPLETAR.length ? ' Corrige las rojas y revisa otra vez.' : ' ¡Muy bien!');
  }
  if (b.dataset.say && window.speechSynthesis) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(b.dataset.say);
    u.lang = 'en-US'; u.rate = 0.8; speechSynthesis.speak(u);
  }
});

