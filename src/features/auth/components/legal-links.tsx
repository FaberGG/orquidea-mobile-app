import { useState } from 'react';
import { Linking, View } from 'react-native';

import { FormMessage } from '@/components/feedback/form-message';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { APP_CONFIG } from '@/config';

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
  const [hasError, setHasError] = useState(false);
  const { legalSiteUrl } = APP_CONFIG;
  const links = registration ? REGISTRATION_LINKS : PROFILE_LINKS;

  const openLink = async (path: string) => {
    if (!legalSiteUrl) return;
    setHasError(false);
    try {
      await Linking.openURL(`${legalSiteUrl}${path}`);
    } catch {
      setHasError(true);
    }
  };

  return (
    <View>
      {!registration && (
        <ThemedText type="smallBold" accessibilityRole="header">
          {AUTH_LABELS.legalSection}
        </ThemedText>
      )}
      {links.map(({ path, label }) => (
        <Button
          key={path}
          label={label}
          variant="link"
          disabled={legalSiteUrl === null}
          onPress={() => void openLink(path)}
        />
      ))}
      {legalSiteUrl === null && (
        <FormMessage
          message={
            registration ? AUTH_LABELS.registrationUnavailable : AUTH_LABELS.legalLinksUnavailable
          }
        />
      )}
      {hasError && <FormMessage message={AUTH_LABELS.legalLinkError} />}
    </View>
  );
}
