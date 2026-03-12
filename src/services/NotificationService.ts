import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Configure how notifications appear when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: false,
    shouldShowList: false,
  }),
});

export const NotificationService = {
  async requestPermissions(): Promise<boolean> {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === "granted") return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === "granted";
  },

  async notifySyncComplete(syncedCount: number): Promise<void> {
    const granted = await NotificationService.requestPermissions();
    if (!granted) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "✅ Sync Complete",
        body:
          syncedCount === 1
            ? "1 observation synced successfully."
            : `${syncedCount} observations synced successfully.`,
      },
      trigger: null, // fire immediately
    });
  },

  async notifySyncFailed(failedCount: number): Promise<void> {
    const granted = await NotificationService.requestPermissions();
    if (!granted) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "⚠️ Sync Failed",
        body:
          failedCount === 1
            ? "1 observation failed to sync. Tap to retry."
            : `${failedCount} observations failed to sync. Tap to retry.`,
      },
      trigger: null,
    });
  },
};
