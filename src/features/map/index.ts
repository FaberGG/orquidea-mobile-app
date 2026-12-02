// API pública de la feature del mapa (HE-05).
export { MapScreen } from './components/map-screen';
export { StationCreateScreen } from './components/station-create-screen';
export { StationDetailScreen } from './components/station-detail-screen';
export { StationEditScreen } from './components/station-edit-screen';
export { StationsListScreen } from './components/stations-list-screen';
export { MapLocationPicker, type MapLocationPickerProps } from './components/map-location-picker';
// SCRUM-85: deja listo el mapa base offline al abrir la app (se monta en `src/providers`).
export { OfflineMapPreload } from './components/offline-map-preload';
export { LOCATION_PICKER_LABELS, MAP_LABELS, STATION_LABELS } from './constants';
export { getDistanceInMeters, getNearestStation, toTrailMap } from './api';
// HU-21: fuentes offline de estaciones y del recorrido del mapa que registra y sincroniza `features/offline`.
export {
  prefetchStationsForOffline,
  stationsOfflineSource,
  trailMapOfflineSource,
  useStationsOfflineCount,
} from './hooks';
export type {
  Coordinates,
  MapBounds,
  StationTaxon,
  TrailMap,
  TrailSegment,
  TrailStation,
} from './types';
