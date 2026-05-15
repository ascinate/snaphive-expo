import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Dimensions, 
  RefreshControl,
  StatusBar,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEvents } from '@/context/EventContext';
import { checkForNewCameraPhotos } from '@/utils/photoDetector';
import AutoSyncModal from '@/components/AutoSyncModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as MediaLibrary from 'expo-media-library';

const { width } = Dimensions.get('window');

// Mock data for Stories
const MOCK_STORIES = [
  { id: '1', name: 'James', image: 'https://i.pravatar.cc/150?u=james1', hasStory: true },
  { id: '2', name: 'James', image: 'https://i.pravatar.cc/150?u=james2', hasStory: true },
  { id: '3', name: 'Rosey', image: 'https://i.pravatar.cc/150?u=rosey', hasStory: true },
  { id: '4', name: 'Simons', image: 'https://i.pravatar.cc/150?u=simons', hasStory: true },
  { id: '5', name: 'Homie', image: 'https://i.pravatar.cc/150?u=homie', hasStory: true },
  { id: '6', name: 'Dan', image: 'https://i.pravatar.cc/150?u=dan', hasStory: true },
];

// Mock data for Feed
const MOCK_FEED = [
  {
    id: '1',
    user: {
      name: 'joshua_l',
      avatar: 'https://i.pravatar.cc/150?u=joshua',
      verified: true,
      location: 'Kolkata, India',
    },
    images: ['https://images.unsplash.com/photo-1516245834210-c4c142787335?auto=format&fit=crop&w=800&q=80'],
    likes: 0,
    comments: 20,
    caption: 'The game in Japan was amazing and I want to share some photos..',
    date: 'September 19',
  },
  {
    id: '2',
    user: {
      name: 'Dnaisa_l',
      avatar: 'https://i.pravatar.cc/150?u=dnaisa',
      verified: true,
      location: 'Tokyo, Japan',
    },
    images: ['https://images.unsplash.com/photo-1548690312-e3b507d8c110?auto=format&fit=crop&w=800&q=80'],
    likes: 125,
    comments: 42,
    caption: 'Sunset watching the elephants.',
    date: 'September 18',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { publicHives, hives, fetchPublicHives, fetchHives } = useEvents();

  // AutoSync State
  const [autoSyncVisible, setAutoSyncVisible] = useState(false);
  const [newPhotos, setNewPhotos] = useState<any[]>([]);
  const [photoData, setPhotoData] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  React.useEffect(() => {
    fetchPublicHives();
    fetchHives(); // Fetch user hives for auto-sync modal
    checkPhotos();
  }, []);

  const checkPhotos = async () => {
    try {
      const data = await checkForNewCameraPhotos();
      if (data.hasNewPhotos) {
        // Filter out photos that have already been handled
        const handledPhotosJson = await AsyncStorage.getItem('HANDLED_PHOTOS');
        const handledIds = handledPhotosJson ? JSON.parse(handledPhotosJson) : [];
        
        const freshPhotos = data.photos.filter((p: any) => !handledIds.includes(p.id));
        
        if (freshPhotos.length > 0) {
          setNewPhotos(freshPhotos);
          setPhotoData({ ...data, photos: freshPhotos, photoCount: freshPhotos.length });
          setAutoSyncVisible(true);
        }
      }
    } catch (error) {
      console.error('Error in checkPhotos:', error);
    }
  };

  const handleSkipSync = async () => {
    setAutoSyncVisible(false);
    // Mark these photos as handled so we don't ask again
    try {
      const handledPhotosJson = await AsyncStorage.getItem('HANDLED_PHOTOS');
      const handledIds = handledPhotosJson ? JSON.parse(handledPhotosJson) : [];
      const newHandledIds = [...handledIds, ...newPhotos.map(p => p.id)];
      await AsyncStorage.setItem('HANDLED_PHOTOS', JSON.stringify(newHandledIds));
    } catch (e) {
      console.error('Error saving handled photos:', e);
    }
  };

  const handleCreateFromSync = () => {
    setAutoSyncVisible(false);
    // Navigate to create hive with pre-selected photos (if supported)
    router.push({
      pathname: '/(tabs)/create',
      params: { autoSyncPhotos: JSON.stringify(newPhotos.map(p => p.uri)) }
    });
  };

  const handleUploadToHive = async (hiveId: string) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      if (!token || !userStr) return;
      const user = JSON.parse(userStr);

      // In a real app, we'd upload to Firebase here. For now, we'll mock it 
      // or assume the user will handle it. 
      // To keep it simple for the demo, we'll just mark as handled.
      
      await handleSkipSync();
      router.push(`/hive/${hiveId}`);
    } catch (error) {
      console.error('Error uploading to hive:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPublicHives();
    setRefreshing(false);
  };

  const renderStory = ({ item }: { item: typeof MOCK_STORIES[0] }) => (
    <View style={styles.storyItemContainer}>
      <LinearGradient
          colors={item.hasStory ? (colors.primaryGradient as [string, string]) : ['transparent', 'transparent'] as [string, string]}
        style={styles.storyGradient}
      >
        <View style={[styles.storyImageContainer, { backgroundColor: colors.background }]}>
          <Image source={{ uri: item.image }} style={styles.storyImage} />
        </View>
      </LinearGradient>
      <Text style={[styles.storyName, { color: colors.text }]} numberOfLines={1}>
        {item.name}
      </Text>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.topBar}>
        <TouchableOpacity 
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          onPress={() => router.push('/(tabs)/create')}
        >
          <Ionicons name="camera-outline" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.logoText, { color: colors.text }]}>Snaphive</Text>
        <TouchableOpacity hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}>
          <Ionicons name="person-add-outline" size={26} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.storiesSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Friends</Text>
        <FlatList
          data={MOCK_STORIES}
          renderItem={renderStory}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.storiesList}
        />
      </View>
    </View>
  );


  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});

  const toggleLike = (postId: string) => {
    setLikedPosts(prev => ({ ...prev, [postId]: !prev[postId] }));
  };

  const renderFeedPost = ({ item }: { item: any }) => {
    const isLiked = likedPosts[item._id];

    return (
      <TouchableOpacity 
        style={styles.postContainer}
        onPress={() => router.push(`/hive/${item._id}`)}
        activeOpacity={0.9}
      >
        <View style={styles.postHeader}>
          <View style={styles.postUserInfo}>
            <Image 
              source={{ uri: item.user?.profileImage || `https://i.pravatar.cc/150?u=${item.user?._id}` }} 
              style={styles.postAvatar} 
              contentFit="cover"
            />
            <View>
              <View style={styles.postNameRow}>
                <Text style={[styles.postUserName, { color: colors.text }]}>{item.user?.name || 'Anonymous'}</Text>
                {item.user?.verified && (
                  <Ionicons name="checkmark-circle" size={14} color="#1D9BF0" style={{ marginLeft: 4 }} />
                )}
              </View>
              <Text style={[styles.postLocation, { color: colors.icon }]}>
                {new Date(item.createdAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.inviteButton}
            onPress={() => router.push(`/hive/${item._id}/invite`)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.inviteButtonText}>+ Invite</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.postImageContainer}>
          <Image 
            source={{ uri: item.coverImage || 'https://images.unsplash.com/photo-1516245834210-c4c142787335?auto=format&fit=crop&w=800&q=80' }} 
            style={styles.postImage} 
            contentFit="cover"
            transition={300}
          />
          {item.images?.length > 1 && (
            <View style={styles.imageIndicator}>
              <Text style={styles.imageIndicatorText}>1/{item.images.length}</Text>
            </View>
          )}
        </View>

        <View style={styles.postActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => toggleLike(item._id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name={isLiked ? "heart" : "heart-outline"} size={28} color={isLiked ? colors.error : colors.text} />
            <Text style={[styles.actionText, { color: colors.text }]}>{(item.likes || 0) + (isLiked ? 1 : 0)}</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push(`/hive/${item._id}`)}
          >
            <Ionicons name="chatbubble-outline" size={24} color={colors.text} />
            <Text style={[styles.actionText, { color: colors.text }]}>{item.members?.length || 0}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.postContent}>
          <Text style={[styles.captionText, { color: colors.text }]}>
            <Text style={styles.captionUser}>{item.hiveName} </Text>
            {item.description}
          </Text>
          <Text style={[styles.postDate, { color: colors.icon }]}>
            {item.privacyMode === 'public' ? 'Public Hive' : 'Private Hive'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />
      <FlatList
        data={publicHives}
        renderItem={renderFeedPost}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={renderHeader}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          !refreshing ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="images-outline" size={48} color={colors.icon} />
              <Text style={[styles.emptyText, { color: colors.icon, marginTop: 12 }]}>
                No public hives found.
              </Text>
            </View>
          ) : null
        }
      />
      
      <AutoSyncModal
        visible={autoSyncVisible}
        photoCount={photoData?.photoCount || 0}
        photos={newPhotos}
        hives={hives}
        onSkip={handleSkipSync}
        onCreate={handleCreateFromSync}
        onUploadToHive={handleUploadToHive}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 100, // For bottom tab bar
  },
  headerContainer: {
    paddingBottom: 10,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  storiesSection: {
    marginTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(150, 150, 150, 0.1)',
    paddingBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  storiesList: {
    paddingHorizontal: 12,
  },
  storyItemContainer: {
    alignItems: 'center',
    width: 72,
    marginHorizontal: 4,
  },
  storyGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyImageContainer: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    padding: 2,
  },
  storyImage: {
    width: '100%',
    height: '100%',
    borderRadius: 28,
  },
  storyName: {
    fontSize: 11,
    marginTop: 6,
    fontWeight: '500',
  },
  postContainer: {
    marginBottom: 24,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  postUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  postAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  postNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  postUserName: {
    fontSize: 14,
    fontWeight: '700',
  },
  postLocation: {
    fontSize: 11,
    marginTop: 2,
  },
  inviteButton: {
    backgroundColor: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  inviteButtonText: {
    color: '#000',
    fontSize: 12,
    fontWeight: '700',
  },
  postImageContainer: {
    position: 'relative',
  },
  postImage: {
    width: width,
    height: width * 1.1, // Aspect ratio from Figma
  },
  imageIndicator: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  imageIndicatorText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  postActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  postContent: {
    paddingHorizontal: 16,
  },
  captionText: {
    fontSize: 14,
    lineHeight: 20,
  },
  captionUser: {
    fontWeight: '700',
  },
  postDate: {
    fontSize: 11,
    marginTop: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
});
