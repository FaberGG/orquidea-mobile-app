import * as Location from 'expo-location';
import { Alert } from 'react-native';

import { getCurrentLocation } from './get-current-location';

jest.mock('expo-location', () => ({
  ...jest.requireActual('expo-location'),
  getCurrentPositionAsync: jest.fn(),
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
}));

const purpose = 'Usaremos tu ubicación para mostrarte la estación más cercana.';
const pendingPermission = {
  granted: false,
  canAskAgain: true,
  status: Location.PermissionStatus.UNDETERMINED,
  expires: 'never',
} as const;
const grantedPermission = {
  ...pendingPermission,
  granted: true,
  status: Location.PermissionStatus.GRANTED,
};
const coordinates = { latitude: 2.457, longitude: -76.631 };

describe('getCurrentLocation (SCRUM-89)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(Location.getForegroundPermissionsAsync).mockResolvedValue(pendingPermission);
    jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValue(grantedPermission);
    jest.mocked(Location.getCurrentPositionAsync).mockResolvedValue({
      coords: {
        ...coordinates,
        accuracy: 5,
        altitude: null,
        altitudeAccuracy: null,
        heading: null,
        speed: null,
      },
      timestamp: 0,
    });
  });

  afterEach(() => jest.restoreAllMocks());

  it('explica el propósito antes de pedir el permiso al sistema', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation((_title, message, buttons) => {
      expect(message).toBe(purpose);
      expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
      buttons?.find((button) => button.text === 'Continuar')?.onPress?.();
    });

    await expect(getCurrentLocation(purpose)).resolves.toEqual({ status: 'located', coordinates });
    expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
  });

  it('al cancelar no pide permiso ni lee el GPS', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
      buttons?.find((button) => button.style === 'cancel')?.onPress?.();
    });

    await expect(getCurrentLocation(purpose)).resolves.toEqual({ status: 'cancelled' });
    expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
    expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
  });

  it('usa la posición directamente si el permiso ya fue concedido', async () => {
    jest.mocked(Location.getForegroundPermissionsAsync).mockResolvedValue(grantedPermission);
    const alert = jest.spyOn(Alert, 'alert');

    await expect(getCurrentLocation(purpose)).resolves.toEqual({ status: 'located', coordinates });
    expect(alert).not.toHaveBeenCalled();
    expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  });
});
