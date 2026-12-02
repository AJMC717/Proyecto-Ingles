/* ============================================================
   audio.js
   Voz y micrófono: que la página hable (speechSynthesis) y te escuche (SpeechRecognition).
   ============================================================ */

  /* ============================================================
     SONIDOS DE ACIERTO Y FALLO (se generan con el navegador, no hay archivos)
     - sonidoAcierto(): campanita alegre al ganar puntos.
     - sonidoFallo():   tono grave corto al equivocarse.
     ============================================================ */
  let contextoSonidos = null;

  function obtenerContextoSonidos() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!contextoSonidos) contextoSonidos = new Ctx();
    if (contextoSonidos.state === "suspended") contextoSonidos.resume();
    return contextoSonidos;
  }

  // Toca una lista de notas [frecuencia, retraso, duracion] con el tipo de onda indicado
  function tocarNotas(notas, tipo, volumen) {
    try {
      const ctx = obtenerContextoSonidos();
      if (!ctx) return;
      const ahora = ctx.currentTime;
      notas.forEach(function (n) {
        const inicio = ahora + n[1];
        const osc = ctx.createOscillator();
        const gan = ctx.createGain();
        osc.type = tipo;
        osc.frequency.setValueAtTime(n[0], inicio);
        gan.gain.setValueAtTime(0.0001, inicio);
        gan.gain.exponentialRampToValueAtTime(volumen, inicio + 0.02);
        gan.gain.exponentialRampToValueAtTime(0.0001, inicio + n[2]);
        osc.connect(gan);
        gan.connect(ctx.destination);
        osc.start(inicio);
        osc.stop(inicio + n[2] + 0.02);
      });
    } catch (e) { /* si el navegador bloquea el audio, el juego sigue */ }
  }

  function sonidoAcierto() {
    tocarNotas([[523.25, 0, 0.18], [659.25, 0.09, 0.18], [783.99, 0.18, 0.18], [1046.5, 0.27, 0.35]], "sine", 0.2);
  }

  function sonidoFallo() {
    tocarNotas([[220, 0, 0.2], [164.81, 0.16, 0.35]], "sawtooth", 0.12);
  }

  /* ============================================================
     PASO AUDIO 1: que la página HABLE (texto -> voz)
     Usa "speechSynthesis", que viene incluido en el navegador:
     no hay que descargar archivos de audio ni pagar nada.
     ============================================================ */
  function decirEnVozAlta(texto, velocidad) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel(); // corta lo que estuviera sonando
    const voz = new SpeechSynthesisUtterance(texto);
    voz.lang = "en-US";              // pronunciacion en ingles
    voz.rate = velocidad || 0.9;     // 1 = normal, menos = mas lento
    window.speechSynthesis.speak(voz);
  }

  // Version rapida para palabras sueltas (modo "Build sentences")
let ultimaVoz = null; // guardamos la referencia para que el navegador no la borre
let vozLocal = null;  // voz instalada en el equipo (suena sin demora)

function elegirVozLocal() {
  const voces = window.speechSynthesis.getVoices();
  vozLocal = voces.find(v => v.lang === "en-US" && v.localService)
          || voces.find(v => v.lang.startsWith("en") && v.localService)
          || null;
}
if ("speechSynthesis" in window) {
  elegirVozLocal();
  window.speechSynthesis.onvoiceschanged = elegirVozLocal;
}

function decirPalabraRapida(texto) {
  if (!("speechSynthesis" in window)) return;
  const sintetizador = window.speechSynthesis;
  if (sintetizador.speaking || sintetizador.pending) sintetizador.cancel();
  ultimaVoz = new SpeechSynthesisUtterance(texto);
  ultimaVoz.lang = "en-US";
  if (vozLocal) ultimaVoz.voice = vozLocal;
  ultimaVoz.rate = 0.9;
  sintetizador.speak(ultimaVoz);
}

  // "Calentamos" el motor de voz en el primer toque, para que la primera palabra no tarde
  function calentarVoz() {
    if (!("speechSynthesis" in window)) return;
    const silencio = new SpeechSynthesisUtterance(" ");
    silencio.volume = 0;
    window.speechSynthesis.speak(silencio);
  }
  document.addEventListener("pointerdown", calentarVoz, { once: true });

  document.getElementById("btnOirNormal").addEventListener("click", () => {
    decirEnVozAlta(preguntas[preguntaActual].respuestaCorrecta, 0.9);
  });
  document.getElementById("btnOirLento").addEventListener("click", () => {
    decirEnVozAlta(preguntas[preguntaActual].respuestaCorrecta, 0.5);
  });

  /* ============================================================
     PASO AUDIO 2: que la página ESCUCHE (voz -> texto)
     Usa "SpeechRecognition". Funciona en Chrome y Edge
     (en Firefox no existe). Pide permiso para usar el micrófono.
     ============================================================ */
  const ReconocimientoVoz = window.SpeechRecognition || window.webkitSpeechRecognition;
  let escuchando = false;
  const btnMic = document.getElementById("btnMic");

  // Texto del botón del micrófono según el modo
  function textoBotonMic() {
    if (modoActual === "frases") return "🎤 Tap and say the phrase";
    // En Flash Cards: "verb" si son los dibujos de verbos, "word" en las demás categorías
    if (MODOS_VERBOS.includes(modoActual) && categoriaFlash !== "verbos") return "🎤 Tap and say the word";
    return "🎤 Tap and say the verb";
  }

  function prepararZonaHablar() {
    escuchando = false;
    btnMic.classList.remove("escuchando");
    btnMic.disabled = false;
    btnMic.textContent = textoBotonMic();
   
    if (!ReconocimientoVoz) {
      mensaje.textContent = "Speech not supported. Try Chrome or Edge.";
    }
  }

  function empezarAEscuchar() {
    if (!ReconocimientoVoz || escuchando || respondiendo) return;

    const reconocimiento = new ReconocimientoVoz();
    reconocimiento.lang = "en-US";      // esperamos que hable en inglés
    reconocimiento.maxAlternatives = 5; // pedimos varias "posibles" transcripciones
    reconocimiento.interimResults = false;

    escuchando = true;
    btnMic.classList.add("escuchando");
    btnMic.textContent = "🎙️ Listening...";
    mensaje.textContent = "";

    reconocimiento.onresult = (evento) => {
      const alternativas = Array.from(evento.results[0]).map(a => a.transcript);
      verificarHabla(alternativas);
    };

    reconocimiento.onerror = (evento) => {
      if (evento.error === "not-allowed" || evento.error === "service-not-allowed") {
        mensaje.textContent = "I need permission to use the microphone.";
      } else if (evento.error === "network") {
        mensaje.textContent = "No internet or voice service. Try Chrome.";
      } else if (evento.error === "no-speech") {
        mensaje.textContent = "I didn't hear you. Try again.";
      } else {
        mensaje.textContent = "Couldn't hear you. Try again.";
      }
    };

    reconocimiento.onend = () => {
      escuchando = false;
      btnMic.classList.remove("escuchando");
      if (!respondiendo) btnMic.textContent = textoBotonMic();
    };

    reconocimiento.start();
  }

  function limpiarTexto(texto) {
    return texto.toLowerCase().replace(/[^a-z' ]/g, "").trim();
  }

  function verificarHabla(alternativas) {
    if (respondiendo) return;
    respondiendo = true;

    const q = preguntas[preguntaActual];
    const correcta = limpiarTexto(q.respuestaCorrecta);
    const escuchadas = alternativas.map(limpiarTexto);

    // En el modo "completo" se puede intentar las veces que quieras (no suma puntos)
    if (modoActual === "completo" || modoActual === "frases") {
      respondiendo = false;
      const ok = escuchadas.some(t => t === correcta || t.split(" ").includes(correcta));
      mensaje.textContent = ok ? "🎤🎉 Great!"
        : 'I heard: "' + (escuchadas[0] || "...") + '"';
      if (ok) pronunciacionOk = true;
      else manejarFallo(q.respuestaCorrecta, 'I heard: "' + (escuchadas[0] || "...") + '"');
      return;
    }

    // Es correcto si alguna de las transcripciones es el verbo
    // (o lo contiene, por si dijo "to play" o "play play")
    const esCorrecto = escuchadas.some(t => t === correcta || t.split(" ").includes(correcta));

    // Si falla (y el navegador sí reconoce voz), se queda en la misma pregunta
    if (!esCorrecto && ReconocimientoVoz) {
      respondiendo = false;
      manejarFallo(q.respuestaCorrecta, escuchadas[0] ? 'I heard: "' + escuchadas[0] + '"' : "");
      return;
    }

    marcarResultado(esCorrecto, q.respuestaCorrecta);
    if (!esCorrecto && escuchadas[0]) {
      mensaje.textContent = 'I heard: "' + escuchadas[0] + '" · It was: ' + q.respuestaCorrecta;
    }
    avanzar();
  }

  btnMic.addEventListener("click", empezarAEscuchar);
