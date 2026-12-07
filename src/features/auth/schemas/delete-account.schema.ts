import { z } from 'zod';

import { AUTH_MESSAGES } from '../constants';

/**
 * SCRUM-88: contraseña actual para eliminar la cuenta. No se recorta: los espacios pueden ser parte
 * de la contraseña. El servidor decide si es correcta.
 */
export const deleteAccountSchema = z.object({
  password: z.string().min(1, AUTH_MESSAGES.deleteAccountPasswordRequired),
});

export type DeleteAccountFormValues = z.infer<typeof deleteAccountSchema>;
