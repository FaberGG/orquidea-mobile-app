import { useLocalSearchParams } from 'expo-router';

import { SpeciesDetailPager, SpeciesDetailScreen } from '@/features/species';

/**
 * Detalle de una ficha, fuera de las pestañas (pantalla completa, como en el Figma).
 *
 * `taxonID` identifica la ficha (también es el destino de los QR: `orquideamobileapp://species/<taxonID>`).
 * `taxonIDs` (opcional, separados por coma) es la lista de origen —el listado de fichas o las fichas de una
 * estación— y permite deslizar a la ficha anterior o siguiente. Sin `taxonIDs` (p. ej. al llegar desde el mapa)
 * o con `source=qr` se muestra una sola ficha.
 */
export default function SpeciesDetailRoute() {
  const { taxonID, source, taxonIDs } = useLocalSearchParams<{
    taxonID: string;
    source?: string;
    taxonIDs?: string;
  }>();
  const siblings = taxonIDs ? taxonIDs.split(',').filter(Boolean) : [];
  if (source !== 'qr' && siblings.length > 1 && siblings.includes(taxonID)) {
    return <SpeciesDetailPager taxonIDs={siblings} initialTaxonID={taxonID} source={source} />;
  }
  return <SpeciesDetailScreen taxonID={taxonID} source={source} />;
}
