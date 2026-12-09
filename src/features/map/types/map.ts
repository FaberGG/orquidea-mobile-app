export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type MapBounds = {
  southWest: Coordinates;
  northEast: Coordinates;
};

export type TrailSegment = {
  id: string;
  name: string;
  order: number;
  coordinates: Coordinates[];
};

/** Ficha enlazada desde una estación del mapa (`StationTaxonDto`). */
export type StationTaxon = {
  /** `taxonID` de la ficha (la API lo envía como `id`). */
  taxonID: string;
  /** Nombre común; `null` si la ficha no lo tiene (es opcional en el modelo Taxon). */
  commonName: string | null;
  photoUrl: string | null;
};

export type TrailStation = {
  id: string;
  name: string;
  description: string | null;
  photoUrl: string | null;
  coordinates: Coordinates;
  species: StationTaxon[];
};

export type TrailMap = {
  version: string;
  bounds: MapBounds | null;
  segments: TrailSegment[];
  stations: TrailStation[];
};
