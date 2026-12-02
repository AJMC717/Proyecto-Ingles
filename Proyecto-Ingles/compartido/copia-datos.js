/* ============================================================
   copia-datos.js
   1) Al abrir el juego: carga DATOS_GUARDADOS (datos-guardados.js)
      y lo mezcla con el localStorage, sin borrar ni duplicar.
   2) Botón "Guardar copia": descarga un nuevo datos-guardados.js
      con todos los usuarios e historiales de este navegador.
   ============================================================ */

  // Lee un JSON del localStorage; si falta o está dañado, devuelve el valor por defecto.
  function leerJsonCopia(clave, porDefecto) {
    try {
      const valor = JSON.parse(localStorage.getItem(clave));
      return valor === null || valor === undefined ? porDefecto : valor;
    } catch (e) {
      return porDefecto;
    }
  }

  // Identifica una partida: usa su id; si no tiene (registros antiguos), fecha + modo + puntaje.
  function claveDePartida(h) {
    if (h && h.id) return 'id:' + h.id;
    return 'f:' + (h && h.fecha) + '|' + (h && h.modo) + '|' + (h && h.puntaje);
  }

  // === 1) CARGAR AL ENTRAR (automático) ===
  function cargarDatosGuardados() {
    if (typeof DATOS_GUARDADOS === 'undefined' || !DATOS_GUARDADOS) return;

    try {
      // Limpieza: quita las partidas de ejemplo viejas (ya no existen; los datos reales están en datos-guardados.js)
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf('hist_') === 0) {
          const l = leerJsonCopia(k, []);
          if (Array.isArray(l)) {
            const limpia = l.filter(h => !(h && String(h.id || '').indexOf('ejemplo_') === 0));
            if (limpia.length !== l.length) localStorage.setItem(k, JSON.stringify(limpia));
          }
        }
      }

      // Usuarios: lo que ya hay en el navegador (o los por defecto) + los del archivo.
      // Si un usuario ya existe en el navegador, se respeta su versión.
      let usuarios = leerJsonCopia('usuarios', null);
      if (!Array.isArray(usuarios)) usuarios = USUARIOS_POR_DEFECTO.slice();

      let cambioUsuarios = false;
      (DATOS_GUARDADOS.usuarios || []).forEach(nuevo => {
        if (nuevo && nuevo.user && !usuarios.some(u => u.user === nuevo.user)) {
          usuarios.push(nuevo);
          cambioUsuarios = true;
        }
      });
      if (cambioUsuarios || localStorage.getItem('usuarios') === null) {
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
      }

      // Historiales: se agregan las partidas que falten.
      const historiales = DATOS_GUARDADOS.historiales || {};
      Object.keys(historiales).forEach(usuario => {
        const clave = 'hist_' + usuario;
        const actual = leerJsonCopia(clave, []);
        const lista = Array.isArray(actual) ? actual : [];
        const existentes = new Set(lista.map(claveDePartida));

        let agregado = false;
        (historiales[usuario] || []).forEach(h => {
          if (!existentes.has(claveDePartida(h))) {
            lista.push(h);
            existentes.add(claveDePartida(h));
            agregado = true;
          }
        });
        if (agregado) localStorage.setItem(clave, JSON.stringify(lista));
      });
    } catch (e) {
      /* almacenamiento lleno o bloqueado: el juego sigue funcionando */
    }
  }

  // === 2) GUARDAR COPIA (botón del menú de Perfil) ===
  function guardarCopia() {
    const usuarios = leerJsonCopia('usuarios', null);
    const datos = {
      usuarios: Array.isArray(usuarios) ? usuarios : USUARIOS_POR_DEFECTO.slice(),
      historiales: {}
    };

    // Todas las claves hist_<usuario>
    for (let i = 0; i < localStorage.length; i++) {
      const clave = localStorage.key(i);
      if (clave && clave.indexOf('hist_') === 0) {
        const lista = leerJsonCopia(clave, []);
        if (Array.isArray(lista) && lista.length > 0) {
          datos.historiales[clave.slice(5)] = lista;
        }
      }
    }

    const texto =
      '/* Copia generada el ' + new Date().toLocaleString() + '.\n' +
      '   Reemplaza el archivo compartido/datos-guardados.js con este. */\n\n' +
      'const DATOS_GUARDADOS = ' + JSON.stringify(datos, null, 2) + ';\n';

    const blob = new Blob([texto], { type: 'text/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = 'datos-guardados.js';
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    mostrarAlerta(
      'Copia guardada',
      '✅ Se descargó <b>datos-guardados.js</b>.<br><br>' +
      'Reemplaza el de la carpeta <b>compartido</b>.'
    );
  }

  // Se ejecuta al abrir el juego (antes de ranking.js)
  cargarDatosGuardados();
