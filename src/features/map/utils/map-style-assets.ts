import { Asset } from 'expo-asset';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import GLYPHS_BOLD_GENERAL from '@/assets/maps/estilo/glyphs/Nunito-Bold/0-255.pbf';
import GLYPHS_BOLD_PUNCTUATION from '@/assets/maps/estilo/glyphs/Nunito-Bold/8192-8447.pbf';
import GLYPHS_REGULAR_GENERAL from '@/assets/maps/estilo/glyphs/Nunito-Regular/0-255.pbf';
import GLYPHS_REGULAR_PUNCTUATION from '@/assets/maps/estilo/glyphs/Nunito-Regular/8192-8447.pbf';
import SPRITE_INDEX from '@/assets/maps/estilo/sprite.json';
import SPRITE_INDEX_2X from '@/assets/maps/estilo/sprite-2x.json';
import MAP_STYLE from '@/assets/maps/estilo/style.json';

/**
 * SCRUM-82 / SCRUM-84: glyphs (letra Nunito) y sprites (íconos) del estilo propio del mapa, empaquetados en la
 * app. MapLibre los pide por URL, así que se copian a `documents/bundled-maps/estilo-<versión>/` con la misma
 * estructura que espera el estilo:
 *
 * - `glyphs/<fuente>/<rango>.pbf`
 * - `sprite.json`, `sprite.png`, `sprite@2x.json`, `sprite@2x.png`
 *
 * En la app el sprite de alta resolución se llama `sprite-2x.*`: Metro trata el sufijo `@2x` como variante de
 * densidad de `sprite.png` y no deja pedirlo directo. Al copiarlo se le pone el nombre `sprite@2x.*` que pide
 * MapLibre.
 *
 * Metro no permite `require` con comodines: cada archivo se lista aquí. Los `.json` del sprite los carga Metro
 * como módulos, así que se escriben con su contenido; el resto se copia como asset (igual que el PMTiles).
 */
const STYLE_DIRECTORY = 'bundled-maps';
const STYLE_FOLDER_PREFIX = 'estilo-';

/** Versión del estilo (`metadata` de `style.json`): al cambiarla se copia de nuevo y se borra la anterior. */
export const MAP_STYLE_VERSION: string = MAP_STYLE.metadata['orquidea:version'];

const BINARY_FILES: { path: string[]; asset: number }[] = [
  { path: ['glyphs', 'Nunito-Regular', '0-255.pbf'], asset: GLYPHS_REGULAR_GENERAL },
  { path: ['glyphs', 'Nunito-Regular', '8192-8447.pbf'], asset: GLYPHS_REGULAR_PUNCTUATION },
  { path: ['glyphs', 'Nunito-Bold', '0-255.pbf'], asset: GLYPHS_BOLD_GENERAL },
  { path: ['glyphs', 'Nunito-Bold', '8192-8447.pbf'], asset: GLYPHS_BOLD_PUNCTUATION },
  { path: ['sprite.png'], asset: require('@/assets/maps/estilo/sprite.png') as number },
  { path: ['sprite@2x.png'], asset: require('@/assets/maps/estilo/sprite-2x.png') as number },
];

const JSON_FILES: { path: string[]; content: unknown }[] = [
  { path: ['sprite.json'], content: SPRITE_INDEX },
  { path: ['sprite@2x.json'], content: SPRITE_INDEX_2X },
];

/** Marca que se escribe al final: si existe, la copia está completa. */
const READY_MARKER = '.listo';

let pendingUri: Promise<string> | null = null;

/**
 * Carpeta `file:///…/estilo-<versión>` con los glyphs y sprites del estilo, lista para `glyphs` y `sprite`.
 * Se prepara una sola vez por sesión (y una sola vez por versión del estilo en el dispositivo).
 */
export function getMapStyleAssetsUri(): Promise<string> {
  pendingUri ??= copyStyleAssetsToDocuments().catch((error: unknown) => {
    pendingUri = null;
    throw error;
  });
  return pendingUri;
}

async function copyStyleAssetsToDocuments(): Promise<string> {
  if (Platform.OS === 'web') {
    throw new Error('El estilo del mapa offline no está disponible en web.');
  }

  const root = new Directory(Paths.document, STYLE_DIRECTORY);
  root.create({ intermediates: true, idempotent: true });
  const folderName = `${STYLE_FOLDER_PREFIX}${MAP_STYLE_VERSION}`;
  const folder = new Directory(root, folderName);
  if (new File(folder, READY_MARKER).exists) return trimSlash(folder.uri);

  // Versión nueva o copia a medias: se borran las carpetas del estilo y se copia todo otra vez.
  for (const entry of root.list()) {
    if (entry instanceof Directory && entry.name.startsWith(STYLE_FOLDER_PREFIX)) entry.delete();
  }
  folder.create({ intermediates: true, idempotent: true });

  for (const { path, asset: moduleId } of BINARY_FILES) {
    const asset = Asset.fromModule(moduleId);
    await asset.downloadAsync();
    if (!asset.localUri) throw new Error(`No se encontró ${path.join('/')} dentro de la app.`);
    const target = fileIn(folder, path);
    await new File(asset.localUri).copy(target);
  }
  for (const { path, content } of JSON_FILES) {
    fileIn(folder, path).write(JSON.stringify(content));
  }

  new File(folder, READY_MARKER).write(MAP_STYLE_VERSION);
  return trimSlash(folder.uri);
}

function fileIn(folder: Directory, path: string[]): File {
  const name = path[path.length - 1];
  const parents = path.slice(0, -1);
  let directory = folder;
  for (const part of parents) {
    directory = new Directory(directory, part);
    directory.create({ intermediates: true, idempotent: true });
  }
  return new File(directory, name);
}

/** `Directory.uri` puede terminar en `/`; el estilo agrega `/glyphs/…` y `/sprite`. */
function trimSlash(uri: string): string {
  return uri.endsWith('/') ? uri.slice(0, -1) : uri;
}
