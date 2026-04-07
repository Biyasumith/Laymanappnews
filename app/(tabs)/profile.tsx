import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { signOut } from '@/src/services/supabase/auth.service';
import { useAuth } from '@/src/store/auth.store';
import { useSaved } from '@/src/store/saved.store';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const { savedArticles } = useSaved();
  const router = useRouter();

  const email = session?.user?.email ?? '';
  const initials = email ? email[0].toUpperCase() : '?';

  async function handleLogout() {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/welcome');
        },
      },
    ]);
  }

  if (!session) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#FF4500" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 16 }]}>
      {/* Header */}
      <Text style={styles.header}>Profile</Text>

      {/* Avatar + email */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.email}>{email}</Text>
      </View>

      {/* Stats card */}
      <View style={styles.statsCard}>
        <View style={styles.stat}>
          <Ionicons name="bookmark" size={22} color="#FF4500" />
          <Text style={styles.statNumber}>{savedArticles.length}</Text>
          <Text style={styles.statLabel}>Saved Articles</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#FFF" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F6', paddingHorizontal: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 28, fontWeight: '800', color: '#111', marginBottom: 32 },
  avatarSection: { alignItems: 'center', marginBottom: 32 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FF4500',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarText: { fontSize: 32, fontWeight: '700', color: '#FFF' },
  email: { fontSize: 16, color: '#444', fontWeight: '500' },
  statsCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    marginBottom: 32,
  },
  stat: { alignItems: 'center', gap: 6 },
  statNumber: { fontSize: 28, fontWeight: '800', color: '#111' },
  statLabel: { fontSize: 13, color: '#999' },
  actions: { gap: 12 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FF4500',
    paddingVertical: 14,
    borderRadius: 14,
  },
  logoutText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});
