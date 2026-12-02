import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { ThemeProvider } from 'expo-router';
import { type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { ToastProvider } from '@/components/feedback/toast';
import { SessionProvider, useSession } from '@/features/auth';
import { OfflineMapPreload } from '@/features/map';
import {
  configureOfflineQueries,
  ConnectivityNotice,
  OfflineSync,
  watchBackendReachability,
} from '@/features/offline';
import { SightingQueueSync } from '@/features/sightings';
import { connectOnlineManager, queryPersistOptions } from '@/lib/offline';
import { connectFocusManager, queryClient } from '@/lib/query';
import { RoleProvider } from '@/permissions';

import { darkNavigationTheme, lightNavigationTheme } from './navigation-theme';

// HU-21 (ADR-0017): las queries sin red quedan en pausa y las fuentes offline se guardan en el dispositivo.
connectOnlineManager();
connectFocusManager();
configureOfflineQueries(queryClient);
// HU-21: un fallo por red o tiempo agotado cuenta como "sin conexión" en la interfaz aunque haya red.
watchBackendReachability(queryClient);

type AppProvidersProps = {
  children: ReactNode;
};

/** Conecta el rol de la sesión con `@/permissions` sin que estos dependan de `features/auth`. */
function SessionRoleProvider({ children }: AppProvidersProps) {
  const { role } = useSession();
  return <RoleProvider role={role}>{children}</RoleProvider>;
}

/** Providers globales de la app, en el orden de src/providers/README.md. */
export function AppProviders({ children }: AppProvidersProps) {
  const colorScheme = useColorScheme();

  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={queryPersistOptions}>
      <ToastProvider>
        <OfflineSync />
        {/* SCRUM-85: copia el mapa base offline (PMTiles) al abrir la app, no al abrir el mapa. */}
        <OfflineMapPreload />
        {/* HU-21: avisos generales "Sin conexión" / "Conexión restablecida" / "Contenido actualizado". */}
        <ConnectivityNotice />
        <SessionProvider>
          {/* HU-22: envía los reportes guardados sin conexión al volver la señal (necesita la sesión). */}
          <SightingQueueSync />
          <SessionRoleProvider>
            <ThemeProvider
              value={colorScheme === 'dark' ? darkNavigationTheme : lightNavigationTheme}>
              {children}
            </ThemeProvider>
          </SessionRoleProvider>
        </SessionProvider>
      </ToastProvider>
    </PersistQueryClientProvider>
  );
}
