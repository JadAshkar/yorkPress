import * as FileSystem from 'expo-file-system/legacy';
import { generateId } from './uuid';

const PHOTOS_DIR = `${FileSystem.documentDirectory}observation_photos/`;

async function ensureDir(): Promise<void> {
  const info = await FileSystem.getInfoAsync(PHOTOS_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(PHOTOS_DIR, { intermediates: true });
  }
}

export async function savePhotoToPermanentStorage(
  tempUri: string
): Promise<string> {
  await ensureDir();
  const extension = tempUri.split('.').pop() ?? 'jpg';
  const fileName = `${generateId()}.${extension}`;
  const destUri = `${PHOTOS_DIR}${fileName}`;
  await FileSystem.copyAsync({ from: tempUri, to: destUri });
  return destUri; // permanent URI
}

export async function deletePhoto(permanentUri: string): Promise<void> {
  const info = await FileSystem.getInfoAsync(permanentUri);
  if (info.exists) {
    await FileSystem.deleteAsync(permanentUri, { idempotent: true });
  }
}

export async function deleteAllPhotosForObservation(
  photoUris: string[]
): Promise<void> {
  await Promise.all(photoUris.map((uri) => deletePhoto(uri)));
}
