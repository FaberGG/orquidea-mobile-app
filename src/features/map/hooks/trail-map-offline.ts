import { type QueryClient } from '@tanstack/react-query';

import { type OfflineSource } from '@/lib/offline';

import { getTrailMap } from '../api/map.api';
import { mapKeys } from '../constants';

/**
 * HU-21 / SCRUM-84: descarga el recorrido del mapa (`/api/mapa`: tramos y estaciones) para que la pestaña Mapas
 * funcione sin conexión con el mapa base offline. Lo guarda bajo `mapKeys.detail()`, la misma clave que lee
 * `useTrailMap`, así que queda en el dispositivo aunque se cierre la app.
 *
 * Devuelve las URLs de las fotos de las estaciones del recorrido (las de sus fichas las descarga
 * `speciesOfflineSource`).
 */
export async function prefetchTrailMapForOffline(queryClient: QueryClient): Promise<string[]> {
  const map = await queryClient.fetchQuery({
    queryKey: mapKeys.detail(),
    queryFn: ({ signal }) => getTrailMap(signal),
    staleTime: 0,
  });
  return map.stations.flatMap((station) => (station.photoUrl ? [station.photoUrl] : []));
}

/** Fuente offline del recorrido del mapa (la registra `features/offline`). */
export const trailMapOfflineSource: OfflineSource = {
  name: 'trail-map',
  queryKey: mapKeys.all,
  prefetch: prefetchTrailMapForOffline,
};
