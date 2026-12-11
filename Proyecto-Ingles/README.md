# 🦉 OwlSpeak · Aprende Verbos

Aplicación web para que hispanohablantes practiquen inglés con imágenes, escritura, audio, pronunciación, oraciones, frases y canciones. Se ejecuta directamente en el navegador, sin instalación, sin servidor y sin base de datos.

> Proyecto académico — Universidad Mayor de San Simón (UMSS), Facultad de Ciencias y Tecnología, Ingeniería de Sistemas.
> Materia: Métodos, Técnicas y Taller de Programación. Desarrollado por **DEBAX**.

---

## 📋 Contenido

1. [Características](#-características)
2. [Tecnologías](#-tecnologías)
3. [Requisitos](#-requisitos)
4. [Instalación y ejecución](#-instalación-y-ejecución)
5. [Primeros pasos](#-primeros-pasos)
6. [Módulos](#-módulos)
7. [Estructura del proyecto](#-estructura-del-proyecto)
8. [Cómo se guardan los datos](#-cómo-se-guardan-los-datos)
9. [Personalizar el contenido](#-personalizar-el-contenido)
10. [Solución de problemas](#-solución-de-problemas)
11. [Limitaciones conocidas](#-limitaciones-conocidas)
12. [Equipo](#-equipo)

---

## ✨ Características

- **6 módulos de práctica**: vocabulario con dibujos, preguntas sobre escenas, armado de oraciones, frases cotidianas, canciones y ranking.
- **3 niveles de dificultad** (Easy, Medium, Hard) con puntaje de 10, 20 y 30 puntos por acierto.
- **Voz**: la aplicación pronuncia las palabras y escucha al usuario con el micrófono.
- **Cuentas de usuario** con registro, recuperación de contraseña por palabra secreta e historial de partidas.
- **Pausar y continuar** una partida más tarde.
- **Ranking** global y por niveles.
- **Respaldo de datos** con la opción *Guardar copia*.

## 🛠️ Tecnologías

| Tecnología | Uso |
|---|---|
| HTML5 | Pantallas y ventanas modales (`index.html`) |
| CSS3 | Estilos, animaciones y diseño adaptable |
| JavaScript (ES6+), sin frameworks | Lógica del juego y datos |
| Web Storage (`localStorage`) | Cuentas, sesión, historial y partidas pausadas |
| Web Speech API | Síntesis de voz (`SpeechSynthesis`) y reconocimiento de voz (`SpeechRecognition`) |
| Web Audio API / HTML5 Audio | Sonidos de acierto y fallo, y pistas MP3 de las canciones |

## ✅ Requisitos

- **Navegador recomendado: Google Chrome** (versión reciente).
- **Micrófono** y **altavoces o audífonos** para las actividades de voz.
- **Conexión a internet** para el reconocimiento de voz: el navegador envía el audio a un servicio en línea.
- Para ejecutar con servidor local (opcional): **Python 3** o **Node.js**.

> ⚠️ El reconocimiento de voz no está disponible en todos los navegadores. En Firefox no funciona y en Microsoft Edge se han reportado fallos con el idioma inglés. El resto de la aplicación funciona en cualquier navegador moderno.

## 🚀 Instalación y ejecución

### 1. Obtener el proyecto

```bash
git clone <URL-DEL-REPOSITORIO>
cd <CARPETA-DEL-REPOSITORIO>
```

También puede descargar el repositorio como ZIP desde la página del repositorio (botón **Code → Download ZIP**) y descomprimirlo.

> Asegúrese de entrar a la carpeta que contiene el archivo `index.html`. Las carpetas `compartido`, `flashcards`, `frases`, `musica`, `oraciones` y `preguntas` deben quedar junto a ese archivo, sin moverlas ni renombrarlas.

### 2. Ejecutar la aplicación

**Opción A: abrir el archivo (la más simple)**

Haga doble clic en `index.html` o arrástrelo a Google Chrome.

**Opción B: servidor local (recomendada si usa el micrófono)**

Con el micrófono, el navegador suele funcionar mejor desde `localhost` que desde un archivo abierto directamente.

Con Python 3:

```bash
python -m http.server 8000
```

Con Node.js:

```bash
npx serve .
```

Con Visual Studio Code: instale la extensión **Live Server**, haga clic derecho sobre `index.html` y elija **Open with Live Server**.

Después abra en el navegador: **http://localhost:8000** (o la dirección que indique la herramienta).

### 3. Permitir el micrófono

La primera vez que use una actividad de voz, el navegador pedirá permiso. Elija **Permitir**.

## 👤 Primeros pasos

1. En la pantalla de acceso, escriba su **usuario** y **contraseña**, y presione **Entrar**.
2. Si no tiene cuenta, presione **Crear cuenta**, escriba un usuario y una contraseña y elija una **palabra secreta** (sirve para recuperar la contraseña).
3. En la pantalla principal elija un módulo.
4. Elija la categoría y el nivel, y comience a practicar.

El proyecto incluye cuentas del equipo ya registradas, definidas en `compartido/usuarios.js`. También puede crear una cuenta propia en cualquier momento.

El menú **Perfil** (esquina superior derecha) permite ver el historial, ver el ranking, guardar una copia de los datos y cerrar sesión.

## 🎮 Módulos

| Módulo | Qué se practica | Cómo se responde |
|---|---|---|
| **Write, Listen and Speak** | Vocabulario con dibujos (verbos, animales, comida, cosas) | Escribir, elegir, escuchar y hablar; incluye un modo completo de 3 pasos |
| **Questions & Answers** | Comprensión de escenas | Opción múltiple (Easy), escritura (Medium) y traducción (Hard) |
| **Build sentences** | Orden de palabras en oraciones | Tocar las palabras en orden y decir la oración |
| **Frequent phrases** | Frases cotidianas | Armar, escribir, escuchar y decir la frase |
| **Listen, Sing and Speak** | Pronunciación con canciones | Escuchar la guía y repetir cada línea con el micrófono |
| **Ranking** | Comparar puntajes | Vista global y vista por niveles |

**Reglas principales**

- Los puntos y la racha solo se suman si se acierta **a la primera**.
- Cada fallo muestra el intento (n/3); al tercer error suena la ayuda con la palabra pronunciada despacio.
- En las canciones, cada una se desbloquea al terminar la anterior y se califica de 1 a 3 estrellas.

## 📁 Estructura del proyecto

```text
.
├── index.html            # Todas las pantallas de la aplicación
├── compartido/           # Motor del juego, sesión, voz, ranking y respaldo
│   ├── nucleo.js         #   Motor de juego compartido
│   ├── usuarios.js       #   Login, registro, historial y modales
│   ├── audio.js          #   Voz, micrófono y sonidos
│   ├── ranking.js        #   Ranking global y por niveles
│   ├── copia-datos.js    #   Importar y exportar datos
│   ├── datos.js          #   Datos de los 16 verbos y utilidades
│   ├── datos-guardados.js#   Copia inicial de usuarios e historiales
│   ├── base.css          #   Estilos comunes
│   └── login.css         #   Estilos de la pantalla de acceso
├── flashcards/           # Write, Listen and Speak (+ imagenes_verbos/)
├── preguntas/            # Questions & Answers
├── oraciones/            # Build sentences
├── frases/               # Frequent phrases
└── musica/               # Listen, Sing and Speak (+ audio/ con las pistas MP3)
```

Los scripts se cargan en un orden definido en `index.html` (datos, usuarios, ranking, audio, núcleo y módulos). Si agrega archivos nuevos, respete ese orden.

## 💾 Cómo se guardan los datos

Todo se guarda en el **navegador** mediante `localStorage`; no hay servidor ni base de datos.

| Clave | Contenido |
|---|---|
| `usuarios` | Cuentas registradas |
| `userActual` | Usuario con sesión activa |
| `hist_<usuario>` | Historial de partidas (alimenta el ranking) |
| `estado_*` | Partidas pausadas |
| `mejorRacha_<modo>` | Mejor racha por modo |

Por eso, las cuentas y el historial **no aparecen** si abre la aplicación en otro navegador u otro equipo. Para llevarlos:

1. Inicie sesión y abra **Perfil → Guardar copia**. Se descargará un archivo `datos-guardados.js`.
2. Reemplace con él el archivo `compartido/datos-guardados.js` del proyecto.
3. Al abrir la aplicación, esos datos se combinan con los locales sin duplicar partidas.

Al **cerrar sesión** se eliminan las partidas pausadas del usuario; el historial se conserva.

## 🧩 Personalizar el contenido

| Para cambiar… | Edite… |
|---|---|
| Verbos y sus imágenes | `compartido/datos.js` y `flashcards/imagenes_verbos/` |
| Animales, comida y cosas | `flashcards/vocabulario.js` |
| Oraciones | `oraciones/oraciones-datos.js` |
| Frases | `frases/frases-datos.js` |
| Canciones y sus pistas | `musica/musica.js` y la carpeta `musica/audio/` |
| Puntos por nivel | `PUNTOS_POR_NIVEL` en `compartido/nucleo.js` |

## 🩺 Solución de problemas

| Problema | Solución |
|---|---|
| No suena el audio | Revise el volumen y que la pestaña no esté silenciada. Pruebe los botones **Listen**, **Slower** o **Play guide**. |
| El micrófono no responde | Permita el micrófono en el navegador, use Google Chrome, tenga conexión a internet y ejecute desde `localhost`. |
| Aparece "Speech not supported" | El navegador no soporta el reconocimiento de voz. Use Google Chrome. |
| No aparecen las imágenes | Verifique que las carpetas del proyecto estén junto a `index.html` y no se hayan movido ni renombrado. |
| No aparece mi historial | Los datos son por navegador. Use el mismo navegador o cargue una copia con **Guardar copia**. |
| Olvidé mi contraseña | Use **¿Olvidaste tu contraseña?** con su usuario y su palabra secreta. |

## ⚠️ Limitaciones conocidas

Este proyecto es un **prototipo educativo**. Las principales limitaciones, analizadas en el informe final, son:

1. La autenticación y la sesión se manejan solo en el navegador, por lo que no son seguras.
2. Las contraseñas se guardan sin cifrar y el registro valida poco los datos.
3. El ranking se calcula en el navegador y puede manipularse.
4. El reconocimiento de voz depende del navegador y de internet, y compara las frases de forma estricta.
5. Los datos se guardan solo en el navegador y no se sincronizan entre dispositivos.

**No use contraseñas reales** en esta aplicación.

## 👥 Equipo

- Dennis Gabriel Adrian Janco
- Belén Pally Muñoz
- Erick Efrain Flores Condori
- Jhojan Espada Marcani
- Adriel Joseph Malaga Cavilmontes

**Docente:** MSc. Valentin Laime Zapata
**Fecha:** Cochabamba, diciembre de 2026
