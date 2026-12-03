# Identidad de La Orquídea

Recursos de SCRUM-78 para el ícono y la pantalla de arranque de la aplicación.

- `la-orquidea.svg` contiene los trazados editables del símbolo corregido sobre un lienzo de 1024 × 1024. El verde principal es `#28341C`, el verde secundario es `#29351D` y los rosa del maestro son `#E56999` y `#EB89A3`, con la opacidad definida por el arte original.
- `../images/android-icon-foreground.png` y `../images/android-icon-monochrome.png` son las capas adaptativas de 1024 × 1024, centradas dentro de la zona segura de 66 dp en un lienzo de 108 dp. El fondo de Android se configura en blanco `#FFFFFF`.
- `../expo.icon/` contiene las capas de iOS para las apariencias clara, oscura y tintada de Icon Composer. La apariencia oscura usa el símbolo blanco sobre `#28341C`.
- `../images/icon.png` es el ícono general de 1024 × 1024. `../images/favicon.png` es el favicon de 48 × 48. Las dos variantes del splash en `../images/` son PNG transparentes de 1024 × 1024.

Los tres PNG de `tiendas/` se prepararon en sRGB.

- `app-store-1024.png` para App Store Connect. PNG RGB de 1024 × 1024.
- `google-play-512.png` como ícono de Google Play. PNG RGBA de 512 × 512.
- `google-play-destacado.png` como gráfico destacado de Google Play. PNG RGB de 1024 × 500, con la ilustración del humedal de SCRUM-83.
