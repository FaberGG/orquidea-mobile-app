import MAP_STYLE from '@/assets/maps/estilo/style.json';

import { createMapStyle } from './map-style';

const ASSETS = 'file:///doc/bundled-maps/estilo-1.0.0';

describe('createMapStyle (SCRUM-82 / SCRUM-84)', () => {
  it('pone la URL de las teselas y la carpeta local de glyphs y sprites', () => {
    const style = createMapStyle('pmtiles://file:///doc/popayan-z14-abc.pmtiles', ASSETS);

    expect(style.sources.openmaptiles).toMatchObject({
      type: 'vector',
      url: 'pmtiles://file:///doc/popayan-z14-abc.pmtiles',
    });
    expect(style.glyphs).toBe(`${ASSETS}/glyphs/{fontstack}/{range}.pbf`);
    expect(style.sprite).toBe(`${ASSETS}/sprite`);
  });

  it('usa el mismo estilo con y sin conexión: solo cambia la fuente', () => {
    const online = createMapStyle('https://tiles.openfreemap.org/planet', ASSETS);
    const offline = createMapStyle('pmtiles://file:///doc/popayan-z14-abc.pmtiles', ASSETS);

    expect(online.layers).toEqual(offline.layers);
  });

  it('no mueve la cámara ni modifica el estilo base', () => {
    const style = createMapStyle('https://tiles.openfreemap.org/planet', ASSETS);

    expect(style.center).toBeUndefined();
    expect(style.zoom).toBeUndefined();
    expect(MAP_STYLE.sources.openmaptiles.url).toBe('__TILES_URL__');
    expect(MAP_STYLE.glyphs).toContain('__ASSETS_URL__');
  });

  it('solo usa fuentes empaquetadas, sin espacios en el nombre (rutas file://)', () => {
    const fonts = new Set(
      createMapStyle('x', ASSETS).layers.flatMap((layer) => {
        const layout = 'layout' in layer ? (layer.layout as Record<string, unknown>) : undefined;
        return (layout?.['text-font'] as string[] | undefined) ?? [];
      }),
    );

    expect([...fonts].sort()).toEqual(['Nunito-Bold', 'Nunito-Regular']);
  });
});
