import React from "react";
import {
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useTranslation } from "react-i18next";
import { AppText } from "../core/AppText";
import { AppButton } from "../core/AppButton";

interface Props {
  photoUris: string[];
  onChange: (uris: string[]) => void;
  error?: string;
}

export const PhotoQuestion = ({ photoUris, onChange, error }: Props) => {
  const { t } = useTranslation();

  const requestAndPick = async (useCamera: boolean) => {
    const { status } = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        t("forms.photoPermissionTitle"),
        t("forms.photoPermissionMessage"),
      );
      return;
    }

    const result = useCamera
      ? await ImagePicker.launchCameraAsync({
          quality: 0.7,
          allowsEditing: true,
        })
      : await ImagePicker.launchImageLibraryAsync({
          quality: 0.7,
          allowsMultipleSelection: true,
        });

    if (!result.canceled) {
      const uris = result.assets.map((a) => a.uri);
      onChange([...photoUris, ...uris]);
    }
  };

  const showPickerOptions = () => {
    Alert.alert(t("forms.choosePhotoSource"), undefined, [
      { text: t("forms.takePhoto"), onPress: () => requestAndPick(true) },
      {
        text: t("forms.chooseFromGallery"),
        onPress: () => requestAndPick(false),
      },
      { text: t("common.cancel"), style: "cancel" },
    ]);
  };

  const removePhoto = (index: number) => {
    onChange(photoUris.filter((_, i) => i !== index));
  };

  return (
    <View style={styles.container}>
      <AppText style={styles.label}>{t("forms.attachPhoto")} *</AppText>

      {photoUris.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.previewRow}
        >
          {photoUris.map((uri, index) => (
            <View key={uri} style={styles.previewWrapper}>
              <Image source={{ uri }} style={styles.preview} />
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => removePhoto(index)}
              >
                <AppText style={styles.removeText}>✕</AppText>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      <AppButton
        label={`+ ${t("forms.addPhoto")}`}
        onPress={showPickerOptions}
        variant="secondary"
      />

      {error && <AppText style={styles.error}>{error}</AppText>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#3C3C43",
    marginBottom: 10,
  },
  previewRow: { marginBottom: 12 },
  previewWrapper: { marginEnd: 10, position: "relative" },
  preview: { width: 90, height: 90, borderRadius: 10 },
  removeBtn: {
    position: "absolute",
    top: -6,
    end: -6,
    backgroundColor: "#FF3B30",
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  removeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  error: { fontSize: 12, color: "#FF3B30", marginTop: 8 },
});
