/**
 * Datos que otra feature guarda en el teléfono a nombre de un usuario (p. ej. la cola offline de
 * reportes de avistamiento) y que se pierden al eliminar su cuenta.
 */
export type AccountLocalDataSource = {
  /** Cuántos elementos sin enviar se perderán (para avisar antes de eliminar la cuenta). */
  countPending: (userId: string) => number;
  /** Borra los datos del usuario. */
  clear: (userId: string) => Promise<void>;
};

const sources = new Set<AccountLocalDataSource>();

/**
 * SCRUM-88: la feature dueña de los datos se registra aquí. `auth` no puede importarla (ella ya importa
 * `@/features/auth`), igual que la sesión se registra en `lib/api` con `setUnauthorizedHandler`.
 * Devuelve una función para anular el registro.
 */
export function registerAccountLocalData(source: AccountLocalDataSource): () => void {
  sources.add(source);
  return () => {
    sources.delete(source);
  };
}

/** Total de elementos sin enviar del usuario en todas las fuentes registradas. */
export function countPendingAccountData(userId: string): number {
  let total = 0;
  for (const source of sources) total += source.countPending(userId);
  return total;
}

/**
 * Borra los datos locales del usuario en todas las fuentes. Un fallo en una no impide las demás ni se
 * propaga: la cuenta ya se eliminó en el servidor y la app debe quedar sin sesión de todos modos.
 */
export async function clearAccountLocalData(userId: string): Promise<void> {
  const results = await Promise.allSettled([...sources].map((source) => source.clear(userId)));
  for (const result of results) {
    if (result.status === 'rejected') {
      console.warn('No se pudieron borrar datos locales de la cuenta eliminada.', result.reason);
    }
  }
}
