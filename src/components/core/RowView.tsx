import React from "react";
import { View, ViewProps, StyleSheet, I18nManager } from "react-native";

// Use this for any horizontal row — flexDirection auto-flips on RTL
export const RowView = ({ style, ...props }: ViewProps) => (
  <View
    style={[
      styles.row,
      { flexDirection: I18nManager.isRTL ? "row-reverse" : "row" },
      style,
    ]}
    {...props}
  />
);

const styles = StyleSheet.create({
  row: { alignItems: "center" },
});
