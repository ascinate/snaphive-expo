import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  Dimensions, 
  TouchableOpacity,
  StatusBar
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { 
  FadeInDown, 
  FadeInUp 
} from 'react-native-reanimated';

const { height } = Dimensions.get('window');

const MOCK_IMAGES = [
  'https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
];

export default function IntroScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Background Collage */}
      <View style={styles.collageContainer}>
        <View style={styles.column}>
          <Image source={{ uri: MOCK_IMAGES[0] }} style={[styles.collageImage, { height: height * 0.25 }]} />
          <Image source={{ uri: MOCK_IMAGES[1] }} style={[styles.collageImage, { height: height * 0.3 }]} />
          <Image source={{ uri: MOCK_IMAGES[2] }} style={[styles.collageImage, { height: height * 0.25 }]} />
        </View>
        <View style={styles.column}>
          <Image source={{ uri: MOCK_IMAGES[3] }} style={[styles.collageImage, { height: height * 0.3 }]} />
          <Image source={{ uri: MOCK_IMAGES[4] }} style={[styles.collageImage, { height: height * 0.25 }]} />
          <Image source={{ uri: MOCK_IMAGES[5] }} style={[styles.collageImage, { height: height * 0.3 }]} />
        </View>
      </View>

      {/* Overlay Gradient */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.8)', 'rgba(0,0,0,1)']}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.content}>
          <Animated.View 
            entering={FadeInDown.delay(200).duration(1000)}
            style={styles.header}
          >
            <Text style={styles.logoText}>SnapHive</Text>
            <Text style={styles.tagline}>Share Every Moment,{'\n'}Together in Real-Time</Text>
          </Animated.View>

          <Animated.View 
            entering={FadeInUp.delay(500).duration(1000)}
            style={styles.footer}
          >
            <TouchableOpacity 
              style={styles.button}
              onPress={() => router.replace('/(auth)/login')}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={colors.primaryGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.buttonGradient}
              >
                <Text style={styles.buttonText}>Get Started</Text>
              </LinearGradient>
            </TouchableOpacity>

            <Text style={styles.bottomText}>
              By continuing, you agree to our Terms and Privacy Policy.
            </Text>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  collageContainer: {
    flexDirection: 'row',
    position: 'absolute',
    top: -50,
    left: -10,
    right: -10,
    bottom: 0,
    opacity: 0.6,
  },
  column: {
    flex: 1,
    paddingHorizontal: 5,
  },
  collageImage: {
    width: '100%',
    borderRadius: 20,
    marginBottom: 10,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  header: {
    marginTop: height * 0.1,
    alignItems: 'center',
  },
  logoText: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 26,
    fontWeight: '500',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
  },
  button: {
    width: '100%',
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: Colors.light.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 5,
  },
  buttonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
  bottomText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
