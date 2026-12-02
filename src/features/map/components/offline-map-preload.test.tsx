import { render, waitFor } from '@testing-library/react-native';

import { OfflineMapPreload } from './offline-map-preload';
import { getOfflineTilesUri } from '../utils/offline-tiles';

jest.mock('../utils/offline-tiles', () => ({ getOfflineTilesUri: jest.fn() }));

const mockGetOfflineTilesUri = jest.mocked(getOfflineTilesUri);

describe('OfflineMapPreload (SCRUM-85)', () => {
  beforeEach(() => {
    mockGetOfflineTilesUri.mockReset();
  });

  it('prepara el PMTiles al montarse, sin mostrar nada', async () => {
    mockGetOfflineTilesUri.mockResolvedValue(
      'file:///documents/bundled-maps/popayan-z14-abc.pmtiles',
    );

    const screen = await render(<OfflineMapPreload />);

    await waitFor(() => expect(mockGetOfflineTilesUri).toHaveBeenCalledTimes(1));
    expect(screen.toJSON()).toBeNull();
  });

  it('si la copia falla no rompe la app', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    mockGetOfflineTilesUri.mockRejectedValue(new Error('sin espacio'));

    await render(<OfflineMapPreload />);

    await waitFor(() => expect(warn).toHaveBeenCalled());
    warn.mockRestore();
  });
});
