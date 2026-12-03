import { apiClient, uploadMultipart } from '@/lib/api';

import { type SpeciesPhoto } from '../schemas/species-form.schema';
import { type Species, type SpeciesInput, type SpeciesSync } from '../types';
import { toSpecies, toSpeciesFields, toSpeciesFormData, toSpeciesSync } from './species.mappers';

const SPECIES_PATH = '/api/fichas-taxonomicas';

/** Ruta de una ficha. La API llama `{id}` al `taxonID`. */
const speciesPath = (taxonID: string) => `${SPECIES_PATH}/${encodeURIComponent(taxonID)}`;

/**
 * HU-21: `GET /api/fichas-taxonomicas/sincronizacion?modificadoDesde=`. Público (sin token).
 *
 * Sin `modifiedSince` trae todas las fichas (`complete`); con el `syncedAt` de la respuesta anterior, solo las
 * creadas o modificadas y los ids eliminados. La app lee siempre de esta copia, también en línea, así que no
 * usa el listado paginado `GET /api/fichas-taxonomicas`. `400` = cursor inválido.
 */
export async function syncSpecies(modifiedSince?: string | null): Promise<SpeciesSync> {
  const response = await apiClient.get<unknown>(`${SPECIES_PATH}/sincronizacion`, {
    query: { modificadoDesde: modifiedSince ?? undefined },
    authenticated: false,
  });
  return toSpeciesSync(response);
}

/**
 * HU-10 (detalle): `GET /api/fichas-taxonomicas/{id}`, donde `{id}` es el `taxonID` de la ficha. `404` = la
 * ficha no existe.
 */
export async function getSpecies(
  taxonID: string,
  options: { signal?: AbortSignal; timeoutMs?: number } = {},
): Promise<Species> {
  const response = await apiClient.get<unknown>(speciesPath(taxonID), {
    authenticated: false,
    signal: options.signal,
    timeoutMs: options.timeoutMs,
  });
  return toSpecies(response);
}

/** HU-11: descarga el PNG original; el backend exige permisos administrativos. */
export async function getSpeciesQr(taxonID: string, signal?: AbortSignal): Promise<Uint8Array> {
  const data = await apiClient.getBinary(`${speciesPath(taxonID)}/qr`, {
    accept: 'image/png, application/json',
    signal,
  });
  const bytes = new Uint8Array(data);
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (!signature.every((byte, index) => bytes[index] === byte)) {
    throw new Error('La respuesta de descarga no es una imagen PNG.');
  }
  return bytes;
}

/** Resultado de crear: si alguna foto adicional no se subió, la ficha ya existe y quedan pendientes. */
export type CreateSpeciesResult = {
  species: Species;
  /** Fotos que no se subieron (la que falló y las siguientes). Vacío si todo se guardó. */
  pendingPhotos: SpeciesPhoto[];
};

/**
 * HU-7 (v2.0, SCRUM-47; contrato inferido en docs/api/fichas-varias-fotos.md).
 *
 * `uploadMultipart` (subida nativa de Expo) envía un archivo por petición, así que la ficha se crea con la
 * primera foto en el campo `fotos` y el resto se agrega en orden con `POST /{id}/fotos`. Si una foto
 * adicional falla, la ficha ya existe: se devuelve con las fotos pendientes en lugar de lanzar el error, para
 * no reintentar la creación (respondería `409` por nombre científico duplicado).
 * `409` = nombre científico duplicado; `413` = foto grande.
 */
export async function createSpecies(input: SpeciesInput): Promise<CreateSpeciesResult> {
  const [principal, ...others] = input.newPhotos;
  if (!principal) throw new Error('Crear una ficha requiere al menos una foto.');

  let species = toSpecies(
    await uploadMultipart(
      'POST',
      SPECIES_PATH,
      toSpeciesFields(input),
      { uri: principal.uri, mimeType: principal.mimeType },
      'fotos',
    ),
  );
  for (const [index, photo] of others.entries()) {
    try {
      species = await addSpeciesPhoto(species.taxonID, photo);
    } catch {
      return { species, pendingPhotos: others.slice(index) };
    }
  }
  return { species, pendingPhotos: [] };
}

/**
 * HU-7 v2.0: `POST /api/fichas-taxonomicas/{id}/fotos` (`multipart/form-data`, campo `foto`), como en los
 * componentes del humedal. Agrega la foto al final y devuelve la ficha. `409` = ya tiene 10 fotos.
 */
export async function addSpeciesPhoto(taxonID: string, photo: SpeciesPhoto): Promise<Species> {
  return toSpecies(
    await uploadMultipart(
      'POST',
      `${speciesPath(taxonID)}/fotos`,
      {},
      { uri: photo.uri, mimeType: photo.mimeType },
      'foto',
    ),
  );
}

/** HU-7 v2.0: `DELETE /api/fichas-taxonomicas/{id}/fotos/{idFoto}`. `409` = es la única foto. */
export async function deleteSpeciesPhoto(taxonID: string, photoId: string): Promise<void> {
  await apiClient.delete<unknown>(`${speciesPath(taxonID)}/fotos/${encodeURIComponent(photoId)}`);
}

export type SaveSpeciesProgress = {
  /** Una foto guardada ya se quitó en el servidor. */
  onPhotoRemoved?: (photoId: string) => void;
  /** Una foto nueva ya se subió. */
  onPhotoAdded?: (photo: SpeciesPhoto) => void;
};

/**
 * HU-8 (GUARDAR CAMBIOS). La API recibe el texto y cada foto por separado, así que se aplican en orden:
 * texto (`PUT`, sin archivos) y luego cambios de fotos. Si se reemplazan todas las fotos existentes, se
 * mantiene siempre al menos una en el servidor (el backend no permite quedar temporalmente sin fotos).
 * Si un paso falla, los anteriores ya quedaron guardados: `progress` avisa cuáles, para no repetirlos al
 * reintentar. Al final se vuelve a leer la ficha para mostrar su estado real.
 */
export async function updateSpecies(
  taxonID: string,
  input: SpeciesInput,
  progress: SaveSpeciesProgress = {},
): Promise<Species> {
  const updated = toSpecies(
    await apiClient.put<unknown>(speciesPath(taxonID), { formData: toSpeciesFormData(input) }),
  );

  const removablePhotoIds = updated.photos
    .map((photo) => photo.id)
    .filter((photoId): photoId is string => photoId !== null);
  const photosToRemove = removablePhotoIds.filter((photoId) =>
    input.removedPhotoIds.includes(photoId),
  );
  const remainingAfterRemovals = updated.photos.length - photosToRemove.length;
  const photosToAdd = [...input.newPhotos];

  const removePhoto = async (photoId: string) => {
    await deleteSpeciesPhoto(taxonID, photoId);
    progress.onPhotoRemoved?.(photoId);
  };
  const addPhoto = async (photo: SpeciesPhoto) => {
    await addSpeciesPhoto(taxonID, photo);
    progress.onPhotoAdded?.(photo);
  };

  if (remainingAfterRemovals === 0 && photosToRemove.length > 0) {
    const replacement = photosToAdd.shift();
    if (!replacement) {
      throw new Error('No se puede quitar la única foto de una ficha sin agregar otra.');
    }
    if (updated.photos.length === 10) {
      for (const photoId of photosToRemove.slice(0, -1)) {
        await removePhoto(photoId);
      }
      await addPhoto(replacement);
      await removePhoto(photosToRemove[photosToRemove.length - 1]);
    } else {
      await addPhoto(replacement);
      for (const photoId of photosToRemove) {
        await removePhoto(photoId);
      }
    }
  } else {
    for (const photoId of photosToRemove) {
      await removePhoto(photoId);
    }
  }
  for (const photo of photosToAdd) {
    await addPhoto(photo);
  }
  return getSpecies(taxonID);
}
