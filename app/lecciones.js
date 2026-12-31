// Cada lección es una lista de pantallas. Para crear otra, agrega su número con sus pantallas.
const decir = (t, etiqueta) => `<button class="b" data-say="${esc(t)}">🔊 ${esc(etiqueta || t)}</button>`;
const PALABRAS_1 = {
  'Alfabeto y sonidos': ['cat', 'rain', 'tall', 'real', 'piano', 'radio', 'hotel', 'audio', 'letter', 'spell'],
  'Presentación': ['name', 'I', 'you', 'my', 'your', 'am', 'is', 'man', 'woman', 'nice to meet you'],
  'Saludos': ['hello', 'good morning', 'good afternoon', 'good evening', 'how are you?', 'fine', 'thank you', 'welcome', 'goodbye', 'see you later']
};
const DIALOGO_1 = [
  ['Indira', 'Good morning! Welcome.'], ['Eduardo', 'Good morning. Thank you.'],
  ['Indira', 'My name is Indira. What is your name?'], ['Eduardo', 'My name is Eduardo. Nice to meet you.'],
  ['Indira', 'Nice to meet you too.'], ['Adolf', 'Hello. I am Adolf.'], ['Eduardo', 'Hi, Adolf. How are you?'],
  ['Adolf', 'I am fine, thank you.'], ['Indira', 'See you later!'], ['Eduardo', 'Bye!']
];
// [antes, después, respuesta, opciones]
const COMPLETAR_1 = [
  ['Good', '! (saludo en la mañana)', 'morning', ['night', 'morning', 'later']],
  ['My name', 'Indira.', 'is', ['am', 'is', 'are']],
  ['How', 'you?', 'are', ['is', 'am', 'are']],
  ['I', 'fine, thank you.', 'am', ['am', 'is', 'are']],
  ['Adolf is a', '.', 'man', ['woman', 'man', 'girl']],
  ['Nice to', 'you.', 'meet', ['meet', 'see later', 'thank']],
  ['See you', '!', 'later', ['good', 'later', 'welcome']]
];
const LECCIONES = {
  1: [
    () => `<h2>Objetivo 1: Welcome</h2><p>Aprenderás a saludar, presentarte y reconocer los primeros sonidos del inglés.</p>`,
    () => `<img src="img/eduardo.png" alt="Eduardo" style="display:block;max-width:70%;margin:auto" onerror="this.remove()">
      <h2>HELLO, MY NAME IS EDUARDO</h2>${decir('Hello, my name is Eduardo', 'Escuchar')}
      <p>En esta lección vamos a aprender estos tres temas:</p><ol><li>Alfabeto</li><li>Presentación personal</li><li>Saludos</li></ol>`,
    () => `<h3>Antes de empezar</h3><p>1. Escribe 5 palabras en inglés que ya conozcas.</p>
      ${[1, 2, 3, 4, 5].map(i => `<input data-campo="p${i}" placeholder="Palabra ${i}" style="width:100%;padding:8px;margin-bottom:6px">`).join('')}
      <p>2. ¿Sabes saludar y decir tu nombre? Inténtalo.</p><textarea data-campo="saludo" rows="3" style="width:100%"></textarea>
      <p>3. Lee en voz alta y luego escucha:</p>${['piano', 'radio', 'hotel', 'chocolate'].map(w => decir(w)).join('')}`,
    () => `<h3>Episodio 1: Llegando al Congreso</h3><p>Escucha cada línea y repítela.</p>` + DIALOGO_1.map(([quien, frase]) =>
      `<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px">
        <img src="img/${quien.toLowerCase()}.png" alt="" width="44" height="44" style="border-radius:50%;object-fit:cover" onerror="this.remove()">
        <div style="flex:1"><b style="color:var(--azul)">${quien}</b><br>${esc(frase)}</div>
        <button class="b" data-say="${esc(frase)}" aria-label="Escuchar">🔊</button></div>`).join(''),
    () => `<h3>Gramática</h3>
      <h4>1. Preguntar cómo está alguien</h4><p><b>How + are + sujeto?</b><br>How are you? (¿Cómo estás?)<br>I am fine, thank you.</p>
      <h4>2. Decir tu nombre</h4><p><b>Sujeto + is + nombre</b><br>My name is Indira.<br>What is your name?</p>
      <h4>3. Decir quién es</h4><p><b>Sujeto + am / is / are + complemento</b><br>I am Adolf. · You are welcome. · Adolf is a man. · Indira is a woman.</p>
      <p><i>I</i> va con <b>am</b>; <i>he, she, it</i> con <b>is</b>; <i>you, we, they</i> con <b>are</b>.</p>`,
    () => `<h3>Completa</h3>` + COMPLETAR_1.map(([antes, despues, , opciones], i) =>
      `<p>${i + 1}. ${antes} <select data-campo="c${i}"><option value="">…</option>${opciones.map(o => `<option>${o}</option>`).join('')}</select> ${despues}</p>`).join('') +
      `<button class="b" data-revisar>Revisar</button><p id="nota" aria-live="polite"></p>`,
    () => `<h3>8 palabras con imagen</h3><p>Mira, escucha y repite.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">` +
      ['man', 'woman', 'boy', 'girl', 'morning', 'afternoon', 'evening', 'night'].map(w =>
        `<div style="text-align:center"><img src="img/examples/${w}.png" alt="${w}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px" onerror="this.remove()"><br>${decir(w)}</div>`).join('') + '</div>',
    () => `<h3>Tus 30 palabras</h3><p>Toca para escuchar y repite.</p>` +
      Object.entries(PALABRAS_1).map(([t, l]) => `<h4>${t}</h4>${l.map(w => decir(w)).join('')}`).join('') +
      `<p>¿Ya las practicaste?</p>${btnVisto('objetivo', 1)}`
  ]
};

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
  if ('revisar' in b.dataset) {
    let ok = 0;
    COMPLETAR_1.forEach((c, i) => {
      const sel = document.querySelector(`[data-campo="c${i}"]`), bien = sel.value === c[2];
      if (bien) ok++;
      sel.style.border = '2px solid ' + (bien ? 'green' : 'var(--rojo)');
    });
    $('nota').textContent = `${ok} de ${COMPLETAR_1.length} correctas.` + (ok < COMPLETAR_1.length ? ' Corrige las rojas y revisa otra vez.' : ' ¡Muy bien!');
  }
  if (b.dataset.say && window.speechSynthesis) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(b.dataset.say);
    u.lang = 'en-US'; u.rate = 0.8; speechSynthesis.speak(u);
  }
});
