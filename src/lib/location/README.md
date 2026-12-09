# src/lib/location/ — Ubicación del dispositivo

**Responsabilidad:** leer la posición actual con `expo-location` (ADR-0013), sin conocer el dominio.

| Archivo | Contenido |
|---|---|
| `get-current-location.ts` | `getCurrentLocation(purpose)`: explica el propósito antes de pedir permiso en primer plano. Devuelve `located` (con `Coordinates`), `cancelled`, `denied` o `error` |

La usan el mapa, el selector de ubicación y los formularios de avistamientos y estaciones. Cada uno
indica su propio propósito y muestra el mensaje correspondiente si el dispositivo deniega el permiso
o no devuelve una posición.
