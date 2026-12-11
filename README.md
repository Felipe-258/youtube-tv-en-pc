# YouTube TV en PC

<img src="icons/icon128.png" width="96" align="right" alt="Ícono">

Extensión para Chromium/Chrome que convierte la PC conectada a la tele en un **receptor de YouTube**, como si fuera un Smart TV o un Chromecast. Abrís `youtube.com/tv` en la PC y, desde la app de YouTube del teléfono, tocás **Transmitir**: elegís videos, pausás, adelantás, manejás la cola y el volumen, todo desde el sillón.

Lo que la diferencia de otras extensiones parecidas es que **podés elegir el nombre con que la PC aparece en el teléfono** (por ejemplo, "YouTube TV en PC") en lugar de un "TV Samsung" genérico.

## ¿Por qué?

`youtube.com/tv` es la interfaz que usan los Smart TV, y es la que acepta que la manejes desde el teléfono. En un navegador común YouTube no la carga y te redirige a la versión de escritorio. Esta extensión hace que el navegador se presente como una tele, **solo en `youtube.com/tv`**. El resto de YouTube y de la web no cambia.

## Instalación

1. Descargá o cloná este repositorio.
2. En Chromium/Chrome entrá a `chrome://extensions`.
3. Activá el **Modo desarrollador** (arriba a la derecha).
4. Tocá **Cargar descomprimida** y elegí la carpeta del repositorio.

Funciona en cualquier navegador basado en Chromium: Chrome, Chromium, Brave, Edge, Vivaldi y otros.

> Si tenés instalada otra extensión que también habilita YouTube TV, desactivala para que no se pisen.

## Uso

1. Tocá el ícono de la extensión, escribí la **Marca** y el **Modelo** (eso es el nombre que vas a ver en el teléfono), elegí la **calidad por defecto** y tocá **Guardar**.
2. Tocá **Abrir YouTube TV**: se abre en pantalla completa, o reutiliza la pestaña si ya estaba abierta.
3. Vinculá el teléfono:
   - **Misma red Wi-Fi:** en la app de YouTube tocá el ícono de transmitir y elegí tu PC.
   - **Con código (más confiable):** en la PC andá a ⚙ → *Vincular con código de TV*. En el teléfono andá a *Configuración → Ver en TV → Ingresar código de TV*.

Si cambiás el nombre, recargá `youtube.com/tv` y volvé a vincular el teléfono para que tome el nombre nuevo.

### Modos

| Modo | Qué hace |
|---|---|
| **Nombre personalizado** | Arma un User-Agent con el formato de las teles con YouTube (Cobalt), usando tu marca y tu modelo. |
| **User-Agent manual** | Pegás el User-Agent que quieras, para hacer pruebas. |

### Calidad de video

- **Calidad por defecto** (1080p si no la cambiás): se aplica una vez al empezar cada video. Si después la cambiás desde el teléfono, la extensión respeta tu elección.
- YouTube TV limita la calidad según el tamaño de pantalla que detecta. Con una tele vieja o una ventana chica, eso podía dejarte en 480p. La extensión le informa a YouTube una pantalla de al menos 1080p (o más, si elegís 1440p o 2160p).
- Además, corrige las consultas de códecs que hace YouTube TV con parámetros propios de las teles y que Chromium no entiende. HDR queda desactivado.

## Problemas comunes

- **El teléfono no encuentra la PC:** en `youtube.com/tv` andá a *Configuración → Dispositivos vinculados → Desvincular todos*. Después cerrá del todo la app de YouTube en el teléfono y volvé a vincular con el código.
- **La pestaña tiene que estar abierta.** Si la cerrás, la PC deja de aparecer en el teléfono.
- **Pantalla negra al arrancar un video:** si usás un bloqueador de anuncios, puede aparecer en el lugar del anuncio. Después el video sigue normal.

## Cómo funciona

| Archivo | Función |
|---|---|
| `manifest.json` | Manifest V3. Solo pide permisos sobre `youtube.com`. |
| `ua.js` | Arma el User-Agent a partir de la configuración. |
| `background.js` | Con `declarativeNetRequest` cambia el encabezado `User-Agent` (y quita los Client Hints `sec-ch-ua*`) solo en las peticiones a `youtube.com/tv`. También abre YouTube TV en pantalla completa. |
| `sync.js` | Copia la configuración (User-Agent y calidad) al `localStorage` de la página. |
| `page_ua.js` | Corre dentro de la página, antes que YouTube. Reemplaza `navigator.userAgent`, informa una pantalla de al menos 1080p, corrige `MediaSource.isTypeSupported` y aplica la calidad por defecto. |
| `popup.html` / `popup.js` | El menú de configuración. |

La extensión no recolecta datos ni hace peticiones propias, y la configuración queda guardada en el navegador.

## Aviso

Es un proyecto personal, sin relación con YouTube ni con Google. YouTube es una marca de Google LLC. Puede dejar de funcionar si YouTube cambia cómo detecta los dispositivos de TV.
