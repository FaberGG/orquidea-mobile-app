import { SPECIES_LABELS } from '../constants';
import { type Species } from '../types';

/**
 * Nombre con que se muestra una ficha: el común o, si no se registró (es opcional en el modelo Taxon), el
 * científico. Si `vernacularName` es `null`, el nombre mostrado es el científico y va en cursiva.
 */
export function getSpeciesDisplayName(
  species: Pick<Species, 'vernacularName' | 'scientificName'>,
): string {
  return species.vernacularName ?? species.scientificName;
}

/**
 * Etiqueta del rango "filo": en plantas y hongos se llama "división" (códigos de nomenclatura botánica). Sin
 * reino se usa "filo".
 */
export function getPhylumLabel(kingdom: Species['kingdom']): string {
  return kingdom === 'PLANTAE' || kingdom === 'FUNGI'
    ? SPECIES_LABELS.rowDivision
    : SPECIES_LABELS.rowPhylum;
}
