import React from "react";
import { TouchableOpacity, Alert } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "../store/authStore";
import { LanguageToggle } from "../components/LanguageToggle";
import { AppText } from "../components/core/AppText";
import StudiesListScreen from "../screens/Studies/StudiesListScreen";
import StudyDetailScreen from "../screens/Studies/StudyDetailScreen";
import FormFillScreen from "../screens/Forms/FormFillScreen";
import SyncStatusScreen from "../screens/Sync/SyncStatusScreen";
import { AdminStack } from "./AdminStack";
import { Role } from "../types/enums";
import { AppStackParamList } from "./type";

const Stack = createNativeStackNavigator<AppStackParamList>();

export const AppStack = () => {
  const { t } = useTranslation();
  const { logout, user } = useAuthStore();

  const handleLogout = () => {
    Alert.alert(t("auth.logout"), t("auth.logoutConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("common.confirm"), style: "destructive", onPress: logout },
    ]);
  };

  const isAdmin = user?.role === Role.ADMIN;

  return (
    <Stack.Navigator
      screenOptions={{
        // RTL-aware back button label
        headerBackTitle: t("navigation.back"),
        headerRight: () => <LanguageToggle />,
      }}
    >
      <Stack.Screen
        name="StudiesList"
        component={StudiesListScreen}
        options={{
          title: t("navigation.studies"),
          headerLeft: () => (
            <TouchableOpacity onPress={handleLogout}>
              <AppText style={{ color: "#FF3B30", marginEnd: 8 }}>
                {t("auth.logout")}
              </AppText>
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen
        name="StudyDetail"
        component={StudyDetailScreen}
        options={{ title: t("studies.detailTitle") }}
      />
      <Stack.Screen
        name="FormFill"
        component={FormFillScreen}
        options={{ title: t("forms.screenTitle") }}
      />
      <Stack.Screen
        name="SyncStatus"
        component={SyncStatusScreen}
        options={{ title: t("sync.screenTitle") }}
      />
      {isAdmin && (
        <Stack.Screen
          name="AdminRoot"
          component={AdminStack}
          options={{ title: t("admin.screenTitle"), headerShown: false }}
        />
      )}
    </Stack.Navigator>
  );
};
