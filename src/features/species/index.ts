// API pública de la feature de fichas taxonómicas (HE-03).
export { CreateSpeciesButton } from './components/create-species-button';
export { SpeciesCreateScreen } from './components/species-create-screen';
export { SpeciesDetailPager } from './components/species-detail-pager';
export { SpeciesDetailScreen } from './components/species-detail-screen';
export { SpeciesEditScreen } from './components/species-edit-screen';
export { SpeciesListScreen } from './components/species-list-screen';
export { SpeciesQrScannerScreen } from './components/species-qr-scanner-screen';
export { ScanSpeciesQrButton } from './components/scan-species-qr-button';
export { SPECIES_LABELS } from './constants';
// Lo usan otras features (p. ej. el selector de fichas de una estación, HU-13).
export { useSpeciesList } from './hooks';
// HU-21: fuente offline que registra y sincroniza `features/offline`.
export { prefetchSpeciesForOffline, speciesOfflineSource } from './hooks';
// HU-21: resumen de la copia local para la pantalla "Contenido sin conexión" (`features/offline`).
export { useSpeciesOfflineSummary } from './hooks';
export { type Species } from './types';
// Nombre que se muestra de una ficha (el común o, si no tiene, el científico).
export { getSpeciesDisplayName } from './utils/species-names';
