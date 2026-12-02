import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react-native';
import { type ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { registerOfflineQueries } from '@/lib/offline';
import { RoleProvider } from '@/permissions';

import { getTrailMap } from '../api/map.api';
import { MAP_LABELS, mapKeys } from '../constants';
import { type TrailMap } from '../types';
import { MapScreen } from './map-screen';

jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
  useFocusEffect: jest.fn(),
}));
jest.mock('expo-location', () => ({}));
jest.mock('../api/map.api', () => ({ getTrailMap: jest.fn() }));
jest.mock('../hooks/use-map-source', () => ({
  useMapSource: () => ({
    mode: 'offline',
    mapStyle: 'offline-style',
    onStyleLoaded: jest.fn(),
    onLoadFailed: jest.fn(),
  }),
}));

const SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const TRAIL_MAP: TrailMap = {
  version: 'v1',
  bounds: null,
  segments: [],
  stations: [
    {
      id: 'e-1',
      name: 'Mirador',
      description: null,
      photoUrl: null,
      coordinates: { latitude: 2.4598, longitude: -76.6115 },
      species: [],
    },
  ],
};

let queryClient: QueryClient;

function Providers({ children }: { children: ReactNode }) {
  return (
    <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
      <QueryClientProvider client={queryClient}>
        <RoleProvider role="visitor">{children}</RoleProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

describe('MapScreen sin conexión (HU-21 / SCRUM-84)', () => {
  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    registerOfflineQueries(queryClient, mapKeys.all);
    onlineManager.setOnline(false);
    jest.mocked(getTrailMap).mockReset();
  });

  afterEach(() => {
    onlineManager.setOnline(true);
    queryClient.clear();
  });

  it('sin recorrido guardado avisa que no está disponible sin conexión en vez de cargar sin fin', async () => {
    await render(<MapScreen />, { wrapper: Providers });

    expect(await screen.findByText(MAP_LABELS.offlineUnavailable)).toBeTruthy();
    expect(screen.queryByLabelText(MAP_LABELS.loading)).toBeNull();
    expect(getTrailMap).not.toHaveBeenCalled();
  });

  it('con el recorrido guardado muestra el mapa sin pedirlo a la API', async () => {
    queryClient.setQueryData(mapKeys.detail(), TRAIL_MAP);

    await render(<MapScreen />, { wrapper: Providers });

    expect(await screen.findByTestId('Map')).toBeTruthy();
    expect(screen.queryByText(MAP_LABELS.offlineUnavailable)).toBeNull();
    expect(getTrailMap).not.toHaveBeenCalled();
  });
});
