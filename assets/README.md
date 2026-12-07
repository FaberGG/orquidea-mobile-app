# assets/ — Recursos estáticos

**Responsabilidad:** archivos estáticos empaquetados con la app (imágenes, íconos, fuentes). Se importan con el alias
`@/assets/...`.

| Carpeta | Contenido |
|---|---|
| `brand/` | Maestro vectorial, paleta y recursos para App Store y Google Play |
| `images/` | Ícono de la app, splash, íconos adaptativos de Android, imágenes de la UI. `brand-logo.png` / `brand-logo-dark.png` (`@2x`, `@3x`): símbolo recortado para el inicio de sesión; la variante oscura usa neutro-50 y la flor opaca para no apagarse sobre el fondo oscuro |
| `images/tabIcons/` | Íconos de las pestañas (`@2x`, `@3x`) |
| `expo.icon/` | Ícono de iOS (formato Icon Composer) |
| `fonts/` | Previsto: tipografías propias si el diseño las define (cargar con `expo-font`) |
| `maps/` | SCRUM-84: `humedal-ilustracion.png`, ilustración del humedal (SCRUM-83, 480 × 480 px, transparente; esquinas en `WETLAND_ILLUSTRATION`). SCRUM-85: `popayan-z14.pmtiles`, mapa base offline de Popayán (~1,3 MB). No se edita a mano: se regenera con `npm run maps:build` (`scripts/maps/README.md`) y se reemplaza el archivo |

## Reglas

- Nombres en `kebab-case`; proveer variantes `@2x` y `@3x` para imágenes rasterizadas de la UI.
- Optimizar las imágenes antes de subirlas (PNG/JPG comprimidos, SVG cuando sea posible).
- Las fotos de especies **no** van aquí: vienen de la API.
- Los íconos y la splash de la plantilla de Expo se reemplazan por la identidad del humedal (configurados en `app.json`).
