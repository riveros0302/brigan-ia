// widget/widget.js
/**
 * Widget de chat de Brigan Pets.
 * Uso en cualquier página:  <script src="https://TU-SERVICIO/widget.js" defer></script>
 */
(() => {
  // La URL del servicio se obtiene del propio <script> que cargó este archivo.
  const URL_ASISTENTE = new URL(document.currentScript.src).origin;
  const MAX_HISTORIAL = 10;
  const historial = []; // [{ rol: 'user' | 'model', texto }]

  // ---------- Estilos (colores de Brigan) ----------
  const estilos = document.createElement('style');
  estilos.textContent = `
    .brigi-boton { position: fixed; right: 16px; bottom: 16px; z-index: 9999;
      width: 56px; height: 56px; border-radius: 50%; border: 0; cursor: pointer;
      background: #1F4D3A; color: #fff; font-size: 26px; box-shadow: 0 4px 14px rgba(0,0,0,.25); }
    .brigi-panel { position: fixed; right: 16px; bottom: 84px; z-index: 9999;
      width: min(360px, calc(100vw - 32px)); height: min(520px, calc(100vh - 120px));
      display: none; flex-direction: column; overflow: hidden; border-radius: 16px;
      background: #fff; box-shadow: 0 8px 30px rgba(0,0,0,.25); font-family: Nunito, system-ui, sans-serif; }
    .brigi-panel.abierto { display: flex; }
    .brigi-cabecera { background: #1F4D3A; color: #fff; padding: 12px 16px; font-weight: 800; }
    .brigi-mensajes { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
    .brigi-msg { max-width: 85%; padding: 8px 12px; border-radius: 12px; white-space: pre-wrap; line-height: 1.4; font-size: 14px; }
    .brigi-msg.user { align-self: flex-end; background: #1F4D3A; color: #fff; }
    .brigi-msg.model { align-self: flex-start; background: #F1F3F2; color: #1d1d1d; }
    .brigi-aviso { font-size: 11px; color: #666; padding: 0 12px 6px; }
    .brigi-form { display: flex; gap: 8px; padding: 12px; border-top: 1px solid #eee; }
    .brigi-form input { flex: 1; padding: 10px; border: 1px solid #ccc; border-radius: 10px; font-size: 14px; }
    .brigi-form button { padding: 0 14px; border: 0; border-radius: 10px; background: #1F4D3A; color: #fff; cursor: pointer; }
    .brigi-form button:disabled { opacity: .5; }
  `;
  document.head.appendChild(estilos);

  // ---------- Estructura ----------
  const boton = document.createElement('button');
  boton.className = 'brigi-boton';
  boton.setAttribute('aria-label', 'Abrir chat');
  boton.textContent = '🐾';

  const panel = document.createElement('div');
  panel.className = 'brigi-panel';
  panel.innerHTML = `
    <div class="brigi-cabecera">Brigi · Asistente de Brigan</div>
    <div class="brigi-mensajes"></div>
    <div class="brigi-aviso">No compartas datos personales en este chat.</div>
    <form class="brigi-form">
      <input name="texto" maxlength="500" autocomplete="off" placeholder="Escribe tu pregunta…" />
      <button type="submit">Enviar</button>
    </form>`;

  document.body.append(boton, panel);
  const lista = panel.querySelector('.brigi-mensajes');
  const formulario = panel.querySelector('form');
  const entrada = formulario.querySelector('input');
  const enviarBtn = formulario.querySelector('button');

  boton.addEventListener('click', () => {
    panel.classList.toggle('abierto');
    if (panel.classList.contains('abierto')) entrada.focus();
  });

  // textContent (NUNCA innerHTML) para que ningún texto se ejecute como código.
  function agregarBurbuja(rol, texto) {
    const burbuja = document.createElement('div');
    burbuja.className = `brigi-msg ${rol}`;
    burbuja.textContent = texto;
    lista.appendChild(burbuja);
    lista.scrollTop = lista.scrollHeight;
    return burbuja;
  }

  agregarBurbuja('model', '¡Hola! Soy Brigi 🐾 ¿En qué te ayudo?');

  // ---------- Enviar y leer la respuesta por fragmentos ----------
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const texto = entrada.value.trim();
    if (!texto) return;

    entrada.value = '';
    enviarBtn.disabled = true;
    agregarBurbuja('user', texto);
    const burbuja = agregarBurbuja('model', '…');

    try {
      const respuesta = await fetch(`${URL_ASISTENTE}/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mensaje: texto,
          historial: historial.slice(-MAX_HISTORIAL),
        }),
      });

      if (respuesta.status === 429)
        throw new Error('Muchos mensajes seguidos. Espera un minuto 🙏');
      if (!respuesta.ok || !respuesta.body)
        throw new Error('No pude responder. Intenta de nuevo.');

      const lector = respuesta.body.getReader();
      const decodificador = new TextDecoder();
      let completo = '';
      burbuja.textContent = '';
      while (true) {
        const { done, value } = await lector.read();
        if (done) break;
        completo += decodificador.decode(value, { stream: true });
        burbuja.textContent = completo;
        lista.scrollTop = lista.scrollHeight;
      }

      // Se guarda el intercambio para enviarlo en el próximo mensaje.
      historial.push(
        { rol: 'user', texto },
        { rol: 'model', texto: completo || '…' },
      );
    } catch (error) {
      burbuja.textContent = error.message;
    } finally {
      enviarBtn.disabled = false;
      entrada.focus();
    }
  });
})();
