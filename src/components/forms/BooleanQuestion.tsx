import React from 'react';
import { View, Switch, StyleSheet } from 'react-native';
import { AppText } from '../core/AppText';
import { RowView } from '../core/RowView';
import { Question } from '../../types/models';

interface Props {
  question: Question;
  value: boolean;
  onChange: (v: boolean) => void;
}

export const BooleanQuestion = ({ question, value, onChange }: Props) => (
  <View style={styles.container}>
    <RowView style={styles.row}>
      <AppText style={styles.label}>
        {question.label}{question.required ? ' *' : ''}
      </AppText>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: '#007AFF' }} />
    </RowView>
  </View>
);

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  row: { justifyContent: 'space-between' },
  label: { fontSize: 14, fontWeight: '500', color: '#3C3C43', flex: 1, marginEnd: 12 },
});
