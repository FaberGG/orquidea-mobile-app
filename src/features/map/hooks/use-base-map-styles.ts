import { type StyleSpecification } from '@maplibre/maplibre-react-native';
import { useEffect, useMemo, useState } from 'react';

import { MAP_STYLE_URL, ONLINE_TILES_URL } from '../constants';
import { type OfflineTilesState, useOfflineTiles } from './use-offline-tiles';
import { createMapStyle } from '../utils/map-style';
import { getMapStyleAssetsUri } from '../utils/map-style-assets';
import { createOfflineMapStyle } from '../utils/offline-map-style';

export type BaseMapStyles = {
  /** Estilo con conexión: el propio sobre OpenFreeMap, o el de OpenFreeMap mientras se preparan los íconos. */
  onlineStyle: string | StyleSpecification;
  /** Estilo sin conexión sobre el PMTiles, o `null` si el PMTiles aún no está listo (o falló). */
  offlineStyle: StyleSpecification | null;
  /** Estado del PMTiles (para mostrar el error del selector sin conexión). */
  offlineStatus: OfflineTilesState['status'];
};

/**
 * SCRUM-84: estilos del mapa base con y sin conexión, con el estilo propio de SCRUM-82 (etiquetas e íconos)
 * en los dos modos.
 *
 * Si los glyphs y sprites no se pudieron preparar, nada se rompe: con conexión se usa el estilo de OpenFreeMap
 * (`MAP_STYLE_URL`) y sin conexión el estilo provisional sin etiquetas (`createOfflineMapStyle`).
 *
 * @param offlineEnabled si se prepara el PMTiles (el selector solo lo necesita sin conexión).
 */
export function useBaseMapStyles(offlineEnabled = true): BaseMapStyles {
  const offlineTiles = useOfflineTiles(offlineEnabled);
  const [assetsUri, setAssetsUri] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getMapStyleAssetsUri()
      .then((uri) => {
        if (active) setAssetsUri(uri);
      })
      .catch((error: unknown) => {
        if (__DEV__) console.warn('[mapa] no se pudo preparar el estilo propio del mapa', error);
      });
    return () => {
      active = false;
    };
  }, []);

  const offlineTilesUrl = offlineTiles.status === 'ready' ? offlineTiles.url : null;

  const onlineStyle = useMemo(
    () => (assetsUri ? createMapStyle(ONLINE_TILES_URL, assetsUri) : MAP_STYLE_URL),
    [assetsUri],
  );
  const offlineStyle = useMemo(() => {
    if (!offlineTilesUrl) return null;
    return assetsUri
      ? createMapStyle(offlineTilesUrl, assetsUri)
      : createOfflineMapStyle(offlineTilesUrl);
  }, [offlineTilesUrl, assetsUri]);

  return { onlineStyle, offlineStyle, offlineStatus: offlineTiles.status };
}
