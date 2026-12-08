# Identidad de La Orquídea

Recursos de SCRUM-78 para el ícono y la pantalla de arranque de la aplicación.

Los maestros son cuatro SVG exportados de Affinity, uno por artboard, todos sobre un lienzo de 1024 × 1024 con el símbolo en la misma posición:

- `la-orquidea.svg`: versión a color. Verde principal `#28341C`, verde secundario `#29351D` y flor en rosas sólidos `#F3BAC9` y `#F0A7C3` (sin opacidad, para que se vea igual sobre fondos claros y oscuros).
- `la-orquidea-mono-blanco.svg`: negativo en blanco, para fondos oscuros.
- `la-orquidea-mono-oscuro.svg`: monocromo en negro, para fondos claros.
- `la-orquidea-negativo.svg`: figura blanca y flor rosa sobre `#28341C`; el fondo está en la capa `fondo-verde`, que se oculta para exportar sobre transparente.

Todos los PNG de abajo salen de estos SVG: el color da el ícono, el splash claro, las capas claras y el logo claro del inicio de sesión; el monocromo blanco, el splash oscuro y las capas oscura y tintada de iOS; el monocromo oscuro, la capa monocroma de Android; y el negativo sin fondo, `../images/brand-logo-dark.png`.
- `../images/android-icon-foreground.png` y `../images/android-icon-monochrome.png` son las capas adaptativas de 1024 × 1024, centradas dentro de la zona segura de 66 dp en un lienzo de 108 dp. El fondo de Android se configura en blanco `#FFFFFF`.
- `../expo.icon/` contiene las capas de iOS para las apariencias clara, oscura y tintada de Icon Composer. La apariencia oscura usa el símbolo blanco sobre `#28341C`.
- `../images/icon.png` es el ícono general de 1024 × 1024. `../images/favicon.png` es el favicon de 48 × 48. Las dos variantes del splash en `../images/` son PNG transparentes de 1024 × 1024.
- `../images/brand-logo.png` y `../images/brand-logo-dark.png` (`@2x`, `@3x`) son el logo del inicio de sesión: recortados al borde del símbolo, de 120, 240 y 360 px de ancho.

Los tres PNG de `tiendas/` se prepararon en sRGB.

- `app-store-1024.png` para App Store Connect. PNG RGB de 1024 × 1024.
- `google-play-512.png` como ícono de Google Play. PNG RGBA de 512 × 512.
- `google-play-destacado.png` como gráfico destacado de Google Play. PNG RGB de 1024 × 500, con la ilustración del humedal de SCRUM-83. Todavía muestra el logo anterior: se rehace desde su diseño original.
