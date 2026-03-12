import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText } from './AppText';
import { AppButton } from './AppButton';

interface Props {
  message?: string;
  onRetry?: () => void;
}

export const ErrorView = ({ message, onRetry }: Props) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <AppText style={styles.icon}>⚠️</AppText>
      <AppText style={styles.message}>{message ?? t('common.error')}</AppText>
      {onRetry && (
        <AppButton
          label={t('common.retry')}
          onPress={onRetry}
          variant="secondary"
          style={styles.button}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 },
  icon: { fontSize: 40 },
  message: { fontSize: 15, color: '#3C3C43', textAlign: 'center' },
  button: { marginTop: 8, minWidth: 120 },
});
