import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform, 
  TouchableOpacity, 
  StatusBar,
  TextInput,
  Alert,
  Dimensions
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemedButton } from '@/components/ThemedButton';
import { Ionicons } from '@expo/vector-icons';
import { verifyOtp, resendOtp } from '@/api/API';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, { FadeInDown } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

export default function OTPScreen() {
  const router = useRouter();
  const { email, phone } = useLocalSearchParams();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const inputs = useRef<(TextInput | null)[]>([]);

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpCode = otp.join('');
    if (otpCode.length < 6) {
      Alert.alert('Invalid OTP', 'Please enter the full 6-digit code.');
      return;
    }

    try {
      setLoading(true);
      const res = await verifyOtp({ 
        email: email || null, 
        phone: phone || null, 
        otp: otpCode 
      });

      if (res.data && res.data.token) {
        await AsyncStorage.setItem('token', res.data.token);
        await AsyncStorage.setItem('user', JSON.stringify(res.data.user));
        router.replace('/(tabs)');
      } else {
        Alert.alert('Verification Failed', 'Invalid OTP code.');
      }
    } catch (error: any) {
      console.error('OTP Verification error:', error);
      Alert.alert('Error', error.response?.data?.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await resendOtp({ email, phone });
      Alert.alert('Success', 'OTP has been resent to your ' + (email ? 'email' : 'phone') + '.');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to resend OTP.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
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
          <Text style={[styles.title, { color: colors.text }]}>Verification</Text>
          <Text style={[styles.subtitle, { color: colors.icon }]}>
            Enter the 6-digit code sent to{'\n'}
            <Text style={{ fontWeight: '700', color: colors.text }}>{email || phone}</Text>
          </Text>
        </Animated.View>

        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => { inputs.current[index] = ref; }}
              style={[
                styles.otpInput, 
                { 
                  backgroundColor: colors.surface, 
                  color: colors.text,
                  borderColor: otp[index] ? colors.primary : colors.border
                }
              ]}
              maxLength={1}
              keyboardType="number-pad"
              value={digit}
              onChangeText={(value) => handleOtpChange(value, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
            />
          ))}
        </View>

        <View style={styles.footer}>
          <ThemedButton 
            title="Verify & Continue" 
            onPress={handleVerify} 
            loading={loading}
            style={styles.verifyButton}
          />

          <TouchableOpacity onPress={handleResend}>
            <Text style={[styles.resendText, { color: colors.icon }]}>
              Didn't receive the code? <Text style={{ color: colors.primary, fontWeight: '700' }}>Resend</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginTop: 20,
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
    lineHeight: 24,
    opacity: 0.8,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  otpInput: {
    width: width / 8,
    height: 60,
    borderRadius: 12,
    borderWidth: 2,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '700',
  },
  footer: {
    alignItems: 'center',
  },
  verifyButton: {
    width: '100%',
    marginBottom: 24,
  },
  resendText: {
    fontSize: 15,
  },
});
