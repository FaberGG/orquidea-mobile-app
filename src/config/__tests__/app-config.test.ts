import { type APP_CONFIG as AppConfig } from '../app-config';

describe('APP_CONFIG.legalSiteUrl', () => {
  const officialSite = 'https://orquidea-landing.vercel.app';

  afterEach(() => jest.restoreAllMocks());

  it.each<[string | undefined, string]>([
    [' https://orquidea.example/web/ ', 'https://orquidea.example/web'],
    [undefined, officialSite],
    ['   ', officialSite],
    ['http://orquidea.example', officialSite],
    ['https://orquidea.example/?preview=1', officialSite],
    ['https://orquidea.example/#privacidad', officialSite],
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
