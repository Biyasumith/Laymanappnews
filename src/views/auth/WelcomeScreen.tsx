import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import SwipeButton from '../../components/SwipeButton';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <LinearGradient colors={['#FF8C00', '#FF4500']} style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.appName}>Layman</Text>
        <Text style={styles.tagline}>Business, Tech & Startup{'\n'}made simple.</Text>
      </View>

      <SwipeButton onSuccess={() => router.push('/(auth)/login')} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingTop: 140,
    paddingBottom: 60,
  },
  content: {
    alignItems: 'center',
    gap: 16,
  },
  appName: {
    fontSize: 56,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 18,
    color: '#FFE0B2',
    textAlign: 'center',
    lineHeight: 28,
  },
});
