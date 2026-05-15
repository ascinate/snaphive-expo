import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Dimensions,
  StatusBar,
  FlatList,
  Alert
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/context/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEvents } from '@/context/EventContext';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 4) / 2; // 2 columns with minimal gap

export default function ProfileScreen() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const colorScheme = theme;
  const colors = Colors[colorScheme];
  const [activeTab, setActiveTab] = useState<'all' | 'private'>('all');
  const [user, setUser] = useState<any>(null);
  const { hives, fetchHives } = useEvents();

  useFocusEffect(
    useCallback(() => {
      loadUser();
      fetchHives();
    }, [])
  );

  const loadUser = async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      if (userStr) {
        setUser(JSON.parse(userStr));
      }
    } catch (e) {}
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        router.replace('/(auth)/login');
      }}
    ]);
  };

  const renderHeader = () => (
    <View style={styles.headerContent}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={toggleTheme}>
          <Ionicons name={theme === 'dark' ? 'sunny-outline' : 'moon-outline'} size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.logoText, { color: colors.text }]}>Snaphive</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={26} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Profile Info */}
      <View style={styles.profileSection}>
        <View style={styles.profileTopRow}>
          <View style={styles.avatarContainer}>
            <Image 
              source={{ uri: user?.profileImage || `https://i.pravatar.cc/150?u=${user?.id || user?._id || 'joshua'}` }} 
              style={styles.avatarImage} 
              contentFit="cover"
            />
          </View>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.text }]}>{hives.length}</Text>
              <Text style={[styles.statLabel, { color: colors.icon }]}>Hive</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {hives.reduce((acc, h) => acc + (h.images?.length || 0), 0)}
              </Text>
              <Text style={[styles.statLabel, { color: colors.icon }]}>Photos</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {hives.reduce((acc, h) => acc + (h.members?.length || 0), 0)}
              </Text>
              <Text style={[styles.statLabel, { color: colors.icon }]}>Members</Text>
            </View>
          </View>
        </View>
        
        <Text style={[styles.userName, { color: colors.text }]}>{user?.name || 'Loading...'}</Text>
        <Text style={[styles.userEmail, { color: colors.primary }]}>{user?.email || ''}</Text>

        <View style={styles.actionButtonsRow}>
          <TouchableOpacity 
            style={[styles.editButton, { borderColor: colors.text }]}
            onPress={() => router.push('/profile/edit')}
          >
            <Text style={[styles.editButtonText, { color: colors.text }]}>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.createButton}
            onPress={() => router.push('/(tabs)/create')}
          >
            <LinearGradient
              colors={colors.primaryGradient as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.createButtonGradient}
            >
              <Text style={styles.createButtonText}>Create Hive</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Premium Banner */}
        <TouchableOpacity 
          style={[styles.premiumBanner, { backgroundColor: theme === 'dark' ? '#1A1A1A' : '#F0F0F0' }]}
          onPress={() => router.push('/premium')}
        >
          <LinearGradient
            colors={['#FFD700', '#FFA500']}
            style={styles.premiumIcon}
          >
            <Ionicons name="sparkles" size={20} color="#FFF" />
          </LinearGradient>
          <View style={styles.premiumTextContainer}>
            <Text style={[styles.premiumTitle, { color: colors.text }]}>Go Premium</Text>
            <Text style={[styles.premiumSubtitle, { color: colors.icon }]}>Unlock AI Magic & Custom Filters</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.icon} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={[styles.tabsContainer, { backgroundColor: colors.surface }]}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'all' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setActiveTab('all')}
        >
          <Ionicons name="grid" size={24} color={activeTab === 'all' ? colors.primary : colors.icon} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'private' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setActiveTab('private')}
        >
          <Ionicons name="folder" size={24} color={activeTab === 'private' ? colors.primary : colors.icon} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderHiveItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={[styles.gridItem, { height: 250 }]}
      onPress={() => router.push(`/hive/${item._id}` as any)}
      activeOpacity={0.9}
    >
      <Image 
        source={{ uri: item.coverImage || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80' }} 
        style={styles.gridImage} 
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.8)'] as [string, string]}
        style={styles.gridGradient}
      >
        <Text style={styles.gridTime}>{new Date(item.createdAt).toLocaleDateString()}</Text>
        <View style={styles.gridContent}>
          <Text style={styles.gridTitle} numberOfLines={2}>{item.hiveName}</Text>
          <Text style={styles.gridUser}>{item.user?.name || 'User'}</Text>
          <Text style={styles.gridStats}>{item.members?.length || 0} Members · {item.images?.length || 0} Photos</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />
      <FlatList
        data={activeTab === 'all' ? hives : hives.filter(h => h.privacyMode === 'invite')}
        renderItem={renderHiveItem}
        keyExtractor={(item) => item._id}
        numColumns={2}
        ListHeaderComponent={renderHeader}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="images-outline" size={48} color={colors.icon} />
            <Text style={[styles.emptyText, { color: colors.icon, marginTop: 12 }]}>No hives found.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 100,
  },
  headerContent: {
    width: '100%',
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
  profileSection: {
    paddingHorizontal: 16,
    marginTop: 10,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#444',
    padding: 3,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
  },
  statsContainer: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-around',
    marginLeft: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
  },
  userEmail: {
    fontSize: 14,
    marginTop: 4,
    fontWeight: '500',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 12,
  },
  editButton: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000', // Assuming dark mode mostly
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  createButton: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    overflow: 'hidden',
  },
  createButtonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  friendsSection: {
    flexDirection: 'row',
    marginTop: 30,
    marginBottom: 20,
    gap: 20,
  },
  addFriendItem: {
    alignItems: 'center',
  },
  addFriendCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  friendItem: {
    alignItems: 'center',
  },
  friendAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 8,
  },
  friendName: {
    fontSize: 12,
    fontWeight: '500',
  },
  tabsContainer: {
    flexDirection: 'row',
    height: 50,
    marginTop: 10,
    marginBottom: 2, // Small gap for grid
  },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  gridItem: {
    width: COLUMN_WIDTH,
    marginBottom: 4,
    position: 'relative',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '100%', // Cover whole to put time at top, info at bottom
    justifyContent: 'space-between',
    padding: 10,
  },
  gridTime: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
    alignSelf: 'flex-end',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  gridContent: {
    marginTop: 'auto',
  },
  gridTitle: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  gridUser: {
    color: '#FFF',
    fontSize: 11,
    marginBottom: 4,
  },
  gridStats: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
  },
  premiumBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  premiumIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  premiumTextContainer: {
    flex: 1,
  },
  premiumTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  premiumSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    fontSize: 16,
  },
});
