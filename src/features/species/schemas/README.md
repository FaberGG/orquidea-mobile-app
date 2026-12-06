# src/features/species/schemas/

**Responsabilidad:** validar las respuestas de la API antes de mapearlas (CODIGO §2).

| Archivo | Contenido |
|---|---|
| `species-dto.schema.ts` | `taxonDtoSchema` y `taxonSyncDtoSchema`: forma de `TaxonDto` (modelo Taxon: solo `scientificName` es obligatorio entre los nombres; la jerarquía, `vernacularName` y `scientificNameID` pueden ser `null`); `estadoConservacion` acepta solo los nueve códigos de la API y `kingdom` solo `ANIMALIA`, `PLANTAE` y `FUNGI` |

`species-form.schema.ts`: formulario de HU-7 y HU-8. Fotos nuevas (`newPhotos`, máximo `SPECIES_PHOTO_LIMIT` = 10, jpg/png ≤ 10 MB) y fotos guardadas que se quitan (`removedPhotoIds`). Obligatorios: categoría, nombre científico, alimentación, rol en
el humedal y estado de conservación; el resto es opcional. `SPECIES_FIELD_MAX_LENGTH` lleva la longitud máxima de cada
texto de `TaxonRequest` (el campo no deja escribir más).
