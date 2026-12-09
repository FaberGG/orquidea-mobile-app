import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import { type ReactNode } from 'react';

import { getSpecies } from '../api';
import { speciesKeys } from '../constants';
import { type Species } from '../types';
import { useQrResolution } from './use-qr-resolution';

jest.mock('../api', () => ({ getSpecies: jest.fn() }));

const SPECIES: Species = {
  taxonID: '8a48268f-50f0-44f2-a86d-882b4e3ea101',
  category: 'bird',
  scientificNameID: null,
  scientificName: 'Thraupis episcopus',
  vernacularName: 'Azulejo',
  kingdom: 'ANIMALIA',
  phylum: 'Chordata',
  class: 'Aves',
  order: 'Passeriformes',
  family: 'Thraupidae',
  genus: 'Thraupis',
  specificEpithet: 'episcopus',
  infraspecificEpithet: null,
  diet: 'Frutos',
  wetlandRole: 'Dispersor',
  conservationStatus: 'LC',
  photoUrl: null,
  thumbnailUrl: null,
  photos: [],
};

describe('useQrResolution', () => {
  let queryClient: QueryClient;

  function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  });

  afterEach(() => queryClient.clear());

  it('hace una verificación fresca por intento y solo entonces actualiza el detalle compartido', async () => {
    jest.mocked(getSpecies).mockResolvedValue(SPECIES);
    const { result } = await renderHook(() => useQrResolution(), { wrapper: Wrapper });

    await result.current.resolve(SPECIES.taxonID);

    expect(getSpecies).toHaveBeenCalledWith(
      SPECIES.taxonID,
      expect.objectContaining({ timeoutMs: 10_000, signal: expect.anything() }),
    );
    expect(queryClient.getQueryData(speciesKeys.detail(SPECIES.taxonID))).toEqual(SPECIES);

    await result.current.resolve(SPECIES.taxonID);
    expect(getSpecies).toHaveBeenCalledTimes(2);
  });

  it('no publica en la caché normal una respuesta cuyo UUID no coincide', async () => {
    jest.mocked(getSpecies).mockResolvedValue({ ...SPECIES, taxonID: 'otra-ficha' });
    const { result } = await renderHook(() => useQrResolution(), { wrapper: Wrapper });

    await expect(result.current.resolve(SPECIES.taxonID)).rejects.toThrow(
      'La ficha recibida no coincide con el código QR.',
    );
    expect(queryClient.getQueryData(speciesKeys.detail(SPECIES.taxonID))).toBeUndefined();
  });

  it('cancela solo la consulta QR activa al salir', async () => {
    let requestSignal: AbortSignal | undefined;
    jest.mocked(getSpecies).mockImplementation(
      (_id, options) =>
        new Promise((_resolve, reject) => {
          requestSignal = options?.signal;
          options?.signal?.addEventListener('abort', () => reject(new Error('cancelled')));
        }),
    );
    const { result } = await renderHook(() => useQrResolution(), { wrapper: Wrapper });
    let pending!: Promise<unknown>;

    pending = result.current.resolve(SPECIES.taxonID);
    await waitFor(() => expect(requestSignal).toBeDefined());

    await result.current.cancel();
    await expect(pending).rejects.toThrow();
    await waitFor(() => expect(requestSignal?.aborted).toBe(true));
    expect(queryClient.getQueryData(speciesKeys.detail(SPECIES.taxonID))).toBeUndefined();
  });

  it('HU-21: indica si la ficha del QR está guardada para abrirla sin conexión', async () => {
    const { result } = await renderHook(() => useQrResolution(), { wrapper: Wrapper });
    expect(result.current.hasSavedSpecies(SPECIES.taxonID)).toBe(false);

    queryClient.setQueryData(speciesKeys.detail(SPECIES.taxonID), SPECIES);
    expect(result.current.hasSavedSpecies(SPECIES.taxonID)).toBe(true);
    expect(getSpecies).not.toHaveBeenCalled();
  });
});
