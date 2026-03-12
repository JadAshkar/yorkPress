import React from "react";
import { Text, TextProps, StyleSheet } from "react-native";

// textAlign 'left' in RN means "start" — it flips automatically on RTL
export const AppText = ({ style, ...props }: TextProps) => (
  <Text style={[styles.base, style]} {...props} />
);

const styles = StyleSheet.create({
  base: {
    textAlign: "left", // React Native flips this to 'right' on RTL automatically
  },
});
