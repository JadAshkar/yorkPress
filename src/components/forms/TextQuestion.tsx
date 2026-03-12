import React from 'react';
import { useTranslation } from 'react-i18next';
import { AppInput } from '../core/AppInput';
import { Question } from '../../types/models';

interface Props {
  question: Question;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}

export const TextQuestion = ({ question, value, onChange, error }: Props) => {
  const { t } = useTranslation();
  return (
    <AppInput
      label={question.label + (question.required ? ' *' : '')}
      placeholder={t('forms.textPlaceholder')}
      value={value}
      onChangeText={onChange}
      error={error}
      multiline
      numberOfLines={3}
    />
  );
};
