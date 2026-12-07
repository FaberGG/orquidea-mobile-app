import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';

import { useToast } from '@/components/feedback/toast';
import { isApiError } from '@/lib/api';

import { deleteAccount } from '../api';
import { AUTH_MESSAGES } from '../constants';
import { useSession } from './use-session';
import { clearAccountLocalData } from '../utils/account-local-data';

export type DeleteAccountVariables = {
  /** Usuario de la sesión: se guarda antes de cerrarla para borrar sus datos locales. */
  userId: string;
  password: string;
};

/**
 * SCRUM-88: elimina la cuenta propia (`DELETE /api/autenticacion/yo`).
 * - `204`: cierra la sesión (token, usuario guardado y caché de `/yo`), borra los datos locales del
 *   usuario (cola offline de reportes), vuelve al inicio como visitante y avisa "Tu cuenta fue eliminada.".
 * - `400`/`409`: la sesión sigue; la pantalla muestra el mensaje y deja reintentar.
 * - `401`: el cliente ya cerró la sesión (token vencido); se va al login.
 */
export function useDeleteAccount() {
  const { signOut } = useSession();
  const { show } = useToast();

  return useMutation({
    mutationFn: ({ password }: DeleteAccountVariables) => deleteAccount({ password }),
    onSuccess: async (_data, { userId }) => {
      await signOut();
      await clearAccountLocalData(userId);
      router.replace('/');
      show(AUTH_MESSAGES.accountDeleted, 'success');
    },
    onError: (error) => {
      if (isApiError(error) && error.status === 401) router.replace('/login');
    },
  });
}
