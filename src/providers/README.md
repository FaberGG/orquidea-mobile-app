# src/providers/ — Providers globales

**Responsabilidad:** componer en un solo lugar los providers de React que envuelven toda la app, en el orden
correcto, para que `src/app/_layout.tsx` solo tenga que montar `<AppProviders>`.

## Contenido

| Archivo | Contenido |
|---|---|
| `app-providers.tsx` | Composición de providers |
| `navigation-theme.ts` | Tema de React Navigation con los colores de la app (sin fondos grises entre pantallas) |
| `index.ts` | Exporta `AppProviders` |

Orden (de afuera hacia adentro):

1. `SafeAreaProvider`: lo monta Expo Router; `GestureHandlerRootView` se agregará cuando se use
2. `PersistQueryClientProvider` (`@/lib/query` + `queryPersistOptions` de `@/lib/offline`, ADR-0017): caché de
   servidor con las queries offline guardadas en el dispositivo. Dentro se montan `<OfflineSync />` y
   `<ConnectivityNotice />` (`@/features/offline`, dentro de `ToastProvider`), y `<OfflineMapPreload />`
   (`@/features/map`, SCRUM-85), que deja copiado el mapa base offline al abrir la app. Antes, a nivel de módulo, se
   llaman `connectOnlineManager()`, `connectFocusManager()`, `configureOfflineQueries(queryClient)` y
   `watchBackendReachability(queryClient)`
3. `SessionProvider` (`@/features/auth`)
4. `SessionRoleProvider` → `RoleProvider` de `@/permissions` con el rol de la sesión
5. `ThemeProvider` (tema claro/oscuro de navegación)

## Reglas

- Aquí no hay lógica de negocio: cada provider se implementa en su feature o en `lib/` y aquí solo se compone.
- Cualquier provider nuevo se agrega aquí y se justifica en el PR.
