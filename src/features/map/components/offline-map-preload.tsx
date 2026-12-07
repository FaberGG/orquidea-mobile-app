import { useEffect } from 'react';

import { getMapStyleAssetsUri } from '../utils/map-style-assets';
import { getOfflineTilesUri } from '../utils/offline-tiles';

/**
 * SCRUM-85: prepara el mapa base offline (PMTiles de Popayán) apenas abre la app, sin esperar a que se abra
 * el mapa o el selector de ubicación.
 *
 * En un build release el archivo viene dentro de la app y esto solo adelanta la copia a documentos. En un build
 * de desarrollo el archivo lo sirve Metro: si la primera vez que se pedía era ya sin conexión (por ejemplo,
 * conectado a Metro por wifi y con el wifi apagado), no se podía traer y el mapa quedaba en blanco. Al abrir la
 * app sí hay conexión con Metro (de ahí sale el código), así que la copia queda lista para después.
 *
 * Si falla no muestra nada: `useOfflineTiles()` vuelve a intentarlo cuando se necesite el mapa.
 */
export function OfflineMapPreload() {
  useEffect(() => {
    getOfflineTilesUri().catch((error: unknown) => {
      if (__DEV__)
        console.warn('[mapa offline] no se pudo preparar el PMTiles al abrir la app', error);
    });
    // SCRUM-84: también los glyphs y sprites del estilo propio, por la misma razón.
    getMapStyleAssetsUri().catch((error: unknown) => {
      if (__DEV__)
        console.warn('[mapa] no se pudo preparar el estilo propio al abrir la app', error);
    });
  }, []);

  return null;
}
