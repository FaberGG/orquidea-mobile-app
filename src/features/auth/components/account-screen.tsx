import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { TAB_BAR_OVERLAP } from '@/components/layout/tab-bar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isApiError } from '@/lib/api';

import { AUTH_LABELS, ROLE_LABELS } from '../constants';
import { getDeleteAccountErrorMessage, useDeleteAccount, useLogout, useSession } from '../hooks';
import { AuthFooter } from './auth-footer';
import { AuthHeader } from './auth-header';
import { DeleteAccountDialog } from './delete-account-dialog';
import { LegalLinks } from './legal-links';
import { countPendingAccountData } from '../utils/account-local-data';

/**
 * Pestaña "Usuario". Visitante: invitación a iniciar sesión o registrarse. Con sesión: datos y rol del
 * usuario, CERRAR SESIÓN (HU-3) y, al final y separado, ELIMINAR CUENTA (SCRUM-88, exigido por las
 * tiendas). La gestión de administradores se abre desde el menú lateral.
 * Sin diseño en Figma: sigue el estilo de las pantallas de acceso.
 */
export function AccountScreen() {
  const theme = useTheme();
  const { user } = useSession();
  const logout = useLogout();
  const deleteMutation = useDeleteAccount();
  // El diálogo pertenece a la cuenta que lo abrió: si la sesión termina (cuenta eliminada o token
  // vencido) se cierra solo y no reaparece al iniciar sesión con otra cuenta.
  const [deleteDialogUserId, setDeleteDialogUserId] = useState<string | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const isDeleteDialogVisible = user !== null && deleteDialogUserId === user.id;

  const openDeleteDialog = () => {
    if (!user) return;
    deleteMutation.reset();
    setPendingCount(countPendingAccountData(user.id));
    setDeleteDialogUserId(user.id);
  };
  const closeDeleteDialog = () => setDeleteDialogUserId(null);

  return (
    <ThemedView style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content}>
        {user ? (
          <>
            <AuthHeader title={AUTH_LABELS.accountTitle} subtitle={user.email} />

            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText type="smallBold">{`${user.firstName} ${user.lastName}`}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {`${AUTH_LABELS.roleLabel}: ${ROLE_LABELS[user.role]}`}
              </ThemedText>
            </ThemedView>

            <View style={styles.spacer} />
            <Button label={AUTH_LABELS.logoutButton} onPress={logout} />

            <View style={[styles.dangerZone, { borderTopColor: theme.border }]}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.centered}>
                {AUTH_LABELS.deleteAccountHint}
              </ThemedText>
              <Button
                label={AUTH_LABELS.deleteAccountButton}
                variant="danger"
                onPress={openDeleteDialog}
              />
            </View>

            <DeleteAccountDialog
              isVisible={isDeleteDialogVisible}
              pendingCount={pendingCount}
              isDeleting={deleteMutation.isPending}
              errorMessage={
                deleteMutation.isError
                  ? getDeleteAccountErrorMessage(deleteMutation.error)
                  : undefined
              }
              onConfirm={(password) =>
                deleteMutation.mutate(
                  { userId: user.id, password },
                  {
                    onSuccess: closeDeleteDialog,
                    onError: (error) => {
                      if (isApiError(error) && error.status === 401) closeDeleteDialog();
                    },
                  },
                )
              }
              onCancel={closeDeleteDialog}
            />
          </>
        ) : (
          <>
            <AuthHeader
              title={AUTH_LABELS.accountTitle}
              subtitle={AUTH_LABELS.accountGuestSubtitle}
            />
            <View style={styles.guestActions}>
              <Button label={AUTH_LABELS.loginButtonGuest} onPress={() => router.push('/login')} />
              <AuthFooter
                question={AUTH_LABELS.noAccount}
                linkLabel={AUTH_LABELS.registerLink}
                onPress={() => router.push('/register')}
              />
            </View>
          </>
        )}
        <LegalLinks />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    gap: 28,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.four + TAB_BAR_OVERLAP,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  card: {
    borderRadius: Radius.medium,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  guestActions: {
    gap: Spacing.two,
  },
  spacer: {
    flexGrow: 1,
  },
  dangerZone: {
    gap: Spacing.two,
    paddingTop: Spacing.four,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  centered: {
    textAlign: 'center',
  },
});
