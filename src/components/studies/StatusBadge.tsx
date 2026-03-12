import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText } from '../core/AppText';
import { StudyStatus } from '../../types/enums';

const CONFIG = {
  [StudyStatus.ACTIVE]:   { bg: '#D1FAE5', text: '#065F46' },
  [StudyStatus.DRAFT]:    { bg: '#FEF3C7', text: '#92400E' },
  [StudyStatus.ARCHIVED]: { bg: '#F3F4F6', text: '#6B7280' },
};

export const StatusBadge = ({ status }: { status: StudyStatus }) => {
  const { t } = useTranslation();
  const { bg, text } = CONFIG[status];

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <AppText style={[styles.label, { color: text }]}>
        {t(`studies.status_${status}`)}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start' },
  label: { fontSize: 12, fontWeight: '600' },
});
