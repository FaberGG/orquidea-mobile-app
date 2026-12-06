import { z } from 'zod';

import {
  CONSERVATION_CODES,
  SPECIES_FORM_CATEGORIES,
  SPECIES_KINGDOM_CODES,
  SPECIES_MESSAGES,
} from '../constants';

/** HU-7 CA3 y docs/api: la foto debe ser jpg o png y no superar 10 MB. */
export const SPECIES_PHOTO_MAX_BYTES = 10 * 1024 * 1024;
export const SPECIES_PHOTO_MIME_TYPES = ['image/jpeg', 'image/png'] as const;
/** HU-7 v2.0 (SCRUM-47): fotos por ficha, igual que los componentes del humedal. */
export const SPECIES_PHOTO_LIMIT = 10;

/** Longitud máxima de cada texto de `TaxonRequest`; el campo no deja escribir más. */
export const SPECIES_FIELD_MAX_LENGTH = {
  scientificNameID: 300,
  scientificName: 200,
  vernacularName: 150,
  phylum: 100,
  class: 100,
  order: 100,
  family: 100,
  genus: 100,
  specificEpithet: 100,
  infraspecificEpithet: 100,
  diet: 2000,
  wetlandRole: 2000,
} as const;

const requiredText = z.string().trim().min(1, SPECIES_MESSAGES.requiredFields);

/** Foto elegida en el dispositivo, aún no subida. */
export const speciesPhotoSchema = z.object({
  uri: z.string().min(1),
  fileName: z.string().nullable(),
  mimeType: z.enum(SPECIES_PHOTO_MIME_TYPES),
  fileSize: z.number().max(SPECIES_PHOTO_MAX_BYTES).nullable(),
});

/**
 * Formulario de crear y editar ficha (HU-7, HU-8). Los campos obligatorios son los de `TaxonRequest`
 * (modelo Taxon): categoría, nombre científico, alimentación, rol en el humedal y estado de conservación. El
 * nombre común, `scientificNameID` y la jerarquía taxonómica son opcionales. Las fotos (una o más) las valida
 * el formulario, porque al editar dependen de las ya guardadas.
 */
export const speciesFormSchema = z
  .object({
    newPhotos: z.array(speciesPhotoSchema).max(SPECIES_PHOTO_LIMIT),
    removedPhotoIds: z.array(z.string()),
    category: z.enum(SPECIES_FORM_CATEGORIES).nullable(),
    scientificName: requiredText,
    vernacularName: z.string(),
    scientificNameID: z.string(),
    kingdom: z.enum(SPECIES_KINGDOM_CODES).nullable(),
    phylum: z.string(),
    class: z.string(),
    order: z.string(),
    family: z.string(),
    genus: z.string(),
    specificEpithet: z.string(),
    infraspecificEpithet: z.string(),
    diet: requiredText,
    wetlandRole: requiredText,
    conservationStatus: z.enum(CONSERVATION_CODES).nullable(),
  })
  .superRefine((values, ctx) => {
    if (values.category === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['category'],
        message: SPECIES_MESSAGES.requiredFields,
      });
    }
    if (values.conservationStatus === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['conservationStatus'],
        message: SPECIES_MESSAGES.requiredFields,
      });
    }
  });

/** Valores del formulario ya validados. */
export type SpeciesFormValues = z.infer<typeof speciesFormSchema>;
export type SpeciesPhoto = z.infer<typeof speciesPhotoSchema>;
