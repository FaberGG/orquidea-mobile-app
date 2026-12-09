import { Platform } from 'react-native';

import type * as MapStyleAssets from './map-style-assets';

// Sistema de archivos en memoria: ruta → contenido (origen de la copia o texto escrito).
const mockDisk = new Map<string, string>();
const mockDownloadAsync = jest.fn(async () => undefined);

jest.mock('expo-asset', () => ({
  Asset: {
    fromModule: jest.fn((moduleId: unknown) => ({
      localUri: `file://cache/${String(moduleId)}`,
      downloadAsync: mockDownloadAsync,
    })),
  },
}));

jest.mock('expo-file-system', () => {
  const join = (parts: unknown[]) =>
    parts
      .map((part) => (typeof part === 'string' ? part : (part as { uri: string }).uri))
      .join('/');

  class MockFile {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = join(parts);
    }
    get exists() {
      return mockDisk.has(this.uri);
    }
    write(content: string) {
      mockDisk.set(this.uri, content);
    }
    copy = jest.fn(async (destination: MockFile) => {
      mockDisk.set(destination.uri, this.uri);
    });
  }

  class MockDirectory {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = join(parts);
    }
    get name() {
      return this.uri.split('/').pop() ?? '';
    }
    create() {}
    delete() {
      for (const path of [...mockDisk.keys()]) {
        if (path.startsWith(`${this.uri}/`)) mockDisk.delete(path);
      }
    }
    list() {
      const children = new Set<string>();
      for (const path of mockDisk.keys()) {
        if (!path.startsWith(`${this.uri}/`)) continue;
        const [child, ...rest] = path.slice(this.uri.length + 1).split('/');
        if (rest.length > 0) children.add(child);
      }
      return [...children].map((child) => new MockDirectory(this.uri, child));
    }
  }

  return { File: MockFile, Directory: MockDirectory, Paths: { document: { uri: 'file://doc' } } };
});

const FOLDER = 'file://doc/bundled-maps/estilo-1.0.0';

function loadModule(): typeof MapStyleAssets {
  let loaded: typeof MapStyleAssets | undefined;
  jest.isolateModules(() => {
    loaded = jest.requireActual<typeof MapStyleAssets>('./map-style-assets');
  });
  return loaded as typeof MapStyleAssets;
}

describe('getMapStyleAssetsUri (SCRUM-82 / SCRUM-84)', () => {
  beforeEach(() => {
    mockDisk.clear();
    mockDownloadAsync.mockClear();
    Platform.OS = 'android';
  });

  it('copia glyphs y sprites a documentos con la estructura que pide el estilo', async () => {
    const { getMapStyleAssetsUri } = loadModule();

    await expect(getMapStyleAssetsUri()).resolves.toBe(FOLDER);

    for (const path of [
      'glyphs/Nunito-Regular/0-255.pbf',
      'glyphs/Nunito-Regular/8192-8447.pbf',
      'glyphs/Nunito-Bold/0-255.pbf',
      'glyphs/Nunito-Bold/8192-8447.pbf',
      'sprite.png',
      'sprite@2x.png',
    ]) {
      expect(mockDisk.has(`${FOLDER}/${path}`)).toBe(true);
    }
    expect(JSON.parse(mockDisk.get(`${FOLDER}/sprite.json`) ?? '{}')).toHaveProperty('hospital');
    expect(JSON.parse(mockDisk.get(`${FOLDER}/sprite@2x.json`) ?? '{}')).toHaveProperty('park');
  });

  it('no vuelve a copiar si la versión ya está completa en el dispositivo', async () => {
    await loadModule().getMapStyleAssetsUri();
    mockDownloadAsync.mockClear();

    await expect(loadModule().getMapStyleAssetsUri()).resolves.toBe(FOLDER);
    expect(mockDownloadAsync).not.toHaveBeenCalled();
  });

  it('borra la versión anterior del estilo al copiar una nueva', async () => {
    mockDisk.set('file://doc/bundled-maps/estilo-0.9.0/sprite.png', 'viejo');

    await loadModule().getMapStyleAssetsUri();

    expect(mockDisk.has('file://doc/bundled-maps/estilo-0.9.0/sprite.png')).toBe(false);
  });

  it('en web falla (no hay sistema de archivos)', async () => {
    Platform.OS = 'web';

    await expect(loadModule().getMapStyleAssetsUri()).rejects.toThrow();
  });
});
