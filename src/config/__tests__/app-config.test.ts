import { type APP_CONFIG as AppConfig } from '../app-config';

describe('APP_CONFIG.legalSiteUrl', () => {
  afterEach(() => jest.restoreAllMocks());

  it.each<[string | undefined, string | null]>([
    [' https://orquidea.example/web/ ', 'https://orquidea.example/web'],
    [undefined, null],
    ['http://orquidea.example', null],
    ['https://orquidea.example/?preview=1', null],
    ['https://orquidea.example/#privacidad', null],
  ])('lee y valida EXPO_PUBLIC_WEB_BASE_URL (%s)', (baseUrl, expected) => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      EXPO_PUBLIC_WEB_BASE_URL: baseUrl,
    });

    jest.isolateModules(() => {
      const { APP_CONFIG } = jest.requireActual<{ APP_CONFIG: typeof AppConfig }>('../app-config');
      expect(APP_CONFIG.legalSiteUrl).toBe(expected);
    });
  });
});
