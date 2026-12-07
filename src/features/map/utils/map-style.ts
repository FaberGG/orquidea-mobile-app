import { type StyleSpecification } from '@maplibre/maplibre-react-native';

import MAP_STYLE from '@/assets/maps/estilo/style.json';

/**
 * SCRUM-82 / SCRUM-84: estilo propio del mapa (colores del proyecto, letra Nunito e íconos), el mismo con y
 * sin conexión. Solo cambia la URL de la fuente vectorial `openmaptiles`:
 *
 * - Con conexión: `ONLINE_TILES_URL` (OpenFreeMap).
 * - Sin conexión: `pmtiles://file:///…/popayan-z14-<hash>.pmtiles` (SCRUM-85).
 *
 * Así las etiquetas son iguales en los dos modos y no hay salto visual al cambiar de fuente. El estilo no trae
 * `center` ni `zoom`, para que el cambio no mueva la cámara.
 *
 * `assetsUri` es la carpeta con los glyphs y sprites copiados en el dispositivo (`getMapStyleAssetsUri`).
 */
export function createMapStyle(tilesUrl: string, assetsUri: string): StyleSpecification {
  const style = JSON.parse(JSON.stringify(MAP_STYLE)) as StyleSpecification & {
    sources: { openmaptiles: { url: string } };
  };
  style.sources.openmaptiles.url = tilesUrl;
  style.glyphs = `${assetsUri}/glyphs/{fontstack}/{range}.pbf`;
  style.sprite = `${assetsUri}/sprite`;
  return style;
}
