# Estilo propio del mapa (SCRUM-82)

Estilo MapLibre de Juan Sebastián (SCRUM-82), integrado en la app en SCRUM-84. Un solo estilo para OpenFreeMap
(con conexión) y para el PMTiles de Popayán (sin conexión). Esquema OpenMapTiles, fuente vectorial
`openmaptiles`, letra Nunito (OFL, ver `LICENCIA-Nunito-OFL.txt`) y 10 íconos de POI.

| Archivo | Para qué |
|---|---|
| `style.json` | El estilo. La app reemplaza `__TILES_URL__` y `__ASSETS_URL__` (`createMapStyle`) |
| `glyphs/Nunito-Regular/`, `glyphs/Nunito-Bold/` | Glyphs PBF, rangos `0-255` (español) y `8192-8447` (puntuación) |
| `sprite.json`, `sprite.png`, `sprite-2x.json`, `sprite-2x.png` | Íconos: hospital, pharmacy, school, park, parking, restaurant, lodging, fuel, police, playground |

Cambios frente a la entrega original: las fuentes se renombraron de `Nunito Regular` / `Nunito Bold` a
`Nunito-Regular` / `Nunito-Bold` (carpetas y `text-font`), porque los espacios en rutas `file://` pueden fallar
en el dispositivo. Y `sprite@2x.*` se renombró a `sprite-2x.*`, porque Metro trata `@2x` como variante de
densidad de `sprite.png` y no deja pedirlo directo; al copiarlo al dispositivo vuelve a llamarse `sprite@2x.*`.

Para cambiar el estilo: editar estos archivos y subir `metadata["orquidea:version"]` en `style.json`, para que la
app vuelva a copiarlos en los dispositivos. Si se agregan archivos de glyphs o sprites, listarlos en
`src/features/map/utils/map-style-assets.ts` (Metro no permite `require` con comodines).

Datos del mapa: © OpenStreetMap contributors (ODbL) · © OpenMapTiles.
