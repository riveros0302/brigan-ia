/**
 * Widget de chat de Brigan Pets.
 * Uso en cualquier página:  <script src="https://TU-SERVICIO/widget.js" defer></script>
 *
 * Estilos copiados de los tokens de brigan.cl (app/globals.css de la tienda):
 * verde, crema, terracota, tinta, borde/línea y la fuente Nunito.
 */
(() => {
  // La URL del servicio se obtiene del propio <script> que cargó este archivo.
  const URL_ASISTENTE = new URL(document.currentScript.src).origin;
  const LOGO = 'https://brigan.cl/marca/logo-dorado.png';
  const WHATSAPP = 'https://wa.me/56920044517';
  const MAX_HISTORIAL = 10;
  const historial = []; // [{ rol: 'user' | 'model', texto }]

  // ---------- Estilos (tokens de brigan.cl) ----------
  const estilos = document.createElement('style');
  estilos.textContent = `
    .brigi {
      --brigi-verde: #1f4d3a;
      --brigi-verde-medio: #2a5c46;
      --brigi-crema: #ede4d3;
      --brigi-terracota: #a9552f;
      --brigi-tinta: #23332a;
      --brigi-gris-claro: #62665a;
      --brigi-borde: #ddd3c0;
      --brigi-linea: #e7dfd0;
      --brigi-salvia: #d9e3d6;
      --brigi-salvia-oscuro: #a9bca9;
      --brigi-whatsapp: #1f7a45;
      --brigi-sombra: 0 12px 28px rgba(35, 51, 42, 0.14);
      font-family: var(--fuente-nunito, 'Nunito'), ui-sans-serif, system-ui, sans-serif;
      color: var(--brigi-tinta);
      line-height: normal;
    }
    .brigi *, .brigi *::before, .brigi *::after { box-sizing: border-box; }

    /* Botón flotante */
    .brigi-boton {
      position: fixed; right: 16px; bottom: 16px; z-index: 9998;
      display: flex; align-items: center; gap: 8px;
      height: 52px; padding: 0 20px 0 16px; border: 0; border-radius: 9999px; cursor: pointer;
      background: var(--brigi-verde); color: #fff;
      font: inherit; font-size: 15px; font-weight: 900;
      box-shadow: var(--brigi-sombra); transition: background .15s, transform .15s;
    }
    .brigi-boton:hover { background: var(--brigi-verde-medio); }
    .brigi-boton:focus-visible { outline: 0; box-shadow: 0 0 0 3px var(--brigi-salvia-oscuro), var(--brigi-sombra); }
    .brigi-boton-huella { font-size: 22px; line-height: 1; }
    .brigi.abierto .brigi-boton { display: none; }

    /* Panel */
    .brigi-panel {
      position: fixed; right: 16px; bottom: 16px; z-index: 9999;
      width: 380px; height: min(580px, calc(100vh - 32px));
      display: none; flex-direction: column; overflow: hidden;
      background: #fff; border: 1px solid var(--brigi-linea); border-radius: 16px;
      box-shadow: var(--brigi-sombra);
    }
    .brigi.abierto .brigi-panel { display: flex; }
    @media (max-width: 480px) {
      .brigi-panel { right: 0; bottom: 0; width: 100vw; height: 100dvh; border-radius: 0; border: 0; }
    }
    @media (prefers-reduced-motion: no-preference) {
      .brigi.abierto .brigi-panel { animation: brigi-aparecer .2s ease-out; }
    }
    @keyframes brigi-aparecer { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

    /* Cabecera */
    .brigi-cabecera {
      display: flex; align-items: center; gap: 12px;
      padding: 14px 14px 14px 16px; background: var(--brigi-verde); color: #fff;
    }
    .brigi-logo {
      width: 40px; height: 40px; flex: none; border-radius: 9999px;
      background: var(--brigi-verde-medio); display: flex; align-items: center; justify-content: center;
      overflow: hidden; font-size: 20px;
    }
    .brigi-logo img { width: 30px; height: 30px; object-fit: contain; }
    .brigi-titulo { flex: 1; min-width: 0; }
    .brigi-titulo strong { display: block; font-size: 16px; font-weight: 900; }
    .brigi-titulo span { display: block; font-size: 12px; font-weight: 600; color: var(--brigi-salvia); }
    .brigi-cerrar {
      width: 36px; height: 36px; flex: none; border: 0; border-radius: 9999px; cursor: pointer;
      background: transparent; color: #fff; font-size: 22px; line-height: 1;
    }
    .brigi-cerrar:hover { background: var(--brigi-verde-medio); }

    /* Mensajes */
    .brigi-mensajes {
      flex: 1; overflow-y: auto; padding: 16px;
      display: flex; flex-direction: column; gap: 10px; background: #fff;
    }
    .brigi-msg {
      max-width: 85%; padding: 10px 14px; border-radius: 16px;
      white-space: pre-wrap; overflow-wrap: anywhere; font-size: 14px; line-height: 1.45;
    }
    .brigi-msg.user { align-self: flex-end; background: var(--brigi-verde); color: #fff; border-bottom-right-radius: 4px; }
    .brigi-msg.model { align-self: flex-start; background: var(--brigi-crema); color: var(--brigi-tinta); border-bottom-left-radius: 4px; }

    /* "Escribiendo…" */
    .brigi-puntos { display: inline-flex; gap: 4px; padding: 4px 0; }
    .brigi-puntos i { width: 6px; height: 6px; border-radius: 9999px; background: var(--brigi-gris-claro); opacity: .5; }
    @media (prefers-reduced-motion: no-preference) {
      .brigi-puntos i { animation: brigi-punto 1s infinite ease-in-out; }
      .brigi-puntos i:nth-child(2) { animation-delay: .15s; }
      .brigi-puntos i:nth-child(3) { animation-delay: .3s; }
    }
    @keyframes brigi-punto { 0%, 100% { opacity: .3; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-3px); } }

    /* Pie */
    .brigi-pie { border-top: 1px solid var(--brigi-linea); padding: 12px 14px 10px; background: #fff; }
    .brigi-form { display: flex; gap: 8px; }
    .brigi-form input {
      flex: 1; min-width: 0; height: 44px; padding: 0 16px;
      border: 1px solid var(--brigi-borde); border-radius: 9999px;
      font: inherit; font-size: 14px; color: var(--brigi-tinta); background: #fff; outline: 0;
      transition: box-shadow .15s;
    }
    .brigi-form input:focus { box-shadow: 0 0 0 2px var(--brigi-salvia-oscuro); }
    .brigi-form button {
      height: 44px; padding: 0 18px; border: 0; border-radius: 9999px; cursor: pointer;
      background: var(--brigi-terracota); color: #fff; font: inherit; font-size: 14px; font-weight: 900;
    }
    .brigi-form button:disabled { opacity: .6; cursor: not-allowed; }
    .brigi-nota {
      display: flex; justify-content: space-between; gap: 8px; margin-top: 8px;
      font-size: 11px; color: var(--brigi-gris-claro);
    }
    .brigi-nota a { color: var(--brigi-whatsapp); font-weight: 800; text-decoration: none; white-space: nowrap; }
    .brigi-nota a:hover { text-decoration: underline; }
  `;
  document.head.appendChild(estilos);

  // ---------- Estructura (HTML fijo: no lleva texto del usuario ni de la IA) ----------
  const raiz = document.createElement('div');
  raiz.className = 'brigi';
  raiz.innerHTML = `
    <button type="button" class="brigi-boton" aria-label="Abrir el chat de Brigan">
      <span class="brigi-boton-huella" aria-hidden="true">🐾</span> ¿Te ayudo?
    </button>
    <section class="brigi-panel" role="dialog" aria-label="Chat con Brigi, asistente de Brigan Pets">
      <header class="brigi-cabecera">
        <div class="brigi-logo"><img src="${LOGO}" alt="" /></div>
        <div class="brigi-titulo">
          <strong>Brigi</strong>
          <span>Asistente de Brigan Pets</span>
        </div>
        <button type="button" class="brigi-cerrar" aria-label="Cerrar el chat">×</button>
      </header>
      <div class="brigi-mensajes" aria-live="polite"></div>
      <div class="brigi-pie">
        <form class="brigi-form">
          <input name="texto" maxlength="500" autocomplete="off" placeholder="Escribe tu pregunta…" aria-label="Tu pregunta" />
          <button type="submit">Enviar</button>
        </form>
        <div class="brigi-nota">
          <span>No compartas datos personales.</span>
          <a href="${WHATSAPP}" target="_blank" rel="noopener">Hablar por WhatsApp</a>
        </div>
      </div>
    </section>`;
  document.body.appendChild(raiz);

  const boton = raiz.querySelector('.brigi-boton');
  const cerrar = raiz.querySelector('.brigi-cerrar');
  const lista = raiz.querySelector('.brigi-mensajes');
  const formulario = raiz.querySelector('form');
  const entrada = formulario.querySelector('input');
  const enviarBtn = formulario.querySelector('button');
  const logo = raiz.querySelector('.brigi-logo img');

  // Si el logo no carga (por ejemplo, en una página de prueba), se muestra la huella.
  logo.addEventListener('error', () => {
    logo.parentElement.textContent = '🐾';
  });

  function abrir() {
    raiz.classList.add('abierto');
    entrada.focus();
  }
  function cerrarPanel() {
    raiz.classList.remove('abierto');
    boton.focus();
  }
  boton.addEventListener('click', abrir);
  cerrar.addEventListener('click', cerrarPanel);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && raiz.classList.contains('abierto')) cerrarPanel();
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

  function mostrarEscribiendo(burbuja) {
    burbuja.textContent = '';
    const puntos = document.createElement('span');
    puntos.className = 'brigi-puntos';
    puntos.setAttribute('aria-label', 'Brigi está escribiendo');
    puntos.append(document.createElement('i'), document.createElement('i'), document.createElement('i'));
    burbuja.appendChild(puntos);
  }

  agregarBurbuja('model', '¡Hola! Soy Brigi 🐾 Te ayudo a encontrar productos para tu perro o gato, o con dudas sobre envíos y cambios.');

  // ---------- Enviar y leer la respuesta por fragmentos ----------
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const texto = entrada.value.trim();
    if (!texto) return;

    entrada.value = '';
    enviarBtn.disabled = true;
    agregarBurbuja('user', texto);
    const burbuja = agregarBurbuja('model', '');
    mostrarEscribiendo(burbuja);

    try {
      const respuesta = await fetch(`${URL_ASISTENTE}/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mensaje: texto, historial: historial.slice(-MAX_HISTORIAL) }),
      });

      if (respuesta.status === 429) throw new Error('Muchos mensajes seguidos. Espera un minuto 🙏');
      if (!respuesta.ok || !respuesta.body) throw new Error('No pude responder. Intenta de nuevo.');

      const lector = respuesta.body.getReader();
      const decodificador = new TextDecoder();
      let completo = '';
      while (true) {
        const { done, value } = await lector.read();
        if (done) break;
        completo += decodificador.decode(value, { stream: true });
        burbuja.textContent = completo;
        lista.scrollTop = lista.scrollHeight;
      }
      if (!completo) burbuja.textContent = '…';

      // Se guarda el intercambio para enviarlo en el próximo mensaje.
      historial.push({ rol: 'user', texto }, { rol: 'model', texto: completo || '…' });
    } catch (error) {
      burbuja.textContent = error instanceof TypeError
        ? 'No me pude conectar. Revisa tu internet e intenta de nuevo.'
        : error.message;
    } finally {
      enviarBtn.disabled = false;
      entrada.focus();
    }
  });
})();
