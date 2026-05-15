import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  Switch,
  Alert,
  StatusBar,
  Dimensions,
  TextInput,
  FlatList,
  ActivityIndicator
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemedButton } from '@/components/ThemedButton';
import { ThemedInput } from '@/components/ThemedInput';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { createHive } from '@/api/API';
import { useEvents } from '@/context/EventContext';
import { uploadImageToFirebase } from '@/utils/firebaseUpload';
import { checkForNewCameraPhotos, PhotoAsset } from '@/utils/photoDetector';

const { width } = Dimensions.get('window');
const GRID_SPACING = 2;
const COLUMN_WIDTH = (width - (GRID_SPACING * 2)) / 3;

// Mock photos for the grid
const MOCK_GALLERY = [
  { id: '1', uri: 'https://images.unsplash.com/photo-1516245834210-c4c142787335?auto=format&fit=crop&w=400&q=80' },
  { id: '2', uri: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80' },
  { id: '3', uri: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80' },
  { id: '4', uri: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=400&q=80' },
  { id: '5', uri: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=400&q=80' },
  { id: '6', uri: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80' },
  { id: '7', uri: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=400&q=80' },
  { id: '8', uri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80' },
];

export default function CreateScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { fetchHives, fetchPublicHives } = useEvents();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Form State
  const [step, setStep] = useState(1);
  const [caption, setCaption] = useState('');
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  
  // Step 2 State
  const [hiveName, setHiveName] = useState('');
  const [hiveDescription, setHiveDescription] = useState('');
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [privacy, setPrivacy] = useState<'public' | 'invite'>('public');
  const [isTemporary, setIsTemporary] = useState(false);
  const [adminControl, setAdminControl] = useState(false);

  // Recent Photos
  const [recentPhotos, setRecentPhotos] = useState<PhotoAsset[]>([]);
  const [fetchingPhotos, setFetchingPhotos] = useState(false);

  React.useEffect(() => {
    loadUser();
    if (step === 1) {
      loadRecentPhotos();
    }
  }, [step]);

  const loadUser = async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      if (userStr) setUser(JSON.parse(userStr));
    } catch (e) {
      console.error(e);
    }
  };

  const loadRecentPhotos = async () => {
    try {
      setFetchingPhotos(true);
      const data = await checkForNewCameraPhotos();
      setRecentPhotos(data.photos);
    } catch (error) {
      console.error('Error loading recent photos:', error);
    } finally {
      setFetchingPhotos(false);
    }
  };

  const togglePhotoSelection = (uri: string) => {
    if (selectedPhotos.includes(uri)) {
      setSelectedPhotos(selectedPhotos.filter(p => p !== uri));
    } else {
      setSelectedPhotos([...selectedPhotos, uri]);
    }
  };

  const pickCoverImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setCoverImage(result.assets[0].uri);
    }
  };

  const handlePublish = async () => {
    if (!hiveName || !coverImage) {
      Alert.alert('Missing Information', 'Please provide a name and cover image for your Hive.');
      return;
    }

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      if (!token || !user) {
        Alert.alert('Error', 'You must be logged in to create a hive.');
        return;
      }
      
      // Upload cover image to Firebase first
      const coverImageUrl = await uploadImageToFirebase(coverImage, user.id || user._id, 'cover');

      const payload = {
        hiveName,
        description: hiveDescription || "No description",
        privacyMode: privacy,
        isTemporary,
        adminMessageControl: adminControl,
        coverImage: coverImageUrl,
        eventDate: isTemporary ? new Date().toISOString() : "",
        startTime: isTemporary ? new Date().toISOString() : "",
        endTime: isTemporary ? new Date().toISOString() : "",
        expiryDate: isTemporary ? new Date().toISOString() : "",
      };

      const res = await createHive(payload);

      if (res.data.success) {
        // Refresh feeds
        await fetchHives();
        await fetchPublicHives();

        Alert.alert('Success', 'Your Hive has been published!', [
          { text: 'OK', onPress: () => {
            // Reset state
            setStep(1);
            setSelectedPhotos([]);
            setCaption('');
            setHiveName('');
            setHiveDescription('');
            setCoverImage(null);
            router.replace('/(tabs)');
          }}
        ]);
      } else {
        throw new Error(res.data.message || 'Failed to create hive');
      }
    } catch (error: any) {
      console.error('Create Hive Error:', error);
      Alert.alert('Error', error.response?.data?.message || error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const renderUserInfo = () => (
    <View style={styles.userInfoRow}>
      <Image 
        source={{ uri: user?.profileImage || 'https://i.pravatar.cc/150?u=joshua' }} 
        style={styles.userAvatar} 
        contentFit="cover"
      />
      <View>
        <Text style={[styles.userName, { color: colors.text }]}>{user?.name || 'User'}</Text>
        <Text style={[styles.userEmail, { color: colors.icon }]}>{user?.email || 'email@example.com'}</Text>
      </View>
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      {renderUserInfo()}
      <TextInput
        style={[styles.captionInput, { color: colors.text }]}
        placeholder="Write to somethings..."
        placeholderTextColor={colors.icon}
        value={caption}
        onChangeText={setCaption}
        multiline
      />
      <View style={[styles.galleryHeader, { backgroundColor: colors.surface }]}>
        <Text style={[styles.galleryTitle, { color: colors.text }]}>Recently Photos</Text>
        <TouchableOpacity 
          style={[styles.continueBtn, { backgroundColor: colors.primary }]}
          onPress={() => setStep(2)}
        >
          <Text style={styles.continueBtnText}>Continue</Text>
        </TouchableOpacity>
      </View>
      {fetchingPhotos ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={[{ id: 'camera', uri: 'camera' }, ...recentPhotos]}
          keyExtractor={item => item.id}
          numColumns={3}
          renderItem={({ item }: { item: any }) => {
            if (item.id === 'camera') {
              return (
                <TouchableOpacity 
                  style={[styles.gridCell, styles.cameraCell, { backgroundColor: colors.surface }]}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="camera-outline" size={32} color={colors.text} />
                </TouchableOpacity>
              );
            }
            const isSelected = selectedPhotos.includes(item.uri);
            return (
              <TouchableOpacity 
                style={styles.gridCell}
                onPress={() => togglePhotoSelection(item.uri)}
              >
                <Image 
                  source={{ uri: item.uri }} 
                  style={styles.gridImage} 
                  contentFit="cover"
                  transition={200}
                />
                {isSelected && (
                  <View style={[styles.selectedOverlay, { backgroundColor: colors.primary + '80' }]}>
                    <Ionicons name="checkmark-circle" size={24} color="#FFF" />
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
          contentContainerStyle={styles.galleryGrid}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );

  const renderStep2 = () => (
    <ScrollView style={styles.stepContainer} showsVerticalScrollIndicator={false}>
      {renderUserInfo()}
      
      {/* Selected Photos Strip */}
      {selectedPhotos.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.selectedPhotosStrip}>
          {selectedPhotos.map((uri, idx) => (
            <View key={idx} style={styles.selectedPhotoContainer}>
              <Image 
                source={{ uri }} 
                style={styles.selectedPhoto} 
                contentFit="cover"
              />
              <TouchableOpacity 
                style={styles.removePhotoBtn}
                onPress={() => togglePhotoSelection(uri)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close-circle" size={20} color="#FFF" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Form Fields */}
      <View style={styles.formSection}>
        <ThemedInput
          label="Hive Name *"
          placeholder="Enter hive name"
          value={hiveName}
          onChangeText={setHiveName}
        />
        <ThemedInput
          label="Description"
          placeholder="Description..."
          value={hiveDescription}
          onChangeText={setHiveDescription}
          multiline
          numberOfLines={3}
          style={styles.textArea}
        />

        <Text style={[styles.label, { color: colors.text, marginTop: 10 }]}>Upload Your hive cover image</Text>
        <TouchableOpacity 
          style={[styles.coverUploadBox, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={pickCoverImage}
        >
          {coverImage ? (
            <Image source={{ uri: coverImage }} style={styles.coverImagePreview} />
          ) : (
            <Text style={[styles.uploadText, { color: colors.icon }]}>Upload your cover image</Text>
          )}
        </TouchableOpacity>

        {/* Privacy Toggles */}
        <View style={styles.toggleRow}>
          <TouchableOpacity 
            style={[styles.pillBtn, privacy === 'public' ? { backgroundColor: colors.surface } : { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border }]}
            onPress={() => setPrivacy('public')}
          >
            <Text style={[styles.pillBtnText, { color: colors.text }]}>Public</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.pillBtn, privacy === 'invite' ? { backgroundColor: '#FFF' } : { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border }]}
            onPress={() => setPrivacy('invite')}
          >
            <Text style={[styles.pillBtnText, { color: privacy === 'invite' ? '#000' : colors.text }]}>Invite only</Text>
          </TouchableOpacity>
        </View>

        {/* Switches */}
        <View style={styles.switchRow}>
          <Text style={[styles.switchLabel, { color: colors.text }]}>Temporary event hive</Text>
          <Switch
            value={isTemporary}
            onValueChange={setIsTemporary}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={[styles.switchLabel, { color: colors.text }]}>Admin Message Control</Text>
          <Switch
            value={adminControl}
            onValueChange={setAdminControl}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity 
            style={[styles.cancelBtn, { borderColor: colors.border }]}
            onPress={() => setStep(1)}
          >
            <Text style={[styles.cancelBtnText, { color: colors.text }]}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.publishBtn, { backgroundColor: colors.primary, opacity: loading ? 0.7 : 1 }]}
            onPress={handlePublish}
            disabled={loading}
          >
            <Text style={styles.publishBtnText}>{loading ? 'Publishing...' : 'Publish'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />
      <View style={styles.topBar}>
        <TouchableOpacity 
          onPress={() => step === 2 ? setStep(1) : router.back()} 
          style={styles.backButton}
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
        >
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>New Hive</Text>
        <Text style={[styles.stepText, { color: colors.icon }]}>Step {step}/2</Text>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {step === 1 ? renderStep1() : renderStep2()}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  stepText: {
    fontSize: 14,
    width: 40,
    textAlign: 'right',
  },
  stepContainer: {
    flex: 1,
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
  },
  userEmail: {
    fontSize: 13,
    marginTop: 2,
  },
  captionInput: {
    fontSize: 16,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  galleryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  galleryTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  continueBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  continueBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
  },
  galleryGrid: {
    paddingBottom: 100,
  },
  gridCell: {
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH,
    marginRight: GRID_SPACING,
    marginBottom: GRID_SPACING,
    position: 'relative',
  },
  cameraCell: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  selectedOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedPhotosStrip: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  selectedPhotoContainer: {
    position: 'relative',
    marginRight: 10,
  },
  selectedPhoto: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 10,
  },
  formSection: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  coverUploadBox: {
    height: 120,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    overflow: 'hidden',
  },
  coverImagePreview: {
    width: '100%',
    height: '100%',
  },
  uploadText: {
    fontSize: 14,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  pillBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pillBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  switchLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 20,
  },
  cancelBtn: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
  publishBtn: {
    flex: 1,
    height: 50,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  publishBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
});
