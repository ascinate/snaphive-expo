import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebaseConfig";

export const uploadImageToFirebase = async (uri: string, userId: string, hiveId: string = 'cover'): Promise<string> => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();

    const uniqueId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const ext = uri.toLowerCase().endsWith('.mp4') ? 'mp4' : 'jpg';
    const filename = `hives/${userId}/${hiveId}/${uniqueId}.${ext}`;

    const storageRef = ref(storage, filename);
    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);
    
    return downloadURL;
  } catch (error) {
    console.error("Firebase upload error:", error);
    throw error;
  }
};
