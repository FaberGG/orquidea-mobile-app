import { type Coordinates } from '@/lib/location';

import { type STATION_LIMITS } from '../constants';

/** Ficha taxonómica asociada a una estación (resumen que envía la API). */
export type StationSpecies = {
  /** `taxonID` de la ficha (la API lo envía como `id`). */
  taxonID: string;
  /** Nombre común; `null` si la ficha no lo tiene (es opcional en el modelo Taxon). */
  vernacularName: string | null;
  photoUrl: string | null;
  /**
   * Miniatura de la foto principal (o la foto si la API no la envía). Puede faltar en copias offline guardadas
   * antes de las miniaturas: usar `thumbnailUrl ?? photoUrl`.
   */
  thumbnailUrl: string | null;
};

/** Estación del sendero (HU-13): punto del recorrido con su foto y las especies que se observan. */
export type Station = {
  id: string;
  name: string;
  description: string;
  photoUrl: string | null;
  /** Miniatura de la foto para los listados; misma salvedad que en `StationSpecies`. */
  thumbnailUrl: string | null;
  location: Coordinates;
  species: StationSpecies[];
};

/** Foto elegida en el dispositivo, aún no subida. */
export type StationPhoto = {
  uri: string;
  fileName: string | null;
  mimeType: (typeof STATION_LIMITS.photoMimeTypes)[number];
  fileSize: number | null;
};

/** Datos para crear o editar una estación. */
export type StationInput = {
  name: string;
  description: string;
  location: Coordinates;
  /** Ids de las fichas asociadas; al editar, la lista reemplaza a la anterior. */
  speciesIds: string[];
  /** Foto nueva. Al crear es obligatoria; al editar, `null` conserva la actual. */
  photo: StationPhoto | null;
};
