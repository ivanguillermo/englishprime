// Cada lección es una lista de pantallas. Para crear otra, agrega su número con sus pantallas.
const decir = (t, etiqueta) => `<button class="b" data-say="${esc(t)}">🔊 ${esc(etiqueta || t)}</button>`;
const PALABRAS_1 = {
  'Alfabeto y sonidos': ['cat', 'rain', 'tall', 'real', 'piano', 'radio', 'hotel', 'audio', 'letter', 'spell'],
  'Presentación': ['name', 'I', 'you', 'my', 'your', 'am', 'is', 'man', 'woman', 'nice to meet you'],
  'Saludos': ['hello', 'good morning', 'good afternoon', 'good evening', 'how are you?', 'fine', 'thank you', 'welcome', 'goodbye', 'see you later']
};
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
  if (b.dataset.say && window.speechSynthesis) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(b.dataset.say);
    u.lang = 'en-US'; u.rate = 0.8; speechSynthesis.speak(u);
  }
});
