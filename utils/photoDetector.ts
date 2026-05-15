import * as MediaLibrary from 'expo-media-library';
import { Platform } from 'react-native';

export interface PhotoAsset {
  id: string;
  uri: string;
  filename: string;
  creationTime: number;
  dateString: string;
}

const getDateString = (timestamp: number) => {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return null;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const checkForNewCameraPhotos = async () => {
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      console.log('❌ MediaLibrary permission denied');
      return { hasNewPhotos: false, photoCount: 0, photos: [], photosByDate: {}, latestDate: null };
    }

    // Get photos from the last 3 days
    const today = new Date();
    const threeDaysAgo = new Date(today);
    threeDaysAgo.setDate(today.getDate() - 3);
    threeDaysAgo.setHours(0, 0, 0, 0);

    const assets = await MediaLibrary.getAssetsAsync({
      first: 100,
      mediaType: 'photo',
      sortBy: [[MediaLibrary.SortBy.creationTime, false]], // Newest first
      createdAfter: threeDaysAgo.getTime(),
    });

    if (assets.assets.length === 0) {
      return { hasNewPhotos: false, photoCount: 0, photos: [], photosByDate: {}, latestDate: null };
    }

    const photosByDate: Record<string, PhotoAsset[]> = {};
    const processedPhotos: PhotoAsset[] = [];

    assets.assets.forEach(asset => {
      const dateString = getDateString(asset.creationTime);
      if (!dateString) return;

      const photo: PhotoAsset = {
        id: asset.id,
        uri: asset.uri,
        filename: asset.filename,
        creationTime: asset.creationTime,
        dateString: dateString,
      };

      if (!photosByDate[dateString]) {
        photosByDate[dateString] = [];
      }

      // Limit to 10 photos per date for the preview
      if (photosByDate[dateString].length < 10) {
        photosByDate[dateString].push(photo);
        processedPhotos.push(photo);
      }
    });

    const dates = Object.keys(photosByDate).sort().reverse();
    const latestDate = dates.length > 0 ? dates[0] : null;

    return {
      hasNewPhotos: processedPhotos.length > 0,
      photoCount: processedPhotos.length,
      photos: processedPhotos,
      photosByDate: photosByDate,
      latestDate: latestDate,
    };
  } catch (error) {
    console.error('❌ Error checking photos:', error);
    return { hasNewPhotos: false, photoCount: 0, photos: [], photosByDate: {}, latestDate: null };
  }
};
