# src/app/species/ — Detalle de ficha

**Acceso:** todos los roles.

**Responsabilidad:** ruta de detalle de una ficha taxonómica, fuera de las pestañas para mostrarse a
pantalla completa (sin barra inferior), como en el diseño "Detalle ficha".

| Archivo | URL | Pantalla | HU | Estado |
|---|---|---|---|---|
| `[taxonID].tsx` | `/species/:taxonID` | `SpeciesDetailScreen` de `@/features/species` | HU-10 | ✅ |

La ficha se identifica por su `taxonID` (modelo Taxon; la API lo llama `id` en sus rutas).

La acción **Editar** (`/species/:taxonID/edit`, HU-8) solo aparece con `species:update`. **Eliminar** (HU-9) no se
muestra: la API aún no tiene el endpoint (docs/api B1).

**Deslizar entre fichas:** el parámetro opcional `taxonIDs` (identificadores separados por coma) es la lista de origen y permite
deslizar a la ficha anterior o siguiente (`SpeciesDetailPager`). Lo envían el listado de Inicio (orden de la lista y de su
categoría) y el detalle de una estación (solo sus fichas). Con `source=qr`, o sin `taxonIDs` (p. ej. desde el mapa), se muestra una
sola ficha.

En HE-04 esta ruta también será el destino del escaneo de códigos QR, por eso debe funcionar con
deep links (`orquideamobileapp://species/<taxonID>`).
