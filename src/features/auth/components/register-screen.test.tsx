import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { type ReactNode } from 'react';
import { Linking } from 'react-native';

import { ApiError } from '@/lib/api';

import { register } from '../api';
import { AUTH_LABELS, AUTH_MESSAGES } from '../constants';
import { RegisterScreen } from './register-screen';

jest.mock('expo-router', () => ({ router: { replace: jest.fn(), push: jest.fn() } }));
jest.mock('../api', () => ({ register: jest.fn() }));
jest.mock('@/config', () => {
  const webBaseUrl = process.env.EXPO_PUBLIC_WEB_BASE_URL;
  delete process.env.EXPO_PUBLIC_WEB_BASE_URL;
  try {
    return jest.requireActual('@/config');
  } finally {
    if (webBaseUrl !== undefined) process.env.EXPO_PUBLIC_WEB_BASE_URL = webBaseUrl;
  }
});

const mockedRegister = jest.mocked(register);
const LEGAL_SITE_URL = 'https://orquidea-landing.vercel.app';
let queryClient: QueryClient;

function Providers({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

type FormInput = {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: boolean;
};

const VALID: Required<FormInput> = {
  firstName: 'María',
  lastName: 'Solarte',
  email: 'maria@orquidea.local',
  password: 'Clave123',
  confirmPassword: 'Clave123',
  acceptTerms: true,
};

async function fillAndSubmit(input: FormInput) {
  const values = { ...VALID, ...input };
  await fireEvent.changeText(screen.getByLabelText(AUTH_LABELS.firstNameLabel), values.firstName);
  await fireEvent.changeText(screen.getByLabelText(AUTH_LABELS.lastNameLabel), values.lastName);
  await fireEvent.changeText(screen.getByLabelText(AUTH_LABELS.emailLabel), values.email);
  await fireEvent.changeText(screen.getByLabelText(AUTH_LABELS.passwordLabel), values.password);
  await fireEvent.changeText(
    screen.getByLabelText(AUTH_LABELS.confirmPasswordLabel),
    values.confirmPassword,
  );
  if (values.acceptTerms) await fireEvent.press(screen.getByRole('checkbox'));
  await fireEvent.press(screen.getByText(AUTH_LABELS.registerButton));
}

describe('RegisterScreen (HU-2)', () => {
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

  it('CA1: crea la cuenta sin configurar una URL legal y vuelve al login', async () => {
    mockedRegister.mockResolvedValue(undefined);
    await render(<RegisterScreen />, { wrapper: Providers });

    expect(screen.getByRole('button', { name: AUTH_LABELS.registerButton })).toBeEnabled();
    await fillAndSubmit({});

    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith({
        pathname: '/login',
        params: { registered: 'true' },
      }),
    );
    expect(mockedRegister).toHaveBeenCalledWith({
      firstName: 'María',
      lastName: 'Solarte',
      email: 'maria@orquidea.local',
      password: 'Clave123',
    });
  });

  it('CA2: con un correo ya registrado muestra "Este correo ya está registrado."', async () => {
    mockedRegister.mockRejectedValue(
      new ApiError({ status: 409, kind: 'http', path: '/api/autenticacion/registro' }),
    );
    await render(<RegisterScreen />, { wrapper: Providers });

    await fillAndSubmit({});

    expect(await screen.findByText(AUTH_MESSAGES.emailAlreadyRegistered)).toBeTruthy();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('CA3: con campos vacíos muestra "Todos los campos son obligatorios." sin llamar a la API', async () => {
    await render(<RegisterScreen />, { wrapper: Providers });

    await fillAndSubmit({ lastName: '' });

    expect(await screen.findByText(AUTH_MESSAGES.registerRequiredFields)).toBeTruthy();
    expect(mockedRegister).not.toHaveBeenCalled();
  });

  it('CA4: con un correo inválido muestra "Ingresa un correo electrónico válido."', async () => {
    await render(<RegisterScreen />, { wrapper: Providers });

    await fillAndSubmit({ email: 'maria@' });

    expect(await screen.findByText(AUTH_MESSAGES.invalidEmail)).toBeTruthy();
    expect(mockedRegister).not.toHaveBeenCalled();
  });

  it('pide aceptar los términos y la política antes de registrar', async () => {
    await render(<RegisterScreen />, { wrapper: Providers });

    await fillAndSubmit({ acceptTerms: false });

    expect(await screen.findByText(AUTH_MESSAGES.termsNotAccepted)).toBeTruthy();
    expect(mockedRegister).not.toHaveBeenCalled();
  });

  it('abre los documentos oficiales por defecto sin marcar la casilla', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await render(<RegisterScreen />, { wrapper: Providers });

    await fireEvent.press(screen.getByRole('link', { name: AUTH_LABELS.privacyPolicy }));
    await fireEvent.press(screen.getByRole('link', { name: AUTH_LABELS.termsAndConditions }));

    expect(openURL.mock.calls).toEqual([
      [`${LEGAL_SITE_URL}/privacidad`],
      [`${LEGAL_SITE_URL}/terminos`],
    ]);
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('avisa si el navegador no abre el enlace y permite reintentar', async () => {
    const openURL = jest
      .spyOn(Linking, 'openURL')
      .mockRejectedValueOnce(new Error('Navegador no disponible'))
      .mockResolvedValue(undefined);
    await render(<RegisterScreen />, { wrapper: Providers });

    const terms = screen.getByRole('link', { name: AUTH_LABELS.termsAndConditions });
    await fireEvent.press(terms);
    expect(await screen.findByText(AUTH_LABELS.legalLinkError)).toBeTruthy();
    expect(screen.getByRole('button', { name: AUTH_LABELS.registerButton })).toBeEnabled();
    expect(screen.getByRole('checkbox')).not.toBeChecked();

    await fireEvent.press(terms);
    expect(openURL).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(AUTH_LABELS.legalLinkError)).toBeNull();
  });

  it('"Iniciar sesión" vuelve al login', async () => {
    await render(<RegisterScreen />, { wrapper: Providers });

    await fireEvent.press(screen.getByText(AUTH_LABELS.loginLink));

    expect(router.replace).toHaveBeenCalledWith('/login');
  });
});
