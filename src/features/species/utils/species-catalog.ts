import { type CategoryFilter } from '../constants';
import { type Species, type SpeciesCatalog, type SpeciesSync } from '../types';
import { getSpeciesDisplayName } from './species-names';

// Orden de la API: nombre común sin distinguir mayúsculas ni tildes, con la "ñ" después de la "n".
const collator = new Intl.Collator('es', { sensitivity: 'base' });

/**
 * Ordena las fichas por el nombre con que se muestran (el común o, si no tiene, el científico), sin distinguir
 * mayúsculas ni tildes. No modifica la lista recibida.
 */
export function sortSpecies(species: readonly Species[]): Species[] {
  return [...species].sort(
    (a, b) =>
      collator.compare(getSpeciesDisplayName(a), getSpeciesDisplayName(b)) ||
      a.taxonID.localeCompare(b.taxonID),
  );
}

/**
 * Aplica una sincronización a la copia local (HU-21). Completa: reemplaza todo. Por cambios: guarda cada ficha
 * por `taxonID` (reemplaza las repetidas) y quita las de `deletedTaxonIDs` (ignora las que no estaban).
 */
export function applySpeciesSync(
  current: SpeciesCatalog | undefined,
  sync: SpeciesSync,
): SpeciesCatalog {
  const byTaxonID = new Map<string, Species>();
  if (!sync.complete) {
    for (const item of current?.species ?? []) byTaxonID.set(item.taxonID, item);
    for (const taxonID of sync.deletedTaxonIDs) byTaxonID.delete(taxonID);
  }
  for (const item of sync.species) byTaxonID.set(item.taxonID, item);
  return { syncedAt: sync.syncedAt, species: sortSpecies([...byTaxonID.values()]) };
}

/** Fichas de una categoría, en el orden de la copia. `all` no filtra. */
export function filterSpeciesByCategory(
  species: readonly Species[],
  category: CategoryFilter,
): Species[] {
  return category === 'all' ? [...species] : species.filter((item) => item.category === category);
}

/**
 * URLs que se descargan para usar las fichas sin conexión: la miniatura del listado y todas las fotos del
 * detalle. Siempre de la copia completa, para que la limpieza de archivos no borre fotos vigentes.
 */
export function speciesOfflinePhotoUrls(species: readonly Species[]): string[] {
  return species.flatMap(speciesPhotoUrls);
}

/** Fotos que necesita una ficha para verse completa sin conexión: su miniatura y las fotos del detalle. */
export function speciesPhotoUrls(item: Species): string[] {
  return [
    ...(item.thumbnailUrl ? [item.thumbnailUrl] : []),
    ...item.photos.map((photo) => photo.url),
  ].filter(Boolean);
}

/**
 * HU-21: una ficha está descargada (`complete`) cuando su texto está guardado y también todas sus fotos.
 * Una ficha sin fotos cuenta como completa. `hasFile` dice si una URL ya está en el dispositivo.
 */
export type SpeciesOfflineState = 'complete' | 'missing-photos';

export function getSpeciesOfflineState(
  item: Species,
  hasFile: (url: string) => boolean,
): SpeciesOfflineState {
  return speciesPhotoUrls(item).every(hasFile) ? 'complete' : 'missing-photos';
}

/** Cuántas fichas de la copia local están completas (texto y fotos). */
export function summarizeSpeciesOffline(
  species: readonly Species[],
  hasFile: (url: string) => boolean,
): { total: number; complete: number } {
  const complete = species.filter((item) => getSpeciesOfflineState(item, hasFile) === 'complete');
  return { total: species.length, complete: complete.length };
}
