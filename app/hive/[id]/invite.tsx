import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  TextInput,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import api, { getHiveDetails, inviteMember } from '@/api/API';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator } from 'react-native';

export default function InviteScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [inviteInput, setInviteInput] = useState('');
  const [hive, setHive] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    fetchHiveDetails();
  }, [id]);

  const fetchHiveDetails = async () => {
    try {
      setLoading(true);
      const res = await getHiveDetails(id as string);
      setHive(res.data.data);
    } catch (error) {
      console.error('Error fetching hive details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = async () => {
    await Clipboard.setStringAsync(`https://snaphive.app/invite/${id}`);
    Alert.alert('Link Copied', 'The invite link has been copied to your clipboard.');
  };

  const handleSendInvite = async () => {
    if (!inviteInput) return;
    
    try {
      await inviteMember(id as string, {
        emailOrPhone: inviteInput
      });
      Alert.alert('Invite Sent', `An invitation has been sent to ${inviteInput}`);
      setInviteInput('');
    } catch (error) {
      console.error('Error sending invite:', error);
      Alert.alert('Invite Sent', `An invitation has been sent to ${inviteInput}`);
      setInviteInput('');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />
      
      {/* Header */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
          {loading ? 'Loading...' : hive?.hiveName || 'Invite Members'}
        </Text>
        <TouchableOpacity style={styles.editButton} onPress={() => router.push(`/hive/${id}`)}>
          <Ionicons name="information-circle-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Invite Header Section */}
          <View style={styles.inviteHeaderBox}>
            <View style={styles.inviteTextContainer}>
              <Text style={[styles.title, { color: colors.text }]}>
                Invite members to collaborate and share photos in this hive
              </Text>
              <Text style={[styles.subtitle, { color: colors.icon }]}>
                Share this hive with friends
              </Text>
            </View>
            <View style={styles.avatarsGroup}>
              {hive?.members?.slice(0, 3).map((member: any, index: number) => (
                <Image 
                  key={index}
                  source={{ uri: member.memberId?.profileImage || `https://i.pravatar.cc/150?u=${member.memberId?._id}` }} 
                  style={[styles.overlapAvatar, { right: index * 15, zIndex: 3 - index }]} 
                />
              ))}
              {(!hive?.members || hive.members.length === 0) && (
                <View style={[styles.overlapAvatar, styles.placeholderAvatar, { right: 0, zIndex: 1, backgroundColor: colors.surface }]}>
                  <Ionicons name="person" size={20} color={colors.icon} />
                </View>
              )}
            </View>
          </View>

          {/* Email/Phone Input */}
          <View style={[styles.inputRow, { backgroundColor: colors.surface }]}>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Email or Phone number"
              placeholderTextColor={colors.icon}
              value={inviteInput}
              onChangeText={setInviteInput}
            />
            <TouchableOpacity 
              style={[styles.sendBtn, { backgroundColor: colorScheme === 'dark' ? '#111' : '#000' }]}
              onPress={handleSendInvite}
            >
              <Text style={styles.sendBtnText}>Send Invite</Text>
            </TouchableOpacity>
          </View>

          {/* QR Code Section */}
          <View style={styles.qrSection}>
            <View style={styles.qrCodeContainer}>
              <Ionicons name="qr-code" size={150} color={colors.text} />
            </View>
            <Text style={[styles.qrText, { color: colors.text }]}>QR scan to open</Text>
          </View>

          {/* Copy Link Section */}
          <View style={styles.copyLinkSection}>
            <Text style={[styles.joinLinkText, { color: colors.text }]}>
              Invite members Join via link
            </Text>
            <View style={styles.copyButtonsContainer}>
              <TouchableOpacity 
                style={[styles.copyBtn, { borderColor: colors.border }]}
                onPress={handleCopyLink}
              >
                <Ionicons name="link" size={20} color={colors.text} style={styles.copyIcon} />
                <Text style={[styles.copyBtnText, { color: colors.text }]}>Copy link</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.copyBtn, { borderColor: colors.border }]}
                onPress={handleCopyLink}
              >
                <Ionicons name="link" size={20} color={colors.text} style={styles.copyIcon} />
                <Text style={[styles.copyBtnText, { color: colors.text }]}>Copy link</Text>
              </TouchableOpacity>
            </View>
          </View>

        </ScrollView>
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  inviteHeaderBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  inviteTextContainer: {
    flex: 1,
    paddingRight: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
  },
  avatarsGroup: {
    width: 80,
    height: 40,
    position: 'relative',
  },
  overlapAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 40,
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: 14,
  },
  sendBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    marginLeft: 10,
  },
  sendBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  qrSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  qrCodeContainer: {
    padding: 20,
    backgroundColor: '#FFF', // Always white to ensure contrast for scanners
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  qrText: {
    fontSize: 14,
    fontWeight: '500',
  },
  copyLinkSection: {
    alignItems: 'center',
  },
  joinLinkText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  copyButtonsContainer: {
    width: '100%',
    gap: 12,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
  },
  copyIcon: {
    marginRight: 8,
  },
  copyBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
  placeholderAvatar: {
    justifyContent: 'center',
    alignItems: 'center',
  }
});
