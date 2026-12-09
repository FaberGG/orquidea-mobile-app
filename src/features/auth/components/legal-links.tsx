import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { FormMessage } from '@/components/feedback/form-message';
import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { APP_CONFIG } from '@/config';
import { MinTouchSize, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { AUTH_LABELS } from '../constants';

const REGISTRATION_LINKS = [
  { path: '/privacidad', label: AUTH_LABELS.privacyPolicy },
  { path: '/terminos', label: AUTH_LABELS.termsAndConditions },
] as const;

const PROFILE_LINKS = [
  ...REGISTRATION_LINKS,
  { path: '/soporte', label: AUTH_LABELS.support },
  { path: '/eliminar-cuenta', label: AUTH_LABELS.deleteAccountInformation },
] as const;

/** SCRUM-89: los documentos se consultan por separado de la casilla de aceptación. */
export function LegalLinks({ registration = false }: { registration?: boolean }) {
  const theme = useTheme();
  const [hasError, setHasError] = useState(false);
  const links = registration ? REGISTRATION_LINKS : PROFILE_LINKS;

  const openLink = async (path: string) => {
    setHasError(false);
    try {
      await Linking.openURL(`${APP_CONFIG.legalSiteUrl}${path}`);
    } catch {
      setHasError(true);
    }
  };

  return (
    <View style={styles.section}>
      {!registration && (
        <ThemedText type="smallBold" themeColor="textSecondary" accessibilityRole="header">
          {AUTH_LABELS.legalSection}
        </ThemedText>
      )}
      <View
        style={
          registration
            ? [styles.inlineLinks, { borderBottomColor: theme.border }]
            : [styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]
        }>
        {links.map(({ path, label }, index) => (
          <Pressable
            key={path}
            accessibilityRole="link"
            accessibilityLabel={label}
            accessibilityHint={AUTH_LABELS.opensInBrowser}
            onPress={() => void openLink(path)}
            style={({ pressed }) => [
              styles.link,
              registration ? styles.inlineLink : styles.row,
              !registration &&
                index > 0 && {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: theme.border,
                },
              pressed && { backgroundColor: theme.backgroundSelected },
            ]}>
            <ThemedText
              type={registration ? 'label' : 'smallBold'}
              themeColor={registration ? 'primary' : 'text'}
              style={registration ? styles.underlined : styles.rowLabel}>
              {label}
            </ThemedText>
            {!registration && <Icon name="externalLink" size={16} color="primary" />}
          </Pressable>
        ))}
      </View>
      {hasError && <FormMessage message={AUTH_LABELS.legalLinkError} />}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two,
  },
  inlineLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  card: {
    borderRadius: Radius.medium,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  link: {
    minHeight: MinTouchSize,
    justifyContent: 'center',
    paddingVertical: Spacing.two,
  },
  inlineLink: {
    flexShrink: 1,
    maxWidth: '100%',
    borderRadius: Radius.small,
    paddingHorizontal: Spacing.one,
  },
  underlined: {
    textDecorationLine: 'underline',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  rowLabel: {
    flex: 1,
  },
});
