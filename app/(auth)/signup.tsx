import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  TouchableOpacity,
  StatusBar
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemedButton } from '@/components/ThemedButton';
import { ThemedInput } from '@/components/ThemedInput';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  FadeInDown, 
  FadeInUp 
} from 'react-native-reanimated';
import { registerUser } from '@/api/API';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

export default function SignupScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  // Payload will be constructed inside handleSignup

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Missing Info', 'Please fill in all fields.');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        name,
        email,
        password,
        phone,
      };

      const res = await registerUser(payload);

      if (res.data && res.data.message.toLowerCase().includes('otp sent')) {
        router.push({
          pathname: '/(auth)/otp',
          params: { 
            email: payload.email, 
            phone: payload.phone 
          }
        });
      } else if (res.data && res.data.token) {
        // Fallback if OTP is disabled on backend
        await AsyncStorage.setItem('token', res.data.token);
        await AsyncStorage.setItem('user', JSON.stringify(res.data.user));
        router.replace('/(tabs)');
      } else {
        Alert.alert('Signup Failed', res.data.message || 'Invalid response from server.');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      const message = error.response?.data?.message || 'Something went wrong. Please try again.';
      Alert.alert('Signup Failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>

          <Animated.View 
            entering={FadeInDown.delay(200).duration(1000)}
            style={styles.header}
          >
            <Text style={[styles.title, { color: colors.text }]}>Create Account</Text>
            <Text style={[styles.subtitle, { color: colors.icon }]}>
              Join the hive and start sharing your moments
            </Text>
          </Animated.View>

          <Animated.View 
            entering={FadeInDown.delay(400).duration(1000)}
            style={styles.form}
          >
            <ThemedInput
              label="Full Name"
              placeholder="Enter your full name"
              value={name}
              onChangeText={setName}
              icon="person-outline"
            />

            <ThemedInput
              label="Email"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              icon="mail-outline"
              autoCapitalize="none"
              keyboardType="email-address"
            />
            
            <ThemedInput
              label="Password"
              placeholder="Create a password"
              value={password}
              onChangeText={setPassword}
              icon="lock-closed-outline"
              secureTextEntry
            />
            <ThemedInput
              label="Phone"
              placeholder="Enter your phone number"
              value={phone}
              onChangeText={setPhone}
              icon="call-outline"
              keyboardType="phone-pad"
            />

            <View style={styles.termsContainer}>
              <Text style={[styles.termsText, { color: colors.icon }]}>
                By signing up, you agree to our{' '}
                <Text style={{ color: colors.primary, fontWeight: '700' }}>Terms</Text> and{' '}
                <Text style={{ color: colors.primary, fontWeight: '700' }}>Privacy Policy</Text>
              </Text>
            </View>

            <ThemedButton 
              title="Sign Up" 
              onPress={handleSignup} 
              loading={loading}
              style={styles.signupButton}
            />

            <View style={styles.dividerContainer}>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <Text style={[styles.dividerText, { color: colors.icon }]}>OR</Text>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
            </View>

            <View style={styles.socialButtons}>
              <ThemedButton 
                title="Sign up with Google" 
                onPress={() => {}} 
                variant="outline"
                icon={<Ionicons name="logo-google" size={20} color={colors.primary} />}
                style={styles.socialButton}
              />
            </View>
          </Animated.View>

          <Animated.View 
            entering={FadeInUp.delay(600).duration(1000)}
            style={styles.footer}
          >
            <Text style={[styles.footerText, { color: colors.icon }]}>
              Already have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={[styles.footerLink, { color: colors.primary }]}>Login</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginBottom: 20,
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.8,
  },
  form: {
    flex: 1,
  },
  termsContainer: {
    marginVertical: 20,
  },
  termsText: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  signupButton: {
    marginBottom: 24,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    fontWeight: '600',
  },
  socialButtons: {
    gap: 12,
  },
  socialButton: {
    marginVertical: 0,
    height: 52,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 40,
  },
  footerText: {
    fontSize: 15,
  },
  footerLink: {
    fontSize: 15,
    fontWeight: '700',
  },
});
