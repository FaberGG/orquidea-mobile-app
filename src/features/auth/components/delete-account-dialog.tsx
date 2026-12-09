import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from 'react-native';

import { FormMessage } from '@/components/feedback/form-message';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { TextField } from '@/components/ui/text-field';
import { FontFamily, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { AUTH_LABELS, pendingSightingsWarning } from '../constants';
import { deleteAccountSchema, type DeleteAccountFormValues } from '../schemas';

export type DeleteAccountDialogProps = {
  isVisible: boolean;
  /** Reportes guardados en el teléfono sin enviar, que se perderán al eliminar la cuenta. */
  pendingCount: number;
  isDeleting: boolean;
  errorMessage?: string;
  onConfirm: (password: string) => void;
  onCancel: () => void;
};

/**
 * SCRUM-88: confirmación de "Eliminar cuenta" con la contraseña actual. ELIMINAR CUENTA queda
 * deshabilitado con el campo vacío y mientras se envía (no se envía dos veces). Ante un error el diálogo
 * sigue abierto para reintentar.
 */
export function DeleteAccountDialog({
  isVisible,
  pendingCount,
  isDeleting,
  errorMessage,
  onConfirm,
  onCancel,
}: DeleteAccountDialogProps) {
  const theme = useTheme();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DeleteAccountFormValues>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { password: '' },
  });
  const password = useWatch({ control, name: 'password' });

  // La contraseña no debe quedar escrita al volver a abrir el diálogo.
  useEffect(() => {
    if (!isVisible) reset();
  }, [isVisible, reset]);

  const onSubmit = handleSubmit((values) => onConfirm(values.password));
  const cancel = () => {
    if (!isDeleting) onCancel();
  };
  const message = errors.password?.message ?? errorMessage;

  return (
    <Modal visible={isVisible} transparent animationType="fade" onRequestClose={cancel}>
      <KeyboardAvoidingView style={styles.overlay} behavior="padding">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={AUTH_LABELS.cancelButton}
          onPress={cancel}
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.scrim }]}
        />
        <View
          accessibilityViewIsModal
          style={[styles.dialog, { backgroundColor: theme.background }]}>
          <View style={[styles.badge, { backgroundColor: theme.dangerBackground }]}>
            <Icon name="delete" size={26} color="danger" />
          </View>
          <ThemedText style={styles.title} themeColor="textLabel" accessibilityRole="header">
            {AUTH_LABELS.deleteAccountTitle}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.description}>
            {AUTH_LABELS.deleteAccountDescription}
          </ThemedText>
          {pendingCount > 0 && (
            <View
              accessibilityRole="alert"
              style={[styles.warning, { backgroundColor: theme.warningBackground }]}>
              <ThemedText type="small" style={{ color: theme.warning }}>
                {pendingSightingsWarning(pendingCount)}
              </ThemedText>
            </View>
          )}
          <View style={styles.field}>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label={AUTH_LABELS.currentPasswordLabel}
                  icon="password"
                  placeholder={AUTH_LABELS.passwordPlaceholder}
                  isPassword
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  hasError={message !== undefined}
                  editable={!isDeleting}
                  autoCapitalize="none"
                  autoComplete="current-password"
                  textContentType="password"
                  returnKeyType="done"
                  onSubmitEditing={() => {
                    if (password.length > 0 && !isDeleting) void onSubmit();
                  }}
                />
              )}
            />
          </View>
          {message !== undefined && (
            <View style={styles.field}>
              <FormMessage message={message} />
            </View>
          )}
          <View style={styles.actions}>
            <Button
              label={AUTH_LABELS.deleteAccountButton}
              variant="danger"
              onPress={() => void onSubmit()}
              disabled={password.length === 0}
              isLoading={isDeleting}
            />
            <Button
              label={AUTH_LABELS.cancelButton}
              variant="secondary"
              onPress={cancel}
              disabled={isDeleting}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.four,
    borderRadius: Radius.card,
  },
  badge: {
    width: 56,
    height: 56,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    lineHeight: 24,
    textAlign: 'center',
  },
  description: {
    textAlign: 'center',
  },
  warning: {
    alignSelf: 'stretch',
    borderRadius: Radius.small,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  field: {
    alignSelf: 'stretch',
  },
  actions: {
    alignSelf: 'stretch',
    gap: Spacing.two,
    paddingTop: Spacing.two,
  },
});
