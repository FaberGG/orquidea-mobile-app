import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { type ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RoleProvider, type Role } from '@/permissions';

import { getSpecies, syncSpecies } from '../api';
import { type Species } from '../types';
import { SpeciesDetailScreen } from './species-detail-screen';
import { SpeciesListScreen } from './species-list-screen';

jest.mock('expo-router', () => ({ router: { push: jest.fn(), back: jest.fn() } }));
jest.mock('../api', () => ({ syncSpecies: jest.fn(), getSpecies: jest.fn() }));

/** Respuesta de una sincronización completa con estas fichas. */
const fullSync = (species: Species[]) => ({
  syncedAt: '2026-11-10T15:30:00Z',
  complete: true,
  species,
  deletedTaxonIDs: [],
});

const SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const AZULEJO: Species = {
  taxonID: 'ave-1',
  category: 'bird',
  scientificNameID: null,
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
  diet: 'Frutos y néctar',
  wetlandRole: 'Dispersor de semillas',
  conservationStatus: 'LC',
  photoUrl: null,
  thumbnailUrl: null,
  photos: [],
};

const CARACOL: Species = {
  ...AZULEJO,
  taxonID: 'planta-1',
  category: 'plant',
  vernacularName: 'Helecho',
  scientificName: 'Azolla filiculoides',
  conservationStatus: 'CR',
};

let queryClient: QueryClient;

function Providers({ role, children }: { role: Role; children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
        <RoleProvider role={role}>{children}</RoleProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
});

afterEach(() => {
  queryClient.clear();
});

describe('SpeciesListScreen (HU-10)', () => {
  it('muestra las fichas y lleva al detalle al tocar una', async () => {
    jest.mocked(syncSpecies).mockResolvedValue(fullSync([AZULEJO, CARACOL]));
    await render(<SpeciesListScreen />, {
      wrapper: (props) => <Providers role="visitor" {...props} />,
    });

    expect(await screen.findByText('Azulejo')).toBeTruthy();
    expect(screen.getByText('Helecho')).toBeTruthy();
    expect(screen.getByText('Preocupación menor')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Azulejo' }));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/species/[taxonID]',
      params: { taxonID: 'ave-1', taxonIDs: 'ave-1,planta-1' },
    });
  });

  it('filtra por categoría con cada chip sin volver a pedir la API (HU-21)', async () => {
    jest.mocked(syncSpecies).mockResolvedValue(fullSync([AZULEJO, CARACOL]));
    await render(<SpeciesListScreen />, {
      wrapper: (props) => <Providers role="visitor" {...props} />,
    });
    await screen.findByText('Azulejo');

    fireEvent.press(screen.getByRole('tab', { name: 'Plantas' }));
    expect(await screen.findByText('Helecho')).toBeTruthy();
    expect(screen.queryByText('Azulejo')).toBeNull();
    expect(syncSpecies).toHaveBeenCalledTimes(1);
  });

  it('ordena por nombre común sin distinguir mayúsculas ni tildes', async () => {
    jest.mocked(syncSpecies).mockResolvedValue(
      fullSync([
        { ...AZULEJO, taxonID: 'a', vernacularName: 'Ñandú' },
        { ...AZULEJO, taxonID: 'b', vernacularName: 'Águila' },
        { ...AZULEJO, taxonID: 'c', vernacularName: 'nutria' },
      ]),
    );
    await render(<SpeciesListScreen />, {
      wrapper: (props) => <Providers role="visitor" {...props} />,
    });
    await screen.findByText('Águila');

    fireEvent.press(screen.getByRole('button', { name: 'Águila' }));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/species/[taxonID]',
      params: { taxonID: 'b', taxonIDs: 'b,c,a' },
    });
  });

  it.each([
    ['Aves', 'Aún no hay especies registradas en esta categoría.'],
    ['Mamíferos', 'Aún no hay especies registradas en esta categoría.'],
    ['Reptiles', 'Aún no hay especies registradas en esta categoría.'],
    ['Anfibios', 'Aún no hay especies registradas en esta categoría.'],
    ['Hongos', 'Aún no hay especies registradas en esta categoría.'],
  ])('muestra el mensaje de HU-10 si %s está vacía', async (label, message) => {
    jest.mocked(syncSpecies).mockResolvedValue(fullSync([CARACOL]));
    await render(<SpeciesListScreen />, {
      wrapper: (props) => <Providers role="visitor" {...props} />,
    });
    await screen.findByText('Helecho');

    fireEvent.press(screen.getByRole('tab', { name: label }));

    expect(await screen.findByText(message)).toBeTruthy();
  });

  it('no incluye búsqueda mientras la API no la tenga', async () => {
    jest.mocked(syncSpecies).mockResolvedValue(fullSync([]));
    await render(<SpeciesListScreen />, {
      wrapper: (props) => <Providers role="visitor" {...props} />,
    });
    await screen.findByText('Aún no hay especies registradas.');
    expect(screen.queryByLabelText(/buscar/i)).toBeNull();
  });
});

describe('SpeciesDetailScreen (HU-10 detalle, HU-8 y HU-9 por rol)', () => {
  async function renderDetail(role: Role) {
    jest.mocked(getSpecies).mockResolvedValue(AZULEJO);
    await render(<SpeciesDetailScreen taxonID="ave-1" />, {
      wrapper: (props) => <Providers role={role} {...props} />,
    });
    expect(await screen.findByText('Azulejo')).toBeTruthy();
  }

  it('muestra todas las fotos de la ficha con su posición (HU-7 v2.0)', async () => {
    jest.mocked(getSpecies).mockResolvedValue({
      ...AZULEJO,
      photoUrl: 'http://localhost:9000/f1.jpg',
      photos: [
        { id: 'f1', url: 'http://localhost:9000/f1.jpg' },
        { id: 'f2', url: 'http://localhost:9000/f2.jpg' },
      ],
    });
    await render(<SpeciesDetailScreen taxonID="ave-1" />, {
      wrapper: (props) => <Providers role="visitor" {...props} />,
    });

    expect(await screen.findByText('1/2')).toBeTruthy();
    expect(screen.getByLabelText('Foto 1 de 2 de Azulejo')).toBeTruthy();
    expect(screen.getByLabelText('Foto 2 de 2 de Azulejo')).toBeTruthy();
  });

  it('muestra la taxonomía y el rol en el humedal solo como texto', async () => {
    await renderDetail('visitor');
    expect(screen.getByText('Clasificación taxonómica')).toBeTruthy();
    expect(screen.getByText('Passeriformes')).toBeTruthy();
    expect(screen.getByText('Dispersor de semillas')).toBeTruthy();
    expect(screen.getByText('Rol en el humedal')).toBeTruthy();
  });

  it('muestra la jerarquía completa en orden, de reino a epíteto específico', async () => {
    await renderDetail('visitor');
    const rows = [
      ['Reino', 'Animalia'],
      ['Filo', 'Chordata'],
      ['Clase', 'Aves'],
      ['Orden', 'Passeriformes'],
      ['Familia', 'Thraupidae'],
      ['Género', 'Thraupis'],
      ['Epíteto específico', 'episcopus'],
      ['Nombre científico', 'Thraupis episcopus'],
    ];
    for (const [label, value] of rows) {
      expect(screen.getByText(label)).toBeTruthy();
      expect(screen.getAllByText(value).length).toBeGreaterThan(0);
    }
    // Sin subespecie ni identificador global, esas filas no aparecen.
    expect(screen.queryByText('Epíteto infraespecífico')).toBeNull();
    expect(screen.queryByText('Identificador global')).toBeNull();
  });

  it('muestra "Sin información" en los rangos no registrados', async () => {
    jest.mocked(getSpecies).mockResolvedValue({ ...AZULEJO, phylum: null, class: null });
    await render(<SpeciesDetailScreen taxonID="ave-1" />, {
      wrapper: (props) => <Providers role="visitor" {...props} />,
    });
    expect(await screen.findByText('Azulejo')).toBeTruthy();
    expect(screen.getAllByText('Sin información')).toHaveLength(2);
  });

  it('en plantas llama "División" al filo y muestra el epíteto infraespecífico', async () => {
    jest.mocked(getSpecies).mockResolvedValue({
      ...CARACOL,
      kingdom: 'PLANTAE',
      phylum: 'Tracheophyta',
      infraspecificEpithet: 'cana',
    });
    await render(<SpeciesDetailScreen taxonID="planta-1" />, {
      wrapper: (props) => <Providers role="visitor" {...props} />,
    });
    expect(await screen.findByText('División')).toBeTruthy();
    expect(screen.queryByText('Filo')).toBeNull();
    expect(screen.getByText('Plantae')).toBeTruthy();
    expect(screen.getByText('Epíteto infraespecífico')).toBeTruthy();
    expect(screen.getByText('cana')).toBeTruthy();
  });

  it('sin nombre común usa el nombre científico como título, en cursiva', async () => {
    jest.mocked(getSpecies).mockResolvedValue({ ...AZULEJO, vernacularName: null });
    await render(<SpeciesDetailScreen taxonID="ave-1" />, {
      wrapper: (props) => <Providers role="visitor" {...props} />,
    });
    const title = await screen.findByRole('header', { name: 'Thraupis episcopus' });
    expect(title).toHaveStyle({ fontStyle: 'italic' });
    expect(screen.queryByText('Azulejo')).toBeNull();
  });

  it('muestra el identificador global como enlace si es una URL', async () => {
    jest.mocked(getSpecies).mockResolvedValue({
      ...AZULEJO,
      scientificNameID: 'https://www.gbif.org/species/2488361',
    });
    await render(<SpeciesDetailScreen taxonID="ave-1" />, {
      wrapper: (props) => <Providers role="visitor" {...props} />,
    });
    expect(await screen.findByText('Identificador global')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Abrir el identificador global de la especie' }),
    ).toBeTruthy();
    expect(screen.getByText('https://www.gbif.org/species/2488361')).toBeTruthy();
  });

  it('el visitante y el usuario registrado no ven editar ni eliminar', async () => {
    await renderDetail('visitor');
    expect(screen.queryByText('Editar ficha')).toBeNull();
    expect(screen.queryByText('Eliminar ficha')).toBeNull();
  });

  it('el usuario registrado tampoco los ve', async () => {
    await renderDetail('user');
    expect(screen.queryByText('Editar ficha')).toBeNull();
    expect(screen.queryByText('Eliminar ficha')).toBeNull();
  });

  it('el administrador ve editar y eliminar', async () => {
    await renderDetail('admin');
    expect(screen.getByText('Editar ficha')).toBeTruthy();
    // HU-9 bloqueada: sin DELETE en la API, el botón no se muestra.
    expect(screen.queryByText('Eliminar ficha')).toBeNull();
  });

  it('muestra el mensaje de no encontrada cuando la ficha no existe', async () => {
    const { ApiError } = jest.requireActual('@/lib/api');
    jest
      .mocked(getSpecies)
      .mockRejectedValue(
        new ApiError({ status: 404, kind: 'http', path: '/api/fichas-taxonomicas/x' }),
      );
    await render(<SpeciesDetailScreen taxonID="x" />, {
      wrapper: (props) => <Providers role="visitor" {...props} />,
    });
    expect(await screen.findByText('Esta ficha no existe o ya no está disponible.')).toBeTruthy();
  });
});
