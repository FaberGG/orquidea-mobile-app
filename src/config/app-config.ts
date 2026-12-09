import { z } from 'zod';

const DEFAULT_LEGAL_SITE_URL = 'https://orquidea-landing.vercel.app';

const legalSite = z
  .url({ protocol: /^https$/ })
  .refine((url) => !/[?#]/.test(url))
  .safeParse(process.env.EXPO_PUBLIC_WEB_BASE_URL?.trim());

/** Configuración no secreta derivada, compartida por la infraestructura. */
export const APP_CONFIG = {
  /** Tiempo máximo de espera de una petición HTTP (red móvil inestable en el humedal). */
  requestTimeoutMs: 15_000,
  /** Sitio público oficial, con una URL HTTPS configurable para otros entornos. */
  legalSiteUrl: legalSite.success ? legalSite.data.replace(/\/+$/, '') : DEFAULT_LEGAL_SITE_URL,
} as const;
