import { z } from 'zod';

import { CONSERVATION_CODES, SPECIES_CATEGORY_CODES, SPECIES_KINGDOM_CODES } from '../constants';

// Validación de `TaxonDto` antes de mapearlo (CODIGO §2: los datos externos se validan).
// Los textos opcionales llegan como `null` o vacíos cuando el backend no los tiene.

/**
 * Foto de una ficha (v2.0, SCRUM-47, contrato inferido: docs/api/fichas-varias-fotos.md). Mismo formato que
 * `ComponentPhotoDto`.
 */
export const taxonPhotoDtoSchema = z.object({
  id: z.string().min(1),
  url: z.string().min(1),
  /** Miniatura de 480 px para los listados; igual a `url` en fotos antiguas aún sin reprocesar. */
  urlMiniatura: z.string().nullish(),
});

/**
 * Modelo Taxon: solo `scientificName` es obligatorio entre los nombres. El nombre común, la jerarquía y
 * `scientificNameID` llegan `null` (o ausentes en respuestas anteriores) cuando no se registraron.
 */
export const taxonDtoSchema = z.object({
  /** Identificador de la ficha; en la app es `taxonID`. */
  id: z.string().min(1),
  categoria: z.enum(SPECIES_CATEGORY_CODES),
  scientificNameID: z.string().nullish(),
  scientificName: z.string(),
  vernacularName: z.string().nullish(),
  kingdom: z.enum(SPECIES_KINGDOM_CODES).nullish(),
  phylum: z.string().nullish(),
  class: z.string().nullish(),
  order: z.string().nullish(),
  family: z.string().nullish(),
  genus: z.string().nullish(),
  specificEpithet: z.string().nullish(),
  infraspecificEpithet: z.string().nullish(),
  alimentacion: z.string().nullish(),
  rolEnHumedal: z.string().nullish(),
  estadoConservacion: z.enum(CONSERVATION_CODES),
  urlFoto: z.string().nullish(),
  /** Miniatura de la foto principal (igual a `fotos[0].urlMiniatura`). */
  urlMiniatura: z.string().nullish(),
  /** En orden; la primera es la principal. Ausente en la API anterior a v2.0. */
  fotos: z.array(taxonPhotoDtoSchema).nullish(),
});

/**
 * `TaxonSyncResponse` de `GET /api/fichas-taxonomicas/sincronizacion` (HU-21). Las fichas se validan una a una
 * con `toSpecies`, así que aquí quedan como `unknown`.
 */
export const taxonSyncDtoSchema = z.object({
  fechaSincronizacion: z.string().min(1),
  completa: z.boolean(),
  fichas: z.array(z.unknown()),
  idsEliminados: z.array(z.string()).nullish(),
});
