import { CONSERVATION_CODES, CONSERVATION_STATUSES } from '../constants';
import { type SpeciesInput } from '../types';
import { toSpecies, toSpeciesFields, toSpeciesSync } from './species.mappers';

const DTO = {
  id: '5b0c7f0e-2f5d-4a8e-9a57-0c7d3c1b6e21',
  categoria: 'AVE',
  scientificNameID: 'https://www.gbif.org/species/2488361',
  scientificName: 'Thraupis episcopus',
  vernacularName: 'Azulejo',
  kingdom: 'ANIMALIA',
  phylum: 'Chordata',
  class: 'Aves',
  order: 'Passeriformes',
  family: 'Thraupidae',
  genus: 'Thraupis',
  specificEpithet: 'episcopus',
  infraspecificEpithet: null,
  alimentacion: 'Frutos, néctar e insectos pequeños',
  rolEnHumedal: 'Dispersor de semillas',
  estadoConservacion: 'LC',
  urlFoto: 'http://localhost:9000/orquidea/fichas/5b0c7f0e.jpg',
};

describe('species mappers', () => {
  it('traduce TaxonDto a Species (taxonID, jerarquía, campos y foto)', () => {
    expect(toSpecies(DTO)).toEqual({
      taxonID: DTO.id,
      category: 'bird',
      scientificNameID: 'https://www.gbif.org/species/2488361',
      scientificName: 'Thraupis episcopus',
      vernacularName: 'Azulejo',
      kingdom: 'ANIMALIA',
      phylum: 'Chordata',
      class: 'Aves',
      order: 'Passeriformes',
      family: 'Thraupidae',
      genus: 'Thraupis',
      specificEpithet: 'episcopus',
      infraspecificEpithet: null,
      diet: 'Frutos, néctar e insectos pequeños',
      wetlandRole: 'Dispersor de semillas',
      conservationStatus: 'LC',
      photoUrl: DTO.urlFoto,
      thumbnailUrl: DTO.urlFoto,
      photos: [{ id: null, url: DTO.urlFoto }],
    });
  });

  it('acepta una ficha con solo el nombre científico (modelo Taxon: el resto es opcional)', () => {
    const species = toSpecies({
      id: DTO.id,
      categoria: 'HONGO',
      scientificName: 'Amanita muscaria',
      vernacularName: null,
      alimentacion: 'Materia orgánica',
      rolEnHumedal: 'Descomponedor',
      estadoConservacion: 'NE',
    });
    expect(species).toMatchObject({
      taxonID: DTO.id,
      scientificName: 'Amanita muscaria',
      scientificNameID: null,
      vernacularName: null,
      kingdom: null,
      phylum: null,
      class: null,
      order: null,
      family: null,
      genus: null,
      specificEpithet: null,
      infraspecificEpithet: null,
    });
  });

  it('conserva el epíteto infraespecífico y deja null el nombre común vacío', () => {
    const species = toSpecies({ ...DTO, infraspecificEpithet: 'cana', vernacularName: '  ' });
    expect(species.infraspecificEpithet).toBe('cana');
    expect(species.vernacularName).toBeNull();
  });

  it('traduce las fotos de v2.0 en orden y toma la primera como principal', () => {
    const fotos = [
      { id: 'f1', url: 'http://localhost:9000/orquidea/fichas/f1.jpg' },
      { id: 'f2', url: 'http://localhost:9000/orquidea/fichas/f2.jpg' },
    ];
    const species = toSpecies({ ...DTO, urlFoto: fotos[0].url, fotos });
    expect(species.photos).toEqual(fotos);
    expect(species.photoUrl).toBe(fotos[0].url);
  });

  it('usa la miniatura de la foto principal para el listado y la ignora en `photos`', () => {
    const fotos = [
      {
        id: 'f1',
        url: 'http://localhost:9000/f1.jpg',
        urlMiniatura: 'http://localhost:9000/m/f1.jpg',
      },
      {
        id: 'f2',
        url: 'http://localhost:9000/f2.jpg',
        urlMiniatura: 'http://localhost:9000/m/f2.jpg',
      },
    ];
    const species = toSpecies({ ...DTO, urlFoto: fotos[0].url, urlMiniatura: 'otra', fotos });
    expect(species.thumbnailUrl).toBe('http://localhost:9000/m/f1.jpg');
    expect(species.photos).toEqual([
      { id: 'f1', url: 'http://localhost:9000/f1.jpg' },
      { id: 'f2', url: 'http://localhost:9000/f2.jpg' },
    ]);
  });

  it('sin fotos deja la lista vacía y sin principal', () => {
    const species = toSpecies({ ...DTO, urlFoto: null, fotos: [] });
    expect(species.photos).toEqual([]);
    expect(species.photoUrl).toBeNull();
    expect(species.thumbnailUrl).toBeNull();
  });

  it('mapea PLANTA e INSECTO y deja null los campos opcionales vacíos', () => {
    const plant = toSpecies({
      ...DTO,
      categoria: 'PLANTA',
      order: '',
      family: null,
      alimentacion: null,
      rolEnHumedal: '',
      urlFoto: null,
    });
    expect(plant.category).toBe('plant');
    expect(plant.order).toBeNull();
    expect(plant.family).toBeNull();
    expect(plant.diet).toBeNull();
    expect(plant.wetlandRole).toBeNull();
    expect(plant.photoUrl).toBeNull();
    expect(plant.photos).toEqual([]);
    expect(toSpecies({ ...DTO, categoria: 'INSECTO' }).category).toBe('insect');
  });

  it.each([
    ['MAMIFERO', 'mammal'],
    ['REPTIL', 'reptile'],
    ['ANFIBIO', 'amphibian'],
    ['HONGO', 'fungus'],
  ] as const)('mapea la categoría nueva %s (v2.0)', (categoria, category) => {
    expect(toSpecies({ ...DTO, categoria }).category).toBe(category);
  });

  it('rechaza una respuesta que no cumple el contrato', () => {
    expect(() => toSpecies({ ...DTO, categoria: 'PEZ' })).toThrow();
    expect(() => toSpecies({ ...DTO, estadoConservacion: 'XX' })).toThrow();
    expect(() => toSpecies({ ...DTO, kingdom: 'PROTISTA' })).toThrow();
  });

  it('traduce la respuesta de sincronización (HU-21)', () => {
    expect(
      toSpeciesSync({
        fechaSincronizacion: '2026-11-10T15:30:00.123456Z',
        completa: false,
        fichas: [DTO],
        idsEliminados: ['borrada'],
      }),
    ).toEqual({
      syncedAt: '2026-11-10T15:30:00.123456Z',
      complete: false,
      species: [toSpecies(DTO)],
      deletedTaxonIDs: ['borrada'],
    });
    expect(
      toSpeciesSync({ fechaSincronizacion: 'x', completa: true, fichas: [] }).deletedTaxonIDs,
    ).toEqual([]);
  });

  it('rechaza una sincronización con una ficha que no cumple el contrato', () => {
    expect(() =>
      toSpeciesSync({
        fechaSincronizacion: 'x',
        completa: true,
        fichas: [{ ...DTO, categoria: 'PEZ' }],
      }),
    ).toThrow();
  });
});

describe('toSpeciesFields (TaxonRequest)', () => {
  const INPUT: SpeciesInput = {
    category: 'bird',
    scientificNameID: ' https://www.gbif.org/species/2488361 ',
    scientificName: ' Thraupis episcopus ',
    vernacularName: 'Azulejo',
    kingdom: 'ANIMALIA',
    phylum: 'Chordata',
    class: 'Aves',
    order: 'Passeriformes',
    family: 'Thraupidae',
    genus: 'Thraupis',
    specificEpithet: 'episcopus',
    infraspecificEpithet: 'cana',
    diet: 'Frutos',
    wetlandRole: 'Dispersor',
    conservationStatus: 'LC',
    newPhotos: [],
    removedPhotoIds: [],
  };

  it('envía la jerarquía completa y scientificNameID, sin espacios sobrantes', () => {
    expect(toSpeciesFields(INPUT)).toEqual({
      categoria: 'AVE',
      scientificNameID: 'https://www.gbif.org/species/2488361',
      scientificName: 'Thraupis episcopus',
      vernacularName: 'Azulejo',
      kingdom: 'ANIMALIA',
      phylum: 'Chordata',
      class: 'Aves',
      order: 'Passeriformes',
      family: 'Thraupidae',
      genus: 'Thraupis',
      specificEpithet: 'episcopus',
      infraspecificEpithet: 'cana',
      alimentacion: 'Frutos',
      rolEnHumedal: 'Dispersor',
      estadoConservacion: 'LC',
    });
  });

  it('no envía los campos opcionales vacíos', () => {
    expect(
      toSpeciesFields({
        ...INPUT,
        scientificNameID: '',
        vernacularName: '   ',
        kingdom: null,
        phylum: '',
        class: '',
        order: '',
        family: '',
        genus: '',
        specificEpithet: '',
        infraspecificEpithet: '',
      }),
    ).toEqual({
      categoria: 'AVE',
      scientificName: 'Thraupis episcopus',
      alimentacion: 'Frutos',
      rolEnHumedal: 'Dispersor',
      estadoConservacion: 'LC',
    });
  });
});

describe('estados de conservación', () => {
  it('modela todos los códigos que acepta la API', () => {
    expect(Object.keys(CONSERVATION_STATUSES).sort()).toEqual([...CONSERVATION_CODES].sort());
    expect(CONSERVATION_CODES).toHaveLength(9);
  });

  it('cada nivel tiene etiqueta y colores de la leyenda del diseño', () => {
    for (const code of CONSERVATION_CODES) {
      const { label, background, text } = CONSERVATION_STATUSES[code];
      expect(label.length).toBeGreaterThan(0);
      expect(background).toMatch(/^#[0-9A-F]{6}$/i);
      expect(text).toMatch(/^#[0-9A-F]{6}$/i);
    }
    expect(CONSERVATION_STATUSES.CR.background).toBe('#D81E05');
    expect(CONSERVATION_STATUSES.EN.background).toBe('#FC7F3F');
    expect(CONSERVATION_STATUSES.LC.background).toBe('#60C659');
  });
});
