import { type SpeciesCategoryCode } from '../constants';
import { taxonDtoSchema, taxonSyncDtoSchema } from '../schemas/species-dto.schema';
import { type Species, type SpeciesCategory, type SpeciesInput, type SpeciesSync } from '../types';

const CATEGORY_FROM_API: Record<SpeciesCategoryCode, SpeciesCategory> = {
  AVE: 'bird',
  PLANTA: 'plant',
  INSECTO: 'insect',
  MAMIFERO: 'mammal',
  REPTIL: 'reptile',
  ANFIBIO: 'amphibian',
  HONGO: 'fungus',
};

/** Texto opcional de la API: vacío o solo espacios cuenta como no registrado. */
function textOrNull(value: string | null | undefined): string | null {
  return value?.trim() || null;
}

/** Valida y traduce un `TaxonDto` a `Species`. Lanza si la respuesta no cumple el contrato. */
export function toSpecies(dto: unknown): Species {
  const parsed = taxonDtoSchema.parse(dto);
  const principal = parsed.fotos?.[0]?.url || parsed.urlFoto || null;
  return {
    taxonID: parsed.id,
    category: CATEGORY_FROM_API[parsed.categoria],
    scientificNameID: textOrNull(parsed.scientificNameID),
    scientificName: parsed.scientificName,
    vernacularName: textOrNull(parsed.vernacularName),
    kingdom: parsed.kingdom ?? null,
    phylum: textOrNull(parsed.phylum),
    class: textOrNull(parsed.class),
    order: textOrNull(parsed.order),
    family: textOrNull(parsed.family),
    genus: textOrNull(parsed.genus),
    specificEpithet: textOrNull(parsed.specificEpithet),
    infraspecificEpithet: textOrNull(parsed.infraspecificEpithet),
    diet: textOrNull(parsed.alimentacion),
    wetlandRole: textOrNull(parsed.rolEnHumedal),
    conservationStatus: parsed.estadoConservacion,
    photoUrl: principal,
    thumbnailUrl: parsed.fotos?.[0]?.urlMiniatura || parsed.urlMiniatura || principal,
    photos: toSpeciesPhotos(parsed.fotos, parsed.urlFoto),
  };
}

/**
 * `fotos` (v2.0) en orden. Si la API aún no la envía, se usa `urlFoto` como única foto, sin id (no se puede
 * quitar por separado).
 */
function toSpeciesPhotos(
  photos: { id: string; url: string }[] | null | undefined,
  principalUrl: string | null | undefined,
): Species['photos'] {
  if (photos) return photos.map((photo) => ({ id: photo.id, url: photo.url }));
  return principalUrl ? [{ id: null, url: principalUrl }] : [];
}

/** Valida y traduce la respuesta de `GET /api/fichas-taxonomicas/sincronizacion` (HU-21). */
export function toSpeciesSync(dto: unknown): SpeciesSync {
  const parsed = taxonSyncDtoSchema.parse(dto);
  return {
    syncedAt: parsed.fechaSincronizacion,
    complete: parsed.completa,
    species: parsed.fichas.map(toSpecies),
    deletedTaxonIDs: parsed.idsEliminados ?? [],
  };
}

const CATEGORY_TO_API: Record<SpeciesCategory, SpeciesCategoryCode> = {
  bird: 'AVE',
  plant: 'PLANTA',
  insect: 'INSECTO',
  mammal: 'MAMIFERO',
  reptile: 'REPTIL',
  amphibian: 'ANFIBIO',
  fungus: 'HONGO',
};

/**
 * Campos de texto de `TaxonRequest`, ya sin espacios sobrantes. Los opcionales vacíos no se envían: el `PUT`
 * reemplaza todos los datos, así que al editar un campo opcional borrado queda sin valor.
 */
export function toSpeciesFields(input: SpeciesInput): Record<string, string> {
  const fields: Record<string, string> = {
    categoria: CATEGORY_TO_API[input.category],
    scientificName: input.scientificName.trim(),
    alimentacion: input.diet.trim(),
    rolEnHumedal: input.wetlandRole.trim(),
    estadoConservacion: input.conservationStatus,
  };
  const optional: Record<string, string | null> = {
    scientificNameID: input.scientificNameID,
    vernacularName: input.vernacularName,
    kingdom: input.kingdom,
    phylum: input.phylum,
    class: input.class,
    order: input.order,
    family: input.family,
    genus: input.genus,
    specificEpithet: input.specificEpithet,
    infraspecificEpithet: input.infraspecificEpithet,
  };
  for (const [name, value] of Object.entries(optional)) {
    const text = value?.trim();
    if (text) fields[name] = text;
  }
  return fields;
}

/** `multipart/form-data` solo de texto (`PUT` de HU-8): las fotos tienen sus propios endpoints. */
export function toSpeciesFormData(input: SpeciesInput): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(toSpeciesFields(input))) data.append(name, value);
  return data;
}
