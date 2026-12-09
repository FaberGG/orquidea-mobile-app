import { AUTH_MESSAGES } from '../constants';
import { deleteAccountSchema } from './delete-account.schema';

describe('deleteAccountSchema (SCRUM-88)', () => {
  it('acepta la contraseña tal como se escribió, sin recortarla', () => {
    expect(deleteAccountSchema.parse({ password: ' clave ' })).toEqual({ password: ' clave ' });
  });

  it('muestra "La contraseña es obligatoria." si el campo está vacío', () => {
    const result = deleteAccountSchema.safeParse({ password: '' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(AUTH_MESSAGES.deleteAccountPasswordRequired);
  });
});
