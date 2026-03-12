import React from 'react';
import { useTranslation } from 'react-i18next';
import { AppInput } from '../core/AppInput';
import { Question } from '../../types/models';

interface Props {
  question: Question;
  value: string;         // always string internally
  onChange: (v: string) => void;
  error?: string;
}

export const NumberQuestion = ({ question, value, onChange, error }: Props) => {
  const { t } = useTranslation();
  return (
    <AppInput
      label={question.label + (question.required ? ' *' : '')}
      placeholder={t('forms.numberPlaceholder')}
      value={value}
      onChangeText={(text) => {
        // Allow empty string, digits, and a single decimal point — nothing else
        if (text === '' || /^\d*\.?\d*$/.test(text)) {
          onChange(text);
        }
      }}
      error={error}
      keyboardType="decimal-pad"
    />
  );
};
