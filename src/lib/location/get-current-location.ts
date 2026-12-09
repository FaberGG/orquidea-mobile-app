import * as Location from 'expo-location';
import { Alert, Platform } from 'react-native';

/** Posición en grados decimales (WGS84), como `decimalLatitude` / `decimalLongitude` de la API. */
export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type GetCurrentLocationResult =
  | { status: 'located'; coordinates: Coordinates }
  | { status: 'cancelled' }
  | { status: 'denied' }
  | { status: 'error' };

function confirmLocationUse(purpose: string): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(purpose));

  return new Promise((resolve) => {
    Alert.alert(
      'Usar tu ubicación',
      purpose,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Continuar', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

/** Lee la posición en primer plano después de explicar el uso cuando falta el permiso (SCRUM-89). */
export async function getCurrentLocation(purpose: string): Promise<GetCurrentLocationResult> {
  try {
    const permission = await Location.getForegroundPermissionsAsync();
    if (!permission.granted) {
      if (!permission.canAskAgain) return { status: 'denied' };
      if (!(await confirmLocationUse(purpose))) return { status: 'cancelled' };
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) return { status: 'denied' };
    }
    const { coords } = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    return {
      status: 'located',
      coordinates: { latitude: coords.latitude, longitude: coords.longitude },
    };
  } catch (error) {
    // GPS apagado o sin señal: quien llama muestra un mensaje genérico y el campo queda vacío.
    if (__DEV__) console.warn('[ubicación] no se pudo obtener la posición actual', error);
    return { status: 'error' };
  }
}
