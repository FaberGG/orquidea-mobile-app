import { type IconName } from '@/components/ui/icon';

import { type ConservationStatus, type SpeciesCategory } from './types';

/** Textos de la interfaz de HE-03 (fichas taxonómicas). */
export const SPECIES_LABELS = {
  listTitle: 'Fichas taxonómicas',
  noSpeciesInCategory: 'Aún no hay especies registradas en esta categoría.',
  noSpeciesAtAll: 'Aún no hay especies registradas.',
  notFound: 'Esta ficha no existe o ya no está disponible.',
  loadError: 'No pudimos cargar las fichas. Revisa tu conexión e inténtalo de nuevo.',
  /** HU-21 CA2: la ficha o sección no se descargó antes de quedarse sin conexión. */
  offlineUnavailable:
    'Esta información no está disponible sin conexión. Conéctate a internet para descargarla.',
  retry: 'REINTENTAR',
  sectionTaxonomy: 'Clasificación taxonómica',
  sectionDiet: 'Alimentación',
  sectionWetlandRole: 'Rol en el humedal',
  rowKingdom: 'Reino',
  rowPhylum: 'Filo',
  /** Plantas y hongos usan "división" en lugar de "filo" (códigos de nomenclatura botánica). */
  rowDivision: 'División',
  rowClass: 'Clase',
  rowOrder: 'Orden',
  rowFamily: 'Familia',
  rowGenus: 'Género',
  rowSpecificEpithet: 'Epíteto específico',
  rowInfraspecificEpithet: 'Epíteto infraespecífico',
  rowScientificName: 'Nombre científico',
  rowScientificNameID: 'Identificador global',
  openScientificNameID: 'Abrir el identificador global de la especie',
  conservationLabel: 'Estado de conservación',
  editButton: 'Editar ficha',
  back: 'Volver',
  noData: 'Sin información',
  photoZoomHint: 'Toca para ver la foto a pantalla completa y ampliarla',
  backToList: 'Volver al listado',
  photoOf: (name: string, position: number, total: number) =>
    `Foto ${position} de ${total} de ${name}`,
} as const;

/**
 * HU-21: estado de la copia offline en las pantallas de fichas.
 * Respaldo local, pendiente de aprobar en HU-21 (los criterios solo fijan `offlineUnavailable`).
 */
export const SPECIES_OFFLINE_LABELS = {
  photosUnavailable: 'Fotos no disponibles sin conexión',
  photoUnavailable: 'Foto no disponible sin conexión',
  syncing: (done: number, total: number) =>
    `Descargando fichas para usar sin conexión… ${done}/${total}`,
  showingDownloaded: 'Sin conexión: se muestran las fichas descargadas.',
  dismissStatus: 'Ocultar aviso',
} as const;

/** Textos de escaneo y acceso a fichas por QR (HU-11). */
export const SPECIES_QR_LABELS = {
  title: 'Escanear código QR',
  instruction: 'Enfoca el código de una especie para consultar su ficha.',
  permissionChecking: 'Comprobando el permiso de cámara…',
  loading: 'Buscando ficha…',
  cameraStarting: 'Iniciando cámara…',
  invalidQr: 'Este código no está asociado a ninguna ficha registrada.',
  notFound: 'Este código no está asociado a ninguna ficha registrada.',
  offline: 'Conéctate a internet para acceder a esta ficha.',
  loadError: 'No pudimos cargar la ficha. Inténtalo de nuevo.',
  permissionTitle: 'Se necesita acceso a la cámara',
  permissionDescription: 'Usaremos la cámara únicamente para leer el código QR de la ficha.',
  permissionBlocked:
    'El acceso a la cámara está desactivado. Actívalo en la configuración del dispositivo para escanear códigos QR.',
  cameraError: 'No pudimos iniciar la cámara. Revisa los permisos e inténtalo de nuevo.',
  settingsError:
    'No pudimos abrir los ajustes. Activa el permiso de cámara desde los ajustes del dispositivo.',
  allowCamera: 'PERMITIR CÁMARA',
  openSettings: 'ABRIR CONFIGURACIÓN',
  retry: 'REINTENTAR',
  scanAgain: 'VOLVER A ESCANEAR',
  flashlightOn: 'Encender linterna',
  flashlightOff: 'Apagar linterna',
  close: 'Cerrar escáner',
  back: 'Volver',
} as const;
export const SPECIES_QR_TIMEOUT_MS = 10_000;

/** Gestión administrativa del PNG emitido por el backend. */
export const SPECIES_QR_EXPORT_LABELS = {
  title: 'Código QR de la ficha',
  description:
    'Obtén el QR de esta ficha para imprimirlo o compartirlo. Los visitantes podrán leerlo desde el escáner de Terravia.',
  generate: 'VER CÓDIGO QR',
  loading: 'Preparando código QR…',
  share: 'GUARDAR O COMPARTIR QR',
  sharing: 'Abriendo opciones…',
  shareTitle: 'Guardar o compartir el QR de la ficha',
  preview: 'Código QR de',
  exportError: 'No pudimos obtener el código QR. Revisa tu conexión e inténtalo de nuevo.',
  notFound: 'Esta ficha ya no está disponible. Vuelve al inicio para actualizar el listado.',
  signIn: 'Tu sesión venció. Inicia sesión de nuevo para obtener el QR.',
  forbidden: 'No tienes permisos para obtener el QR de esta ficha.',
  shareError: 'No pudimos abrir las opciones para compartir. Inténtalo de nuevo.',
  shareUnavailable: 'Este dispositivo no permite compartir archivos desde la aplicación.',
} as const;
export const speciesQrKeys = {
  resolve: (sessionId: string, attempt: number, taxonID: string) =>
    ['qr', 'resolve', sessionId, attempt, taxonID] as const,
};

/** Valores de `categoria` en la API (`TaxonRequest`, `TaxonDto` y `?categoria=`). */
export const SPECIES_CATEGORY_CODES = [
  'AVE',
  'PLANTA',
  'INSECTO',
  'MAMIFERO',
  'REPTIL',
  'ANFIBIO',
  'HONGO',
] as const;

export type SpeciesCategoryCode = (typeof SPECIES_CATEGORY_CODES)[number];

/**
 * Chips de categoría. Filtran la copia local (HU-21); `apiValue` es el valor equivalente de `categoria` en la
 * API. `Todos` no filtra.
 */
export const SPECIES_CATEGORY_FILTERS = [
  { id: 'all', label: 'Todos', icon: 'categoryAll' },
  { id: 'bird', apiValue: 'AVE', label: 'Aves', icon: 'bird' },
  { id: 'plant', apiValue: 'PLANTA', label: 'Plantas', icon: 'plant' },
  { id: 'insect', apiValue: 'INSECTO', label: 'Insectos', icon: 'insect' },
  { id: 'mammal', apiValue: 'MAMIFERO', label: 'Mamíferos', icon: 'mammal' },
  { id: 'reptile', apiValue: 'REPTIL', label: 'Reptiles', icon: 'reptile' },
  { id: 'amphibian', apiValue: 'ANFIBIO', label: 'Anfibios', icon: 'amphibian' },
  { id: 'fungus', apiValue: 'HONGO', label: 'Hongos', icon: 'fungus' },
] as const satisfies readonly {
  id: 'all' | SpeciesCategory;
  apiValue?: SpeciesCategoryCode;
  label: string;
  icon: IconName;
}[];

export type CategoryFilter = (typeof SPECIES_CATEGORY_FILTERS)[number]['id'];

export const SPECIES_CATEGORY_LABELS: Record<SpeciesCategory, string> = {
  bird: 'Ave',
  plant: 'Planta',
  insect: 'Insecto',
  mammal: 'Mamífero',
  reptile: 'Reptil',
  amphibian: 'Anfibio',
  fungus: 'Hongo',
};

/** Valores de `kingdom` en la API (`TaxonRequest` y `TaxonDto`, opcional). */
export const SPECIES_KINGDOM_CODES = ['ANIMALIA', 'PLANTAE', 'FUNGI'] as const;

/** Nombre del reino tal como se escribe en taxonomía (latín, con mayúscula inicial). */
export const SPECIES_KINGDOM_LABELS: Record<(typeof SPECIES_KINGDOM_CODES)[number], string> = {
  ANIMALIA: 'Animalia',
  PLANTAE: 'Plantae',
  FUNGI: 'Fungi',
};

/** Códigos de la API, en el orden de la escala UICN (de más a menos amenazada). */
export const CONSERVATION_CODES = ['EX', 'EW', 'CR', 'EN', 'VU', 'NT', 'LC', 'DD', 'NE'] as const;

type ConservationStyle = {
  label: string;
  /** Fondo de la insignia y del punto del chip. */
  background: string;
  /** Texto sobre el fondo. */
  text: string;
};

/**
 * Estado de conservación: etiqueta y colores de cada nivel, según la leyenda del diseño de Figma
 * ("Riesgo de extinción de especies"). `DD` y `NE` no tienen color en el diseño: son provisionales
 * y se confirman con el equipo de diseño.
 */
export const CONSERVATION_STATUSES: Record<ConservationStatus, ConservationStyle> = {
  EX: { label: 'Extinta', background: '#3A433E', text: '#FC0000' },
  EW: { label: 'Extinta en estado silvestre', background: '#000F0A', text: '#F7F8F8' },
  CR: { label: 'En peligro crítico', background: '#D81E05', text: '#FFFFFF' },
  EN: { label: 'En peligro', background: '#FC7F3F', text: '#072219' },
  VU: { label: 'Vulnerable', background: '#F9E814', text: '#5A4E00' },
  NT: { label: 'Casi amenazada', background: '#CCE226', text: '#3D4A00' },
  LC: { label: 'Preocupación menor', background: '#60C659', text: '#072219' },
  DD: { label: 'Datos insuficientes', background: '#ACB9B5', text: '#072219' },
  NE: { label: 'No evaluada', background: '#E3E8E6', text: '#3D514B' },
};

/** Claves de caché de la feature. */
export const speciesKeys = {
  all: ['species'] as const,
  /** HU-21: copia local de todas las fichas con su cursor de sincronización (`SpeciesCatalog`). */
  catalog: () => [...speciesKeys.all, 'catalog'] as const,
  detail: (taxonID: string) => [...speciesKeys.all, 'detail', taxonID] as const,
};

/** Categorías que se pueden elegir al crear o editar (todas las de la API). */
export const SPECIES_FORM_CATEGORIES = [
  'bird',
  'plant',
  'insect',
  'mammal',
  'reptile',
  'amphibian',
  'fungus',
] as const;

export const SPECIES_FORM_CATEGORY_OPTIONS = [
  { id: 'bird', label: 'Aves', icon: 'bird' },
  { id: 'plant', label: 'Plantas', icon: 'plant' },
  { id: 'insect', label: 'Insectos', icon: 'insect' },
  { id: 'mammal', label: 'Mamíferos', icon: 'mammal' },
  { id: 'reptile', label: 'Reptiles', icon: 'reptile' },
  { id: 'amphibian', label: 'Anfibios', icon: 'amphibian' },
  { id: 'fungus', label: 'Hongos', icon: 'fungus' },
] as const satisfies readonly {
  id: (typeof SPECIES_FORM_CATEGORIES)[number];
  label: string;
  icon: IconName;
}[];

/**
 * Estados que se ofrecen en el formulario (Figma: "Estado de conservación" de Crear y Editar ficha).
 * La API acepta los nueve códigos; el resto no se ofrece hasta que el diseño lo incluya.
 */
export const SPECIES_FORM_CONSERVATION_CODES = ['CR', 'EN', 'VU', 'NT', 'LC'] as const;

/** Mensajes de HU-7 y HU-8 (copiados de los criterios de aceptación) y respaldos locales. */
export const SPECIES_MESSAGES = {
  // HU-7 CA2
  requiredFields: 'Debes completar todos los campos obligatorios.',
  // HU-7 CA3
  invalidImage: 'El formato de la imagen no es válido.',
  // Respaldo local: el contrato devuelve 413 con su propio mensaje (docs/api §4).
  imageTooLarge: 'La imagen supera el tamaño máximo de 10 MB.',
  // HU-8 CA1
  updateSuccess: 'La ficha se actualizó correctamente.',
  // Respaldo local para errores no previstos.
  saveError: 'No pudimos guardar la ficha. Inténtalo de nuevo.',
  // Contrato: nombre científico duplicado (409); se muestra el mensaje del servidor si llega.
  duplicateScientificName: 'Ya existe una ficha con ese nombre científico.',
  // HU-7 v2.0: límite de fotos por ficha (SCRUM-47, igual que los componentes del humedal).
  photoLimitReached: 'Puedes agregar hasta 10 fotos por ficha.',
  // HU-7 v2.0: la ficha se creó, pero falló la subida de alguna foto adicional.
  photosPartiallySaved: (pending: number) =>
    pending === 1
      ? 'La ficha se creó, pero no pudimos subir 1 foto. Puedes agregarla desde Editar ficha.'
      : `La ficha se creó, pero no pudimos subir ${pending} fotos. Puedes agregarlas desde Editar ficha.`,
} as const;

export const SPECIES_FORM_LABELS = {
  createTitle: 'Crear ficha',
  editTitle: 'Editar ficha',
  createSubmit: 'Crear ficha',
  editSubmit: 'Guardar cambios',
  cancel: 'Cancelar',
  requiredHint: 'Los campos con * son obligatorios.',
  photoSection: 'Fotografías',
  photoUpload: 'Subir fotografías',
  photoAdd: 'Agregar',
  photoPrincipal: 'Principal',
  photoHint: 'Elige de tu galería las fotos de la ficha. JPG o PNG, hasta 10 MB cada una.',
  photosOrderHint: 'La primera foto es la principal del listado.',
  photosCounter: (count: number, max: number) => `${count}/${max}`,
  photoNumber: (position: number) => `Foto ${position}`,
  photoRemove: (position: number) => `Quitar foto ${position}`,
  identificationSection: 'Identificación',
  taxonomySection: 'Clasificación taxonómica',
  taxonomyHint: 'Opcional. Completa los rangos que conozcas, del reino al epíteto infraespecífico.',
  ecologySection: 'Ecología',
  conservationSection: 'Estado de conservación',
  conservationHint: 'Categorías UICN. Selecciona una opción.',
  categoryLabel: 'Categoría',
  categorySelected: 'Categoría seleccionada',
  vernacularName: 'Nombre común',
  vernacularNamePlaceholder: 'Ej. Martín pescador',
  scientificName: 'Nombre científico',
  scientificNamePlaceholder: 'Ej. Ceryle torquata',
  scientificNameID: 'Identificador global',
  scientificNameIDPlaceholder: 'Ej. enlace de la especie en GBIF o Catalogue of Life',
  kingdom: 'Reino',
  phylum: 'Filo o división',
  phylumPlaceholder: 'Ej. Chordata',
  class: 'Clase',
  classPlaceholder: 'Ej. Aves',
  order: 'Orden',
  orderPlaceholder: 'Ej. Coraciiformes',
  family: 'Familia',
  familyPlaceholder: 'Ej. Alcedinidae',
  genus: 'Género',
  genusPlaceholder: 'Ej. Ceryle',
  specificEpithet: 'Epíteto específico',
  specificEpithetPlaceholder: 'Ej. torquata',
  infraspecificEpithet: 'Epíteto infraespecífico',
  infraspecificEpithetPlaceholder: 'Ej. stellata (subespecie o variedad)',
  diet: 'Alimentación',
  dietPlaceholder: 'Ej. Peces, crustáceos, insectos acuáticos...',
  wetlandRole: 'Rol en el humedal',
  wetlandRolePlaceholder: 'Ej. Controlador de poblaciones de peces...',
  none: 'Ninguna',
  back: 'Volver',
} as const;
