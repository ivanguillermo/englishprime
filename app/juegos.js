// Juegos de la pestaña Practicar: Leitner y Kim's Game
let mazo = [], carta = 0, aciertos = 0, kim = null, reloj = null;
const palabras = () => {
  const vistas_ = new Set();
  return ((D.contenido || {}).Palabras || []).filter(w => !vistas_.has(w.palabra) && vistas_.add(w.palabra));
};
const ficha = w => D.leitner.find(f => f.palabra === String(w.palabra));
const pendientes = () => {
  const con = palabras().filter(w => w.espanol);
  return con.filter(w => ficha(w) && ficha(w).toca).concat(con.filter(w => !ficha(w)));
};
const pantalla = html => { $('view').innerHTML = `<div class="c">${html}</div>`; scrollTo(0, 0); };

vistas.practicar = () => {
  clearInterval(reloj);
  const cajas = [1, 2, 3, 4, 5].map(n => D.leitner.filter(f => f.caja === n).length);
  return (estado('leitner') === 'activo' ? `<div class="c"><h3>Repaso Leitner</h3><p>Para hoy: <b>${Math.min(pendientes().length, 15)}</b> tarjetas</p>
      <p>${cajas.map((n, i) => `Caja ${i + 1}: ${n}`).join(' · ')}</p><button class="b" data-juego="leitner">Empezar</button></div>` : '') +
    (estado('kims') === 'activo' ? `<div class="c"><h3>Kim's Game</h3><p>Memoriza 8 palabras en 20 segundos y descubre cuál falta.</p><button class="b" data-juego="kims">Jugar</button></div>` : '');
};

function verCarta(abierta) {
  const w = mazo[carta];
  if (!w) return pantalla(mazo.length ? `<h3>Repaso terminado</h3><p>Recordaste ${aciertos} de ${mazo.length}.</p><button class="b" data-tab="practicar">Volver</button>`
    : '<p>No tienes tarjetas para hoy. ¡Vuelve mañana!</p><button class="b" data-tab="practicar">Volver</button>');
  pantalla(`<small>Tarjeta ${carta + 1} de ${mazo.length}</small><h2 style="text-align:center">${esc(w.palabra)}</h2>
    <p style="text-align:center">${decir(w.palabra, 'Escuchar')}</p>` + (abierta
      ? `<div style="text-align:center">${img(w.imagen, 'max-width:60%;border-radius:10px')}<h3>${esc(w.espanol)}</h3>
         <button class="b" data-resp="no" style="background:var(--rojo)">No la sabía</button><button class="b" data-resp="si">La sabía</button></div>`
      : '<p style="text-align:center">Di qué significa antes de mirar.<br><button class="b" data-voltear>Ver respuesta</button></p>') +
    '<p><button class="b" data-tab="practicar">Salir</button></p>');
}

function rondaKim() {
  clearInterval(reloj);
  const set = mezclar(palabras()).slice(0, 8);
  if (set.length < 4) return pantalla('<p>Aún no hay suficientes palabras.</p><button class="b" data-tab="practicar">Volver</button>');
  kim = { set, falta: set[Math.floor(Math.random() * set.length)] };
  let s = 20;
  pantalla(`<h3>Memoriza (<span id="seg">${s}</span> s)</h3>${tablero(set)}<p><button class="b" data-kim-listo>¡Listo!</button><button class="b" data-tab="practicar">Salir</button></p>`);
  reloj = setInterval(() => {
    if (!$('seg')) return clearInterval(reloj);
    $('seg').textContent = --s;
    if (!s) preguntaKim();
  }, 1000);
}
const tablero = l => '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + l.map(w =>
  `<div style="border:1px solid var(--claro);border-radius:8px;padding:8px;text-align:center">${img(w.imagen, 'width:60%')}<br><b>${esc(w.palabra)}</b></div>`).join('') + '</div>';
function preguntaKim() {
  clearInterval(reloj);
  pantalla(`<h3>¿Cuál falta?</h3>${tablero(mezclar(kim.set.filter(w => w !== kim.falta)))}<p>` +
    mezclar(kim.set).map(w => `<button class="b" data-kim="${esc(w.palabra)}">${esc(w.palabra)}</button>`).join('') +
    '</p><p id="kimres" aria-live="polite"></p><button class="b" data-juego="kims">Otra ronda</button><button class="b" data-tab="practicar">Salir</button>');
}

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tab) clearInterval(reloj);
  if (b.dataset.juego === 'leitner') { mazo = mezclar(pendientes().slice(0, 15)); carta = aciertos = 0; verCarta(); }
  if (b.dataset.juego === 'kims') rondaKim();
  if ('voltear' in b.dataset) verCarta(true);
  if ('kimListo' in b.dataset) preguntaKim();
  if (b.dataset.kim) {
    const bien = b.dataset.kim === String(kim.falta.palabra);
    $('kimres').textContent = bien ? '✅ ¡Correcto!' : '❌ Faltaba: ' + kim.falta.palabra;
    document.querySelectorAll('[data-kim]').forEach(x => x.disabled = true);
  }
  if (b.dataset.resp) {
    const w = mazo[carta], bien = b.dataset.resp === 'si';
    let f = ficha(w);
    if (!f) D.leitner.push(f = { palabra: String(w.palabra), caja: 0 });
    f.caja = bien ? Math.min(f.caja + 1, 5) : 1; f.toca = false;
    if (bien) aciertos++;
    carta++; verCarta();
    try { await api({ accion: 'leitner', token, palabra: String(w.palabra), bien }); $('msg').textContent = ''; }
    catch (x) { $('msg').textContent = 'No se guardó "' + w.palabra + '": ' + x.message; }
  }
});
