import React, { useState } from 'react';
import {
  TextInput,
  View,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  I18nManager,
} from 'react-native';
import { AppText } from './AppText';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

export const AppInput = ({ label, error, containerStyle, style, ...props }: Props) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <AppText style={styles.label}>{label}</AppText>}
      <TextInput
        style={[
          styles.input,
          focused && styles.focused,
          error && styles.errorBorder,
          { textAlign: I18nManager.isRTL ? 'right' : 'left' },
          style,
        ]}
        placeholderTextColor="#8E8E93"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...props}
      />
      {error && <AppText style={styles.errorText}>{error}</AppText>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '500', color: '#3C3C43', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#C7C7CC',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000',
    backgroundColor: '#fff',
    minHeight: 50,
  },
  focused: { borderColor: '#007AFF', borderWidth: 1.5 },
  errorBorder: { borderColor: '#FF3B30' },
  errorText: { fontSize: 12, color: '#FF3B30', marginTop: 4 },
});
