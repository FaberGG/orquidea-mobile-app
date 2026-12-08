import { z } from 'zod';

const legalSite = z
  .url({ protocol: /^https$/ })
  .refine((url) => !/[?#]/.test(url))
  .safeParse(process.env.EXPO_PUBLIC_WEB_BASE_URL?.trim());

/** Configuración no secreta derivada, compartida por la infraestructura. */
export const APP_CONFIG = {
  /** Tiempo máximo de espera de una petición HTTP (red móvil inestable en el humedal). */
  requestTimeoutMs: 15_000,
  /** Base del sitio público. Puede incluir la ruta de un proyecto de GitHub Pages. */
  legalSiteUrl: legalSite.success ? legalSite.data.replace(/\/+$/, '') : null,
} as const;
