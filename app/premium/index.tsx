import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  StatusBar,
  Dimensions,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

export default function PremiumScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const isDark = colorScheme === 'dark';

  const FEATURES = [
    { icon: 'flash', title: 'Unlock AI Magic', desc: 'Transform photos with advanced AI enhancements and editing tools.' },
    { icon: 'color-filter', title: 'Custom Filters', desc: 'Access exclusive, hand-crafted photo filters and color presets.' },
    { icon: 'images', title: 'Creative Assets', desc: 'Unlimited usage of premium overlays, text styles, and graphics.' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#000' : '#FFF' }]}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#FF0080', '#7928CA', isDark ? '#000' : '#FFF']}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        locations={[0, 0.3, 0.6]}
      />
      
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
            <Ionicons name="close" size={28} color="#FFF" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.heroSection}>
            <Text style={styles.heroTitle}>Go Premium</Text>
            <Text style={styles.heroSubtitle}>Unlock your creativity with powerful AI tools.</Text>
          </View>

          <View style={styles.featuresContainer}>
            {FEATURES.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <View style={styles.featureIconContainer}>
                  <LinearGradient
                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']}
                    style={styles.featureIconGradient}
                  >
                    <Ionicons name={feature.icon as any} size={22} color="#FFD700" />
                  </LinearGradient>
                </View>
                <View style={styles.featureTextContainer}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDesc}>{feature.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.pricingContainer}>
            {/* Yearly Plan */}
            <TouchableOpacity style={styles.planCard}>
              <LinearGradient
                colors={['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.05)']}
                style={[styles.planGradient, { borderColor: '#E91E63', borderWidth: 2 }]}
              >
                <View style={styles.planHeader}>
                  <View>
                    <Text style={styles.planPrice}>$79.99<Text style={styles.planUnit}>/yr</Text></Text>
                    <Text style={styles.planPopular}>Most Popular</Text>
                    <Text style={styles.planSavings}>Best Value (save 33%)</Text>
                    <Text style={styles.planNote}>$6.66/mo billed annually</Text>
                  </View>
                  <View style={styles.planTypeContainer}>
                    <Text style={styles.planType}>Yearly Plan</Text>
                    <Text style={styles.planSubNote}>Billed Annually</Text>
                    <Text style={styles.planTotal}>$79.99</Text>
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>

            {/* Monthly Plan */}
            <TouchableOpacity style={styles.planCard}>
              <LinearGradient
                colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
                style={styles.planGradient}
              >
                <View style={styles.planHeader}>
                  <View>
                    <Text style={styles.planPrice}>$9.99<Text style={styles.planUnit}>/mo</Text></Text>
                  </View>
                  <View style={styles.planTypeContainer}>
                    <Text style={styles.planType}>Monthly Plan</Text>
                    <Text style={styles.planSubNote}>Billed Monthly</Text>
                    <Text style={styles.planTotal}>$9.99</Text>
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.subscribeButton} onPress={() => router.back()}>
            <LinearGradient
              colors={['#FF0080', '#7928CA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.subscribeGradient}
            >
              <Text style={styles.subscribeText}>Start 7-Day Free Trial</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.footer}>
            <TouchableOpacity><Text style={styles.footerText}>Restore Purchase</Text></TouchableOpacity>
            <View style={styles.footerDivider} />
            <TouchableOpacity><Text style={styles.footerText}>Terms of Service</Text></TouchableOpacity>
            <View style={styles.footerDivider} />
            <TouchableOpacity><Text style={styles.footerText}>Privacy Policy</Text></TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '100%',
    opacity: 0.8,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  heroSection: {
    alignItems: 'center',
    marginVertical: 20,
  },
  heroTitle: {
    fontSize: 42,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: -1,
  },
  heroSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 8,
    maxWidth: '80%',
  },
  featuresContainer: {
    marginVertical: 30,
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  featureIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    overflow: 'hidden',
  },
  featureIconGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
  featureDesc: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
    lineHeight: 16,
  },
  pricingContainer: {
    gap: 16,
    marginVertical: 20,
  },
  planCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  planGradient: {
    padding: 20,
    borderRadius: 20,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  planPrice: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFF',
  },
  planUnit: {
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.6)',
  },
  planPopular: {
    color: '#E91E63',
    fontWeight: '700',
    fontSize: 12,
    marginTop: 4,
  },
  planSavings: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  planNote: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    marginTop: 2,
  },
  planTypeContainer: {
    alignItems: 'flex-end',
  },
  planType: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  planSubNote: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    marginTop: 2,
  },
  planTotal: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 10,
  },
  subscribeButton: {
    marginTop: 10,
    borderRadius: 25,
    height: 56,
    overflow: 'hidden',
  },
  subscribeGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subscribeText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
    gap: 10,
  },
  footerText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    textDecorationLine: 'underline',
  },
  footerDivider: {
    width: 1,
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
  }
});
