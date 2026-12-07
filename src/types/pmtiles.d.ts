// SCRUM-85: Metro empaqueta los `.pmtiles` como assets (ver `metro.config.js`); al importarlos se obtiene su
// id de asset, que se resuelve con `expo-asset`.
declare module '*.pmtiles' {
  const assetId: number;
  export default assetId;
}

// SCRUM-84: glyphs del estilo propio del mapa (`assets/maps/estilo/glyphs/`), empaquetados igual.
declare module '*.pbf' {
  const assetId: number;
  export default assetId;
}
