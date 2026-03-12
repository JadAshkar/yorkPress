import React from "react";
import { View, StyleSheet } from "react-native";
import { AppText } from "./AppText";

interface Props {
  message: string;
  icon?: string;
}

export const EmptyView = ({ message, icon = "📭" }: Props) => (
  <View style={styles.container}>
    <AppText style={styles.icon}>{icon}</AppText>
    <AppText style={styles.message}>{message}</AppText>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 12,
  },
  icon: { fontSize: 48 },
  message: { fontSize: 15, color: "#8E8E93", textAlign: "center" },
});
