import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { Linking } from 'react-native';

import { APP_CONFIG } from '@/config';
import { ApiError, handleForbidden } from '@/lib/api';
// El cliente HTTP lo llama ante un 401; la prueba lo invoca a mano porque `../api` está simulado.
import { handleUnauthorized } from '@/lib/api/auth-interceptor';
import { clearToken, deleteSecureItem, getToken } from '@/lib/storage';
import { RoleProvider } from '@/permissions';

import { deleteAccount, getMe } from '../api';
import { AUTH_LABELS, AUTH_MESSAGES, authKeys } from '../constants';
import { useSession } from '../hooks';
import { type User } from '../types';
import { AccountScreen } from './account-screen';
import { SessionProvider } from './session-provider';
import { registerAccountLocalData } from '../utils/account-local-data';

jest.mock('expo-router', () => ({ router: { replace: jest.fn(), push: jest.fn() } }));
jest.mock('@/lib/storage', () => ({
  getToken: jest.fn(),
  saveToken: jest.fn(),
  clearToken: jest.fn(),
  deleteSecureItem: jest.fn(),
}));
jest.mock('../api', () => ({ getMe: jest.fn(), deleteAccount: jest.fn() }));

const SUPERADMIN: User = {
  id: '1',
  firstName: 'María',
  lastName: 'Solarte',
  email: 'maria@orquidea.local',
  role: 'superadmin',
};

let queryClient: QueryClient;
let applyConfirmedRole: ReturnType<typeof useSession>['applyConfirmedRole'];

function SessionProbe() {
  const confirmedRoleAction = useSession().applyConfirmedRole;
  useEffect(() => {
    applyConfirmedRole = confirmedRoleAction;
  }, [confirmedRoleAction]);
  return null;
}

/** Conecta el rol de la sesión con los permisos, como hace AppProviders. */
function RoleFromSession({ children }: { children: ReactNode }) {
  const { role } = useSession();
  return <RoleProvider role={role}>{children}</RoleProvider>;
}

function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <RoleFromSession>{children}</RoleFromSession>
      </SessionProvider>
    </QueryClientProvider>
  );
}

async function renderAccount(user: User | null) {
  jest
    .mocked(getToken)
    .mockResolvedValue(user ? { token: 'jwt', expiresAt: Date.now() + 60_000 } : null);
  if (user) jest.mocked(getMe).mockResolvedValue(user);
  await render(
    <>
      <AccountScreen />
      <SessionProbe />
    </>,
    { wrapper: Providers },
  );
  await waitFor(() => expect(queryClient.getQueryState(authKeys.me())?.status).toBe('success'));
}

describe('AccountScreen (HU-3)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false, gcTime: Infinity },
        mutations: { gcTime: Infinity },
      },
    });
  });

  afterEach(() => {
    queryClient.clear();
    jest.restoreAllMocks();
  });

  it('al visitante le ofrece iniciar sesión o registrarse', async () => {
    await renderAccount(null);

    expect(screen.getByText(AUTH_LABELS.loginButtonGuest)).toBeTruthy();
    expect(screen.queryByText(AUTH_LABELS.logoutButton)).toBeNull();
  });

  it('con sesión muestra los datos del usuario y su rol', async () => {
    await renderAccount(SUPERADMIN);

    expect(await screen.findByText('María Solarte')).toBeTruthy();
    expect(screen.getByText('Rol: Superadministrador')).toBeTruthy();
  });

  it('ofrece los cuatro enlaces del sitio también a visitantes', async () => {
    const siteUrl = 'https://orquidea.example/web';
    jest.replaceProperty(APP_CONFIG, 'legalSiteUrl', siteUrl);
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await renderAccount(null);

    for (const name of [
      AUTH_LABELS.privacyPolicy,
      AUTH_LABELS.termsAndConditions,
      AUTH_LABELS.support,
      AUTH_LABELS.deleteAccountInformation,
    ]) {
      await fireEvent.press(screen.getByRole('link', { name }));
    }

    expect(openURL.mock.calls).toEqual([
      [`${siteUrl}/privacidad`],
      [`${siteUrl}/terminos`],
      [`${siteUrl}/soporte`],
      [`${siteUrl}/eliminar-cuenta`],
    ]);
  });

  it('muestra el rol de un usuario registrado', async () => {
    await renderAccount({ ...SUPERADMIN, role: 'user' });

    expect(await screen.findByText('Rol: Usuario registrado')).toBeTruthy();
  });

  it('CA1: CERRAR SESIÓN borra el token, deja la sesión como visitante y va al inicio', async () => {
    await renderAccount(SUPERADMIN);
    queryClient.setQueryData(['species', 'list', 'bird'], ['dato del rol anterior']);

    await fireEvent.press(await screen.findByText(AUTH_LABELS.logoutButton));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/'));
    expect(clearToken).toHaveBeenCalled();
    expect(queryClient.getQueryData(authKeys.me())).toBeNull();
    expect(queryClient.getQueryData(['species', 'list', 'bird'])).toBeUndefined();
    expect(await screen.findByText(AUTH_LABELS.loginButtonGuest)).toBeTruthy();
  });

  it('refresca el rol después de un 403 y elimina la caché del rol anterior', async () => {
    await renderAccount(SUPERADMIN);
    queryClient.setQueryData(['admins', 'list'], [{ id: 'privado' }]);
    jest.mocked(getMe).mockResolvedValue({ ...SUPERADMIN, role: 'user' });

    await act(async () => handleForbidden());

    expect(await screen.findByText('Rol: Usuario registrado')).toBeTruthy();
    expect(queryClient.getQueryData(['admins', 'list'])).toBeUndefined();
  });

  it('aplica el rol confirmado por la revocación sin otra consulta de red', async () => {
    await renderAccount(SUPERADMIN);
    queryClient.setQueryData(['admins', 'list'], [{ id: 'privado' }]);

    await act(async () => applyConfirmedRole('user'));

    expect(await screen.findByText('Rol: Usuario registrado')).toBeTruthy();
    expect(queryClient.getQueryData(['admins', 'list'])).toBeUndefined();
    expect(getMe).toHaveBeenCalledTimes(1);
  });

  it('ignora una consulta de rol que termina después de cerrar sesión', async () => {
    await renderAccount(SUPERADMIN);
    let resolveRefresh!: (user: User) => void;
    jest.mocked(getMe).mockImplementation(
      () =>
        new Promise<User>((resolve) => {
          resolveRefresh = resolve;
        }),
    );

    const pendingRefresh = handleForbidden();
    await waitFor(() => expect(getMe).toHaveBeenCalledTimes(2));
    await fireEvent.press(await screen.findByText(AUTH_LABELS.logoutButton));
    await waitFor(() => expect(queryClient.getQueryData(authKeys.me())).toBeNull());

    await act(async () => {
      resolveRefresh(SUPERADMIN);
      await pendingRefresh;
    });

    expect(queryClient.getQueryData(authKeys.me())).toBeNull();
    expect(await screen.findByText(AUTH_LABELS.loginButtonGuest)).toBeTruthy();
  });
});

describe('AccountScreen: eliminar cuenta (SCRUM-88)', () => {
  const deletePath = '/api/autenticacion/yo';
  let unregisterLocalData: (() => void) | undefined;

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false, gcTime: Infinity },
        mutations: { retry: false, gcTime: Infinity },
      },
    });
  });

  afterEach(() => {
    unregisterLocalData?.();
    unregisterLocalData = undefined;
    queryClient.clear();
  });

  /** El botón de confirmar del diálogo (el de la pantalla es el primero). */
  const confirmButton = () =>
    screen.getAllByRole('button', { name: AUTH_LABELS.deleteAccountButton })[1];

  async function openDialogAndType(password: string) {
    await fireEvent.press(await screen.findByText(AUTH_LABELS.deleteAccountButton));
    expect(screen.getByText(AUTH_LABELS.deleteAccountTitle)).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText(AUTH_LABELS.currentPasswordLabel), password);
  }

  it('pide confirmación y deshabilita ELIMINAR CUENTA mientras la contraseña está vacía', async () => {
    await renderAccount(SUPERADMIN);

    await fireEvent.press(await screen.findByText(AUTH_LABELS.deleteAccountButton));

    expect(screen.getByText(AUTH_LABELS.deleteAccountDescription)).toBeTruthy();
    expect(confirmButton()).toBeDisabled();
    await fireEvent.changeText(screen.getByLabelText(AUTH_LABELS.currentPasswordLabel), 'x');
    expect(confirmButton()).toBeEnabled();
  });

  it('avisa cuántos reportes sin enviar se perderán', async () => {
    unregisterLocalData = registerAccountLocalData({
      countPending: (id) => (id === SUPERADMIN.id ? 2 : 0),
      clear: jest.fn(),
    });
    await renderAccount(SUPERADMIN);

    await fireEvent.press(await screen.findByText(AUTH_LABELS.deleteAccountButton));

    expect(screen.getByText('Tienes 2 reportes sin enviar; se perderán.')).toBeTruthy();
  });

  it('con la contraseña incorrecta muestra el error y la sesión sigue activa', async () => {
    jest.mocked(deleteAccount).mockRejectedValue(
      new ApiError({
        status: 400,
        kind: 'http',
        path: deletePath,
        serverMessage: AUTH_MESSAGES.wrongPassword,
      }),
    );
    await renderAccount(SUPERADMIN);

    await openDialogAndType('equivocada');
    await fireEvent.press(confirmButton());

    expect(await screen.findByText(AUTH_MESSAGES.wrongPassword)).toBeTruthy();
    expect(deleteAccount).toHaveBeenCalledWith({ password: 'equivocada' });
    expect(clearToken).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(authKeys.me())).toEqual(SUPERADMIN);
    expect(screen.getByText(AUTH_LABELS.deleteAccountTitle)).toBeTruthy();
  });

  it('el único superadministrador ve el mensaje del 409 y conserva la sesión', async () => {
    jest.mocked(deleteAccount).mockRejectedValue(
      new ApiError({
        status: 409,
        kind: 'http',
        path: deletePath,
        serverMessage: AUTH_MESSAGES.lastSuperadmin,
      }),
    );
    await renderAccount(SUPERADMIN);

    await openDialogAndType('correcta');
    await fireEvent.press(confirmButton());

    expect(await screen.findByText(AUTH_MESSAGES.lastSuperadmin)).toBeTruthy();
    expect(clearToken).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(authKeys.me())).toEqual(SUPERADMIN);
  });

  it('al eliminarla cierra la sesión, borra los datos guardados y vuelve al inicio', async () => {
    const clearLocal = jest.fn().mockResolvedValue(undefined);
    unregisterLocalData = registerAccountLocalData({ countPending: () => 0, clear: clearLocal });
    jest.mocked(deleteAccount).mockResolvedValue(undefined);
    await renderAccount({ ...SUPERADMIN, role: 'user' });
    queryClient.setQueryData(['sightings', 'pending'], ['dato de la cuenta']);

    await openDialogAndType('correcta');
    await fireEvent.press(confirmButton());

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/'));
    expect(clearToken).toHaveBeenCalled();
    expect(deleteSecureItem).toHaveBeenCalledWith('orquidea.session-user');
    expect(clearLocal).toHaveBeenCalledWith(SUPERADMIN.id);
    expect(queryClient.getQueryData(authKeys.me())).toBeNull();
    expect(await screen.findByText(AUTH_LABELS.loginButtonGuest)).toBeTruthy();
    expect(screen.queryByText(AUTH_LABELS.deleteAccountTitle)).toBeNull();
  });

  it('con la sesión vencida (401) va al login', async () => {
    jest.mocked(deleteAccount).mockImplementation(async () => {
      await handleUnauthorized();
      throw new ApiError({ status: 401, kind: 'http', path: deletePath });
    });
    await renderAccount(SUPERADMIN);

    await openDialogAndType('correcta');
    await fireEvent.press(confirmButton());

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/login'));
    expect(queryClient.getQueryData(authKeys.me())).toBeNull();
  });
});
