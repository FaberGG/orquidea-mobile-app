# src/components/ui/ — Primitivas de interfaz

**Responsabilidad:** bloques básicos de la interfaz, la base del sistema de diseño (Figma).

| Componente previsto | Uso |
|---|---|
| `Button` ✅ (`button.tsx`) | Variantes `primary`, `secondary` (con borde), `danger` (rojo, acciones destructivas como eliminar la cuenta) y `link`; estado `isLoading` y `disabled` |
| `TextField` ✅ (`text-field.tsx`) | Campo redondeado con etiqueta, ícono opcional (`icon`), borde de error (`hasError`) y variante de contraseña con ojo para mostrar/ocultar (`isPassword`) |
| `ChipButton` ✅ (`chip-button.tsx`) | Chip redondeado, verde cuando está seleccionado; ícono opcional. Rol `tab` (filtros) o `radio` (opciones de formulario). Lo usan fichas y avistamientos |
| `RequiredMark` ✅ (`required-mark.tsx`) | Asterisco rojo de campo obligatorio para el final de una etiqueta; `TextField` lo muestra con `required` |
| `EdgeGradient` ✅ (`edge-gradient.tsx`) | Degradado negro sutil en un borde, para dar contraste a controles y texto sobre una foto sin oscurecerla entera |
| `Checkbox` ✅ (`checkbox.tsx`) | Casilla de 14 px con texto; toda la fila es presionable (44 px) |
| `OfflineImage` ✅ (`offline-image.tsx`) | `expo-image` para fotos de la API: usa la copia descargada para uso offline si existe (HU-21, `useOfflineFileUri`). No usar con fotos recién elegidas |
| `Icon` ✅ (`icon.tsx`) | Íconos de Lucide (`lucide-react-native`) con trazo absoluto de 2 px; nombres de la app en `ICONS` (ADR-0010) |
| `ThemedText` / `ThemedView` | Texto y contenedores con colores del tema |
| `Card` | Contenedor de tarjeta (base de `SpeciesCard`) |
| `ConfirmDialog` | Confirmación de acciones destructivas (eliminar ficha, revocar acceso) |
| `ImagePickerField` | Campo de selección de imagen (presentacional; la lógica de permisos de cámara la aporta quien lo usa) |
| `Collapsible` | Sección expandible (de la plantilla; chevron con `Icon`) |

Los integradores con React Hook Form (campos controlados) también pueden vivir aquí si no dependen del dominio.

`Icon` distingue `qrCode` (acceso al escáner QR) de `camera` (fotografías).
