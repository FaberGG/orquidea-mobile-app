import { QueryClient } from '@tanstack/react-query';

import { getTrailMap } from '../api/map.api';
import { mapKeys } from '../constants';
import { type TrailMap } from '../types';
import { prefetchTrailMapForOffline, trailMapOfflineSource } from './trail-map-offline';

jest.mock('../api/map.api', () => ({ getTrailMap: jest.fn() }));

const TRAIL_MAP: TrailMap = {
  version: 'v1',
  bounds: null,
  segments: [],
  stations: [
    {
      id: 'e-1',
      name: 'Mirador',
      description: null,
      photoUrl: 'https://r2.example/estaciones/e-1.jpg',
      coordinates: { latitude: 2.4598, longitude: -76.6115 },
      species: [],
    },
    {
      id: 'e-2',
      name: 'Puente',
      description: null,
      photoUrl: null,
      coordinates: { latitude: 2.46, longitude: -76.612 },
      species: [],
    },
  ],
};

describe('prefetchTrailMapForOffline (HU-21 / SCRUM-84)', () => {
  it('guarda el recorrido bajo la clave que lee la pestaña Mapas y devuelve las fotos de las estaciones', async () => {
    jest.mocked(getTrailMap).mockResolvedValue(TRAIL_MAP);
    const queryClient = new QueryClient();

    const urls = await prefetchTrailMapForOffline(queryClient);

    expect(urls).toEqual(['https://r2.example/estaciones/e-1.jpg']);
    expect(queryClient.getQueryData(mapKeys.detail())).toEqual(TRAIL_MAP);
    queryClient.clear();
  });

  it('registra todas las claves del mapa como contenido sin conexión', () => {
    expect(trailMapOfflineSource.queryKey).toEqual(mapKeys.all);
  });
});
