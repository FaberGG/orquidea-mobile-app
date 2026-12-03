# src/app/(admin)/ — Gestión de contenido

**Acceso:** administrador y superadministrador. La raíz (`src/app/_layout.tsx`) la protege con
`Stack.Protected guard={usePermission('species:create')}`; el visitante y el usuario registrado no la ven
ni pueden abrirla por enlace.

**Responsabilidad:** formularios de creación y edición. Las pantallas viven en las features; aquí solo
se declaran las rutas.

| Archivo | URL | Pantalla | HU | Estado |
|---|---|---|---|---|
| `_layout.tsx` | — | Stack sin encabezado (las pantallas dibujan el suyo) | — | ✅ |
| [`species/new.tsx`](species/README.md) | `/species/new` | `SpeciesCreateScreen` | HU-7 | ✅ |
| [`species/[taxonID]/edit.tsx`](species/README.md) | `/species/:taxonID/edit` | `SpeciesEditScreen` | HU-8 | ✅ |
| `announcements/new.tsx` | `/announcements/new` | `PublishAnnouncementScreen` (`@/features/content`) | HU-16 | ✅ |
| `announcements/[id]/edit.tsx` | `/announcements/:id/edit` | `EditAnnouncementScreen` (`@/features/content`), con `announcements:manage`. Se abre con **EDITAR** en la lista de Anuncios | SCRUM-71 | ✅ |
| `wetland/new.tsx` | `/wetland/new` | `CreateWetlandComponentScreen` (`@/features/content`), con `content:manage` | HU-25 | ✅ |
| `wetland/[type]/edit.tsx` | `/wetland/:type/edit` | `EditWetlandComponentScreen` (`@/features/content`), con `content:manage` | HU-15 | ✅ |
| `stations/new.tsx` | `/stations/new` | `StationCreateScreen` (`@/features/map`), con `stations:manage` | HU-13 | ✅ (contrato inferido) |
| `stations/[id]/edit.tsx` | `/stations/:id/edit` | `StationEditScreen` (`@/features/map`), con `stations:manage` | HU-13 | ✅ (contrato inferido) |

La HE-2 se implementa bajo [`(drawer)/(tabs)/admins/`](../(drawer)/(tabs)/admins/README.md) para conservar
el menú y las cuatro opciones inferiores del layout compartido.
