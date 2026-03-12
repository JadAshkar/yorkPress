import React, { useEffect } from "react";
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AppText } from "../../components/core/AppText";
import { AppInput } from "../../components/core/AppInput";
import { AppButton } from "../../components/core/AppButton";
import { LanguageToggle } from "../../components/LanguageToggle";
import { useAuthStore } from "../../store/authStore";

// Install: npm install @hookform/resolvers zod
const buildSchema = (t: (k: string) => string) =>
  z.object({
    email: z
      .string()
      .min(1, t("common.requiredField"))
      .email(t("auth.invalidEmailFormat")),
    password: z.string().min(1, t("common.requiredField")),
  });

type FormValues = { email: string; password: string };

export default function LoginScreen() {
  const { t } = useTranslation();
  const { login, isSubmitting, error, clearError } = useAuthStore();

  const schema = buildSchema(t);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (error) {
      Alert.alert(t("auth.login"), error, [
        { text: t("common.ok"), onPress: clearError },
      ]);
    }
  }, [error]);

  const onSubmit = (values: FormValues) => {
    login({ email: values.email, password: values.password });
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* Language Toggle */}
        <View style={styles.langRow}>
          <LanguageToggle />
        </View>

        {/* Header */}
        <View style={styles.header}>
          <AppText style={styles.title}>{t("auth.loginWelcome")}</AppText>
          <AppText style={styles.subtitle}>{t("auth.loginSubtitle")}</AppText>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value, onBlur } }) => (
              <AppInput
                label={t("auth.email")}
                placeholder={t("auth.emailPlaceholder")}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value, onBlur } }) => (
              <AppInput
                label={t("auth.password")}
                placeholder={t("auth.passwordPlaceholder")}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                secureTextEntry
              />
            )}
          />

          <AppButton
            label={t("auth.loginButton")}
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting}
            style={styles.loginBtn}
          />
        </View>

        {/* Dev hint — remove in production */}
        <View style={styles.hint}>
          <AppText style={styles.hintText}>
            user@research.com / password123
          </AppText>
          <AppText style={styles.hintText}>
            admin@research.com / admin123
          </AppText>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#F2F2F7" },
  container: { flexGrow: 1, padding: 24, justifyContent: "center" },
  langRow: { position: "absolute", top: 56, end: 24 },
  header: { marginBottom: 40, alignItems: "center" },
  title: { fontSize: 28, fontWeight: "700", color: "#1C1C1E", marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#8E8E93" },
  form: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  loginBtn: { marginTop: 8 },
  hint: { marginTop: 24, alignItems: "center", gap: 4 },
  hintText: { fontSize: 12, color: "#C7C7CC" },
});
