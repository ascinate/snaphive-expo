import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Dimensions,
  StatusBar,
  ActivityIndicator,
  ScrollView,
  Platform,
  Modal,
  FlatList
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { getHiveDetails, uploadHiveMedia } from '@/api/API';
import * as ImagePicker from 'expo-image-picker';
import { uploadImageToFirebase } from '@/utils/firebaseUpload';
import { Alert, TextInput, KeyboardAvoidingView } from 'react-native';
import { collection, addDoc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/utils/firebaseConfig';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = width / 3;

// Mock Data
const MOCK_GALLERY = [
  { id: '1', uri: 'https://images.unsplash.com/photo-1516245834210-c4c142787335?auto=format&fit=crop&w=400&q=80' },
  { id: '2', uri: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80' },
  { id: '3', uri: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80' },
  { id: '4', uri: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=400&q=80' },
  { id: '5', uri: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=400&q=80' },
  { id: '6', uri: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80' },
  { id: '7', uri: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=400&q=80' },
  { id: '8', uri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80' },
  { id: '9', uri: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80' },
];

export default function HiveDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [activeTab, setActiveTab] = useState('Gallery');
  const [hive, setHive] = useState<any>(null);
  const [media, setMedia] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);

  // Chat State
  const [messages, setMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [loggedUser, setLoggedUser] = useState<any>(null);

  React.useEffect(() => {
    fetchHiveDetails();

    const loadUser = async () => {
      const uStr = await AsyncStorage.getItem('user');
      if (uStr) setLoggedUser(JSON.parse(uStr));
    };
    loadUser();

    if (!id) return;
    const msgRef = collection(db, 'hives', id as string, 'messages');
    const q = query(msgRef, orderBy('createdAt', 'asc'));

    const unsub = onSnapshot(q, (snap) => {
      const msgs = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      }));
      setMessages(msgs);
    });

    return () => unsub();
  }, [id]);

  const fetchHiveDetails = async () => {
    try {
      setLoading(true);
      const res = await getHiveDetails(id as string);
      
      const hiveData = res.data.data;
      setHive(hiveData);
      
      const combinedMedia = [
        ...(hiveData.images || []).map((img: any) => ({ ...img, type: 'image' })),
        ...(hiveData.videos || []).map((vid: any) => ({ ...vid, type: 'video' }))
      ];
      setMedia(combinedMedia);
    } catch (error) {
      console.error('Error fetching hive details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) return;

      setUploadingMedia(true);
      const asset = result.assets[0];

      const userStr = await AsyncStorage.getItem('user');
      if (!userStr) throw new Error('Not logged in');
      const user = JSON.parse(userStr);

      const downloadUrl = await uploadImageToFirebase(asset.uri, user.id || user._id, id as string);

      await uploadHiveMedia(id as string, asset.type === 'video' ? 'videos' : 'images', [downloadUrl]);

      await fetchHiveDetails();
    } catch (error) {
      console.error('Error uploading media:', error);
      Alert.alert('Error', 'Failed to upload media. Please try again.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleCameraCapture = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) return;

      setUploadingMedia(true);
      const asset = result.assets[0];

      const userStr = await AsyncStorage.getItem('user');
      if (!userStr) throw new Error('Not logged in');
      const user = JSON.parse(userStr);

      const downloadUrl = await uploadImageToFirebase(asset.uri, user.id || user._id, id as string);

      await uploadHiveMedia(id as string, asset.type === 'video' ? 'videos' : 'images', [downloadUrl]);

      await fetchHiveDetails();
    } catch (error) {
      console.error('Error capturing media:', error);
      Alert.alert('Error', 'Failed to capture or upload media.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !loggedUser) return;
    
    try {
      await addDoc(collection(db, 'hives', id as string, 'messages'), {
        text: chatInput,
        senderId: loggedUser.id || loggedUser._id,
        senderName: loggedUser.name,
        senderImage: loggedUser.profileImage || `https://i.pravatar.cc/150?u=${loggedUser.id || loggedUser._id}`,
        createdAt: new Date()
      });
      setChatInput('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const TABS = ['Gallery', 'Chat', 'AI Magic', `Members (${hive?.members?.length || 0})`];

  const renderHeader = () => (
    <View style={styles.headerContent}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>{hive?.hiveName || 'Loading...'}</Text>
        <TouchableOpacity style={styles.editButton}>
          <Ionicons name="pencil" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtonsRow}>
        <TouchableOpacity 
          style={[styles.actionBtn, styles.actionBtnOutline, { borderColor: colors.border }]}
          onPress={handleAddImage}
          disabled={uploadingMedia}
        >
          {uploadingMedia ? (
            <ActivityIndicator size="small" color={colors.text} style={styles.btnIcon} />
          ) : (
            <Ionicons name="add" size={18} color={colors.text} style={styles.btnIcon} />
          )}
          <Text style={[styles.actionBtnText, { color: colors.text }]}>
            {uploadingMedia ? 'Uploading...' : 'Add image'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionBtn, { backgroundColor: colorScheme === 'dark' ? '#111' : '#000' }]}
          onPress={() => router.push(`/hive/${id}/invite`)}
        >
          <Text style={[styles.actionBtnText, { color: '#FFF' }]}>Invite Members</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.cameraIconBtn}
          onPress={handleCameraCapture}
          disabled={uploadingMedia}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
        >
          {uploadingMedia ? (
            <ActivityIndicator size="small" color={colors.text} />
          ) : (
            <Ionicons name="camera-outline" size={24} color={colors.text} />
          )}
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {TABS.map((tab) => (
          <TouchableOpacity 
            key={tab} 
            style={styles.tab}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[
              styles.tabText, 
              { color: activeTab === tab ? colors.text : colors.icon },
              activeTab === tab && styles.tabTextActive
            ]}>
              {tab}
            </Text>
            {activeTab === tab && (
              <View style={[styles.tabIndicator, { backgroundColor: colors.text }]} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderGalleryItem = ({ item, index }: { item: any, index: number }) => (
    <TouchableOpacity 
      style={styles.gridCell}
      onPress={() => setSelectedImageIndex(index)}
    >
      <Image 
        source={{ uri: item.url || item.uri }} 
        style={styles.gridImage} 
        contentFit="cover" 
      />
      {item.type === 'video' && (
        <View style={styles.videoIcon}>
          <Ionicons name="play" size={20} color="#FFF" />
        </View>
      )}
    </TouchableOpacity>
  );

  const renderMembers = () => (
    <View style={styles.membersList}>
      {hive?.members?.map((member: any, index: number) => (
        <View key={index} style={styles.memberItem}>
          <Image 
            source={{ uri: member.memberId?.profileImage || `https://i.pravatar.cc/150?u=${member.memberId?._id}` }} 
            style={styles.memberAvatar} 
          />
          <View>
            <Text style={[styles.memberName, { color: colors.text }]}>{member.memberId?.name || 'User'}</Text>
            <Text style={[styles.memberStatus, { color: colors.icon }]}>{member.status}</Text>
          </View>
        </View>
      ))}
    </View>
  );

  const renderChat = () => (
    <View style={styles.chatContainer}>
      {messages.map(item => {
        const isMe = item.senderId === (loggedUser?.id || loggedUser?._id);
        return (
          <View key={item.id} style={[styles.messageWrapper, isMe ? styles.messageMe : styles.messageOther]}>
            {!isMe && <Image source={{ uri: item.senderImage }} style={styles.messageAvatar} />}
            <View style={[styles.messageBubble, isMe ? styles.messageBubbleMe : styles.messageBubbleOther]}>
              {!isMe && <Text style={[styles.messageSender, { color: colors.primary }]}>{item.senderName}</Text>}
              <Text style={[styles.messageText, isMe ? { color: '#000' } : { color: colors.text }]}>{item.text}</Text>
              <Text style={[styles.messageTime, isMe ? { color: 'rgba(0,0,0,0.5)' } : { color: colors.icon }]}>
                {item.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          </View>
        );
      })}
      {messages.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.icon }]}>No messages yet. Start the conversation!</Text>
        </View>
      )}
    </View>
  );
  const renderAIMagic = () => (
    <View style={styles.premiumEmptyContainer}>
      <LinearGradient
        colors={['#FF0080', '#7928CA'] as [string, string]}
        style={styles.aiMagicIcon}
      >
        <Ionicons name="sparkles" size={40} color="#FFF" />
      </LinearGradient>
      <Text style={[styles.premiumTitle, { color: colors.text }]}>AI Magic</Text>
      <Text style={[styles.premiumSubtitle, { color: colors.icon }]}>
        Transform your photos with AI enhancements, background removal, and smart filters.
      </Text>
      <TouchableOpacity 
        style={[styles.premiumButton, { backgroundColor: colors.text }]}
        onPress={() => router.push('/premium')}
      >
        <Text style={[styles.premiumButtonText, { color: colors.background }]}>Unlock with Premium</Text>
      </TouchableOpacity>
    </View>
  );


  if (loading) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <FlatList
          data={activeTab === 'Gallery' ? (media.length > 0 ? media : MOCK_GALLERY) : []}
          renderItem={({ item, index }: { item: any; index: number }) => renderGalleryItem({ item, index })}
          keyExtractor={(_: any, index: number) => index.toString()}
          numColumns={3}
          ListHeaderComponent={renderHeader}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={activeTab === 'Chat' ? { paddingBottom: 100 } : {}}
          ListEmptyComponent={
            activeTab === `Members (${hive?.members?.length || 0})` ? renderMembers() :
            activeTab === 'Chat' ? renderChat() :
            activeTab === 'AI Magic' ? renderAIMagic() :
            (
              <View style={styles.emptyContainer}>
                <Text style={[styles.emptyText, { color: colors.icon }]}>{activeTab} coming soon...</Text>
              </View>
            )
          }
        />
        {activeTab === 'Chat' && (
          <View style={[styles.chatInputContainer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
            <TextInput
              style={[styles.chatInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
              placeholder="Type a message..."
              placeholderTextColor={colors.icon}
              value={chatInput}
              onChangeText={setChatInput}
            />
            <TouchableOpacity style={[styles.sendBtn, { backgroundColor: colors.primary }]} onPress={handleSendMessage}>
              <Ionicons name="send" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>

      {/* Lightbox Modal */}
      <Modal
        visible={selectedImageIndex !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedImageIndex(null)}
      >
        <View style={styles.lightboxContainer}>
          <TouchableOpacity 
            style={styles.lightboxClose}
            onPress={() => setSelectedImageIndex(null)}
          >
            <Ionicons name="close" size={32} color="#FFF" />
          </TouchableOpacity>
          
          {selectedImageIndex !== null && (
            <Image 
              source={{ uri: (media.length > 0 ? media : MOCK_GALLERY)[selectedImageIndex].url || (media.length > 0 ? media : MOCK_GALLERY)[selectedImageIndex].uri }}
              style={styles.lightboxImage}
              contentFit="contain"
            />
          )}

          {/* Simple Navigation */}
          <View style={styles.lightboxNav}>
            <TouchableOpacity 
              onPress={() => selectedImageIndex! > 0 && setSelectedImageIndex(selectedImageIndex! - 1)}
              style={selectedImageIndex! === 0 && { opacity: 0.3 }}
            >
              <Ionicons name="chevron-back" size={40} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => {
                const total = (media.length > 0 ? media : MOCK_GALLERY).length;
                if (selectedImageIndex! < total - 1) {
                  setSelectedImageIndex(selectedImageIndex! + 1);
                }
              }}
              style={selectedImageIndex! === (media.length > 0 ? media : MOCK_GALLERY).length - 1 && { opacity: 0.3 }}
            >
              <Ionicons name="chevron-forward" size={40} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContent: {
    paddingBottom: 4,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  editButton: {
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginHorizontal: 16,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginTop: 8,
    alignItems: 'center',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBtnOutline: {
    borderWidth: 1,
  },
  btnIcon: {
    marginRight: 6,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  cameraIconBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(150, 150, 150, 0.1)',
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 4,
    position: 'relative',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  tabTextActive: {
    fontWeight: '700',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 2,
  },
  gridCell: {
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH,
    padding: 1, // Slight gap for realism
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
  },
  videoIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 12,
    padding: 4,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  membersList: {
    padding: 16,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
  },
  memberAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '700',
  },
  memberStatus: {
    fontSize: 13,
    marginTop: 2,
  },
  chatContainer: {
    padding: 16,
  },
  messageWrapper: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-end',
  },
  messageMe: {
    justifyContent: 'flex-end',
  },
  messageOther: {
    justifyContent: 'flex-start',
  },
  messageAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 20,
  },
  messageBubbleMe: {
    backgroundColor: '#FFE49A',
    borderBottomRightRadius: 4,
  },
  messageBubbleOther: {
    backgroundColor: 'rgba(150,150,150,0.1)',
    borderBottomLeftRadius: 4,
  },
  messageSender: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  messageTime: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  chatInputContainer: {
    flexDirection: 'row',
    padding: 12,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    alignItems: 'center',
    borderTopWidth: 1,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  chatInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  premiumEmptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiMagicIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#FF0080',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  premiumTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 10,
  },
  premiumSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  premiumButton: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 30,
  },
  premiumButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  lightboxContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lightboxClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 10,
  },
  lightboxImage: {
    width: width,
    height: width * 1.5,
  },
  lightboxNav: {
    position: 'absolute',
    bottom: 50,
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
  },
});
