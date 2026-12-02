/* ============================================================
   ranking.js
   Ranking con dos pestañas, leyendo los mismos registros hist_<usuario>
   que usa "Ver mi historial":
     - Global (por defecto): los puntos acumulados sumando los 3 niveles.
     - By levels: el mejor puntaje de cada usuario en Easy / Medium / Hard.
   Los puntos por acierto dependen del nivel (ver PUNTOS_POR_NIVEL en
   nucleo.js). Los datos guardados están en datos-guardados.js.
   ============================================================ */

  const NIVELES_RANKING = [
    { id: 'facil',   nombre: 'Easy',   emoji: '🟢', color: '#58CC02' },
    { id: 'medio',   nombre: 'Medium', emoji: '🟡', color: '#E9A100' },
    { id: 'dificil', nombre: 'Hard',   emoji: '🔴', color: '#FF4B4B' }
  ];

  // Acepta los valores nuevos (facil/medio/dificil) y los antiguos
  // guardados dentro del texto del modo: "(Easy, Verbs)", "(Hard, ...)".
  function normalizarDificultadRanking(valor) {
    const texto = String(valor || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    if (texto.indexOf('facil') !== -1 || texto.indexOf('easy') !== -1) return 'facil';
    if (texto.indexOf('medio') !== -1 || texto.indexOf('medium') !== -1) return 'medio';
    if (texto.indexOf('dificil') !== -1 || texto.indexOf('hard') !== -1) return 'dificil';
    return null;
  }

  function dificultadDeRegistro(registro) {
    if (!registro) return null;
    return normalizarDificultadRanking(registro.dificultad) ||
           normalizarDificultadRanking(registro.modo);
  }

  function nombreDificultadRanking(id) {
    const nivel = NIVELES_RANKING.find(n => n.id === id);
    return nivel ? nivel.nombre : 'Other';
  }

  // Nombres de todas las cuentas conocidas en este navegador.
  function usuariosDelRanking() {
    let usuarios = [];
    try {
      const guardados = JSON.parse(localStorage.getItem('usuarios') || '[]');
      if (Array.isArray(guardados)) usuarios = guardados;
    } catch (e) {
      usuarios = [];
    }
    if (usuarios.length === 0 && typeof USUARIOS_POR_DEFECTO !== 'undefined') {
      usuarios = USUARIOS_POR_DEFECTO;
    }

    const nombres = usuarios
      .map(u => (u && u.user ? String(u.user) : ''))
      .filter(Boolean);

    const actual = localStorage.getItem('userActual');
    if (actual && nombres.indexOf(actual) === -1) nombres.push(actual);
    return nombres;
  }

  function numeroRanking(valor) {
    const numero = parseInt(valor, 10);
    return isNaN(numero) || numero < 0 ? 0 : numero;
  }

  // Mejor puntaje de cada usuario en una dificultad.
  // El total y la cantidad de partidas solo sirven para desempatar.
  function obtenerRanking(dificultad) {
    const resultados = [];

    usuariosDelRanking().forEach(usuario => {
      let historial = [];
      try {
        historial = JSON.parse(localStorage.getItem('hist_' + usuario) || '[]');
      } catch (e) {
        historial = [];
      }
      if (!Array.isArray(historial)) return;

      const partidas = historial.filter(h => dificultadDeRegistro(h) === dificultad);
      if (partidas.length === 0) return;

      resultados.push({
        usuario,
        mejor: partidas.reduce((max, h) => Math.max(max, numeroRanking(h.puntaje)), 0),
        total: partidas.reduce((sum, h) => sum + numeroRanking(h.puntaje), 0),
        partidas: partidas.length
      });
    });

    return ordenarRanking(resultados);
  }

  // Ranking global: suma de todos los puntos de las partidas de los 3 niveles.
  // Como los puntos ya valen más en los niveles difíciles, jugar más difícil rinde más.
  function obtenerRankingGlobal() {
    const resultados = [];

    usuariosDelRanking().forEach(usuario => {
      let historial = [];
      try {
        historial = JSON.parse(localStorage.getItem('hist_' + usuario) || '[]');
      } catch (e) {
        historial = [];
      }
      if (!Array.isArray(historial)) return;

      const porNivel = { facil: 0, medio: 0, dificil: 0 };
      let partidas = 0;
      historial.forEach(h => {
        const nivel = dificultadDeRegistro(h);
        if (!nivel) return;
        porNivel[nivel] += numeroRanking(h.puntaje);
        partidas++;
      });
      if (partidas === 0) return;

      resultados.push({
        usuario,
        total: porNivel.facil + porNivel.medio + porNivel.dificil,
        porNivel,
        partidas
      });
    });

    return resultados.sort((a, b) =>
      b.total - a.total ||
      b.partidas - a.partidas ||
      a.usuario.localeCompare(b.usuario)
    );
  }

  function ordenarRanking(resultados) {
    return resultados.sort((a, b) =>
      b.mejor - a.mejor ||
      b.total - a.total ||
      a.usuario.localeCompare(b.usuario)
    );
  }

  function escaparHtmlRanking(texto) {
    return String(texto).replace(/[&<>"']/g, caracter => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[caracter]);
  }

  function htmlRankingPorNiveles() {
    const usuarioActual = localStorage.getItem('userActual');
    let html = '';

    NIVELES_RANKING.forEach(nivel => {
      const lista = obtenerRanking(nivel.id);

      html += '<div style="margin-bottom:22px;">';
      html += '<h3 style="margin:0 0 8px; color:#1B1035; font-size:1.05rem;">' +
              nivel.emoji + ' ' + nivel.nombre + '</h3>';

      if (lista.length === 0) {
        html += '<p style="background:#f5f5f5; border-radius:12px; padding:14px; color:#777; font-size:14px; margin:0;">' +
                '📭 No games yet.</p>';
      } else {
        lista.forEach((entry, index) => {
          const medalla = ['🥇', '🥈', '🥉'][index] || (index + 1);
          const esActual = entry.usuario === usuarioActual;
          html += '<div style="display:flex; align-items:center; gap:10px; padding:10px 12px; margin-bottom:8px; border-radius:12px; ' +
                  'background:' + (esActual ? '#E8F5E9' : '#f5f5f5') + '; border-left:4px solid ' + nivel.color + ';">';
          html += '<span style="font-size:1.2rem; width:28px; text-align:center;">' + medalla + '</span>';
          html += '<div style="flex:1; min-width:0;">';
          html += '<div style="font-weight:bold; color:#1B1035; overflow-wrap:anywhere;">' +
                  escaparHtmlRanking(entry.usuario) + (esActual ? ' <span style="color:#58CC02;">(you)</span>' : '') + '</div>';
          html += '<div style="font-size:0.78rem; color:#777;">' + entry.partidas +
                  (entry.partidas === 1 ? ' game' : ' games') + ' · ' + entry.total + ' pts total</div>';
          html += '</div>';
          html += '<span style="color:' + nivel.color + '; font-weight:bold; white-space:nowrap;">⭐ ' + entry.mejor + '</span>';
          html += '</div>';
        });
      }
      html += '</div>';
    });

    html += '<p style="color:#999; font-size:12px; text-align:center; margin:0;">' +
            'Best score per level.</p>';
    return html;
  }

  function htmlRankingGlobal() {
    const usuarioActual = localStorage.getItem('userActual');
    const lista = obtenerRankingGlobal();
    let html = '';

    if (lista.length === 0) {
      return '<p style="background:#f5f5f5; border-radius:12px; padding:14px; color:#777; font-size:14px; margin:0;">' +
             '📭 No games yet.</p>';
    }

    lista.forEach((entry, index) => {
      const medalla = ['🥇', '🥈', '🥉'][index] || (index + 1);
      const esActual = entry.usuario === usuarioActual;
      html += '<div style="display:flex; align-items:center; gap:10px; padding:10px 12px; margin-bottom:8px; border-radius:12px; ' +
              'background:' + (esActual ? '#E8F5E9' : '#f5f5f5') + '; border-left:4px solid #58CC02;">';
      html += '<span style="font-size:1.2rem; width:28px; text-align:center;">' + medalla + '</span>';
      html += '<div style="flex:1; min-width:0;">';
      html += '<div style="font-weight:bold; color:#1B1035; overflow-wrap:anywhere;">' +
              escaparHtmlRanking(entry.usuario) + (esActual ? ' <span style="color:#58CC02;">(you)</span>' : '') + '</div>';
      html += '<div style="font-size:0.78rem; color:#777;">' + entry.partidas +
              (entry.partidas === 1 ? ' game' : ' games') + ' · ' +
              '🟢 ' + entry.porNivel.facil + ' · 🟡 ' + entry.porNivel.medio + ' · 🔴 ' + entry.porNivel.dificil + '</div>';
      html += '</div>';
      html += '<span style="color:#58CC02; font-weight:bold; white-space:nowrap;">⭐ ' + entry.total + '</span>';
      html += '</div>';
    });
    return html;
  }

  // Pestaña activa: 'global' (por defecto) o 'niveles'
  let vistaRanking = 'global';

  function htmlPestanasRanking() {
    const pestanas = [
      { id: 'global',  texto: '🌍 Global' },
      { id: 'niveles', texto: '🎚️ By levels' }
    ];
    let html = '<div style="display:flex; gap:8px; margin-bottom:18px;">';
    pestanas.forEach(p => {
      const activa = p.id === vistaRanking;
      html += '<button onclick="cambiarVistaRanking(\'' + p.id + '\')" style="flex:1; padding:10px; border-radius:12px; font-size:14px; font-weight:bold; cursor:pointer; ' +
              'border:2px solid ' + (activa ? '#58CC02' : '#E5E5E5') + '; ' +
              'background:' + (activa ? '#E8F5E9' : 'white') + '; color:#1B1035;">' + p.texto + '</button>';
    });
    return html + '</div>';
  }

  function htmlRanking() {
    const sub = document.getElementById('subtituloRanking');
    if (sub) {
      sub.textContent = vistaRanking === 'global'
        ? 'Total points across all 3 levels.'
        : 'Best score by difficulty.';
    }
    return htmlPestanasRanking() +
           (vistaRanking === 'global' ? htmlRankingGlobal() : htmlRankingPorNiveles());
  }

  function cambiarVistaRanking(vista) {
    vistaRanking = vista === 'niveles' ? 'niveles' : 'global';
    document.getElementById('listaRanking').innerHTML = htmlRanking();
  }

  function verRanking() {
    const pantalla = document.getElementById('pantallaRanking');
    if (!pantalla) return;
    vistaRanking = 'global';
    document.getElementById('listaRanking').innerHTML = htmlRanking();
    pantalla.classList.remove('oculto');
    pantalla.style.display = 'flex';
    pantalla.onclick = function (evento) {
      if (evento.target === pantalla) cerrarRanking();
    };
  }

  function cerrarRanking() {
    const pantalla = document.getElementById('pantallaRanking');
    if (!pantalla) return;
    pantalla.classList.add('oculto');
    pantalla.style.display = 'none';
  }
