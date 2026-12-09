import { router } from 'expo-router';
import { type ReactNode } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/feedback/empty-state';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { EdgeGradient } from '@/components/ui/edge-gradient';
import { Icon } from '@/components/ui/icon';
import { FontFamily, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isApiError } from '@/lib/api';
import { Can } from '@/permissions';

import {
  CONSERVATION_STATUSES,
  SPECIES_KINGDOM_LABELS,
  SPECIES_LABELS,
  SPECIES_QR_LABELS,
} from '../constants';
import { useSpecies } from '../hooks';
import { type Species } from '../types';
import { ConservationBadge } from './conservation';
import { SpeciesPhotoCarousel } from './species-photo-carousel';
import { SpeciesQrExport } from './species-qr-export';
import { getPhylumLabel, getSpeciesDisplayName } from '../utils/species-names';

/** El encabezado con la foto ocupa la mitad de la pantalla, con un mínimo para pantallas bajas. */
const HERO_MIN_HEIGHT = 376;
const HERO_HEIGHT_RATIO = 0.5;
/** Texto e íconos sobre la foto: siempre claros, también en modo oscuro (donde `onPrimary` es oscuro). */
const ON_PHOTO = '#F7F8F8';

export type SpeciesDetailScreenProps = {
  taxonID: string;
  source?: string;
};

/**
 * Detalle de una ficha (Figma: "Detalle ficha"). Es la misma pantalla para todos los roles: la
 * acción de edición aparece solo con su permiso (`<Can>`, ROLES-Y-PERMISOS §3).
 */
export function SpeciesDetailScreen({ taxonID, source }: SpeciesDetailScreenProps) {
  const { data, isPending, isError, error, fetchStatus, refetch } = useSpecies(taxonID);
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const removed = isError && isApiError(error) && error.status === 404;
  // HU-21: con la ficha guardada se muestra aunque falle el refresco (p. ej. sin conexión), salvo que la API
  // confirme que ya no existe.
  if (data !== undefined && !removed)
    return <SpeciesDetailContent species={data} insetTop={insets.top} />;

  // HU-21 CA2 (y HU-11 CA3 desde el QR): sin conexión y sin copia guardada de esta ficha.
  if (isPending && fetchStatus === 'paused') {
    return (
      <ThemedView style={[styles.flex, { paddingTop: insets.top }]}>
        <EmptyState
          icon="wetland"
          title={source === 'qr' ? SPECIES_QR_LABELS.offline : SPECIES_LABELS.offlineUnavailable}>
          <Button label={SPECIES_LABELS.back} onPress={() => router.back()} variant="link" />
          <Button label={SPECIES_LABELS.retry} onPress={() => void refetch()} />
        </EmptyState>
      </ThemedView>
    );
  }

  if (isPending) {
    return (
      <ThemedView style={styles.flex}>
        <View style={styles.center}>
          <ActivityIndicator color={theme.primary} />
        </View>
      </ThemedView>
    );
  }

  if (isError) {
    const notFound = isApiError(error) && error.status === 404;
    const offline = isApiError(error) && error.kind === 'network';
    return (
      <ThemedView style={[styles.flex, { paddingTop: insets.top }]}>
        <EmptyState
          icon="wetland"
          title={
            notFound && source === 'qr'
              ? SPECIES_QR_LABELS.notFound
              : offline && source === 'qr'
                ? SPECIES_QR_LABELS.offline
                : source === 'qr'
                  ? SPECIES_QR_LABELS.loadError
                  : notFound
                    ? SPECIES_LABELS.notFound
                    : SPECIES_LABELS.loadError
          }>
          <Button label={SPECIES_LABELS.back} onPress={() => router.back()} variant="link" />
          {!notFound && <Button label={SPECIES_LABELS.retry} onPress={() => void refetch()} />}
        </EmptyState>
      </ThemedView>
    );
  }

  return null;
}

function SpeciesDetailContent({ species, insetTop }: { species: Species; insetTop: number }) {
  const theme = useTheme();
  const { label } = CONSERVATION_STATUSES[species.conservationStatus];
  const { height: windowHeight } = useWindowDimensions();
  const heroHeight = Math.max(HERO_MIN_HEIGHT, Math.round(windowHeight * HERO_HEIGHT_RATIO));
  const name = getSpeciesDisplayName(species);
  // Sin nombre común, el título es el nombre científico (en cursiva) y no se repite debajo.
  const hasVernacularName = species.vernacularName !== null;

  return (
    <ThemedView style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.hero, { height: heroHeight }]}>
          <SpeciesPhotoCarousel photos={species.photos} name={name} height={heroHeight} />
          {/* Degradados sutiles solo donde hay controles (arriba) y texto (abajo). */}
          <EdgeGradient
            edge="top"
            intensity={0.4}
            style={[styles.gradientTop, { height: insetTop + 96 }]}
          />
          <EdgeGradient edge="bottom" intensity={0.5} style={styles.gradientBottom} />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={SPECIES_LABELS.back}
            onPress={() => router.back()}
            style={[styles.backButton, { top: insetTop + Spacing.two }]}>
            <Icon name="chevronLeft" size={20} fixedColor={ON_PHOTO} />
          </Pressable>

          <View style={styles.heroLabel} pointerEvents="none">
            <ThemedText
              style={[styles.heroName, !hasVernacularName && styles.italic]}
              accessibilityRole="header">
              {name}
            </ThemedText>
            {hasVernacularName && (
              <ThemedText style={styles.heroScientific}>{species.scientificName}</ThemedText>
            )}
          </View>
        </View>

        <View style={styles.body}>
          <View
            style={styles.conservationRow}
            accessibilityLabel={SPECIES_LABELS.conservationLabel}>
            <ConservationBadge status={species.conservationStatus} />
            <ThemedText type="smallSemiBold" themeColor="textSecondary">
              {label}
            </ThemedText>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <Section icon="taxonomy" title={SPECIES_LABELS.sectionTaxonomy}>
            <TaxonomyGrid species={species} />
          </Section>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <Section icon="diet" title={SPECIES_LABELS.sectionDiet}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.paragraph}>
              {species.diet || SPECIES_LABELS.noData}
            </ThemedText>
          </Section>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* Sin clasificación de rol en la API: se muestra solo el texto (decisión de producto). */}
          <Section icon="wetlandRole" title={SPECIES_LABELS.sectionWetlandRole}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.paragraph}>
              {species.wetlandRole || SPECIES_LABELS.noData}
            </ThemedText>
          </Section>

          <SpeciesQrExport taxonID={species.taxonID} name={name} />

          <Can permission="species:update">
            <Button
              label={SPECIES_LABELS.editButton}
              onPress={() =>
                router.push({
                  pathname: '/species/[taxonID]/edit',
                  params: { taxonID: species.taxonID },
                })
              }
            />
          </Can>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

/**
 * Jerarquía completa del modelo Taxon, de reino a epíteto infraespecífico, y el nombre científico. Los rangos
 * sin registrar muestran "Sin información"; el epíteto infraespecífico solo aparece si la especie lo tiene
 * (subespecie o variedad), y el identificador global solo si se registró. Género, epítetos y nombre
 * científico van en cursiva (convención de nomenclatura).
 */
function TaxonomyGrid({ species }: { species: Species }) {
  const theme = useTheme();
  const scientificNameID = species.scientificNameID;
  const rows: GridRowProps[] = [
    {
      label: SPECIES_LABELS.rowKingdom,
      value: species.kingdom && SPECIES_KINGDOM_LABELS[species.kingdom],
    },
    { label: getPhylumLabel(species.kingdom), value: species.phylum },
    { label: SPECIES_LABELS.rowClass, value: species.class },
    { label: SPECIES_LABELS.rowOrder, value: species.order },
    { label: SPECIES_LABELS.rowFamily, value: species.family },
    { label: SPECIES_LABELS.rowGenus, value: species.genus, italic: true },
    { label: SPECIES_LABELS.rowSpecificEpithet, value: species.specificEpithet, italic: true },
    ...(species.infraspecificEpithet
      ? [
          {
            label: SPECIES_LABELS.rowInfraspecificEpithet,
            value: species.infraspecificEpithet,
            italic: true,
          },
        ]
      : []),
    { label: SPECIES_LABELS.rowScientificName, value: species.scientificName, italic: true },
    ...(scientificNameID
      ? [
          {
            label: SPECIES_LABELS.rowScientificNameID,
            value: scientificNameID,
            onPress: isWebLink(scientificNameID)
              ? () => void Linking.openURL(scientificNameID).catch(() => undefined)
              : undefined,
          },
        ]
      : []),
  ];
  return (
    <View style={[styles.grid, { borderColor: theme.border }]}>
      {rows.map((row, index) => (
        <GridRow key={row.label} {...row} last={index === rows.length - 1} />
      ))}
    </View>
  );
}

/** Solo se abren enlaces web (p. ej. la página de la especie en GBIF); otros identificadores son texto. */
function isWebLink(value: string): boolean {
  return /^https?:\/\/\S+$/i.test(value);
}

type SectionProps = {
  icon: 'taxonomy' | 'diet' | 'wetlandRole';
  title: string;
  children: ReactNode;
};

function Section({ icon, title, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionTitle}>
        <Icon name={icon} size={18} color="primary" />
        <ThemedText style={styles.sectionTitleText} themeColor="primary" accessibilityRole="header">
          {title}
        </ThemedText>
      </View>
      {children}
    </View>
  );
}

type GridRowProps = {
  label: string;
  value: string | null;
  italic?: boolean;
  last?: boolean;
  /** Si está, el valor es un enlace. */
  onPress?: () => void;
};

function GridRow({ label, value, italic = false, last = false, onPress }: GridRowProps) {
  const theme = useTheme();
  const valueText = (
    <ThemedText
      style={[styles.gridValue, italic && styles.italic, onPress && styles.link]}
      themeColor={onPress ? 'primary' : 'textLabel'}>
      {value || SPECIES_LABELS.noData}
    </ThemedText>
  );
  return (
    <View
      style={[
        styles.gridRow,
        !last && { borderBottomColor: theme.border, borderBottomWidth: StyleSheet.hairlineWidth },
      ]}>
      <ThemedText style={styles.gridLabel} themeColor="textSecondary">
        {label}
      </ThemedText>
      {onPress ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={SPECIES_LABELS.openScientificNameID}
          accessibilityHint={value ?? undefined}
          onPress={onPress}
          style={styles.gridValueLink}>
          {valueText}
        </Pressable>
      ) : (
        valueText
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingBottom: Spacing.six,
  },
  hero: {
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  gradientTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  gradientBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 160,
  },
  backButton: {
    position: 'absolute',
    left: Spacing.three,
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  heroLabel: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
    gap: Spacing.one,
  },
  heroName: {
    color: ON_PHOTO,
    fontFamily: FontFamily.bold,
    fontSize: 26,
    lineHeight: 30,
  },
  heroScientific: {
    color: ON_PHOTO,
    fontFamily: FontFamily.regular,
    fontStyle: 'italic',
    fontSize: 14,
  },
  body: {
    gap: 20,
    paddingHorizontal: Spacing.three,
    paddingTop: 20,
  },
  conservationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  sectionTitleText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    lineHeight: 22,
  },
  grid: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  gridLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    lineHeight: 18,
    width: 110,
  },
  gridValue: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'right',
  },
  italic: {
    fontStyle: 'italic',
  },
  gridValueLink: {
    flex: 1,
  },
  link: {
    textDecorationLine: 'underline',
  },
  paragraph: {
    lineHeight: 22,
  },
});
