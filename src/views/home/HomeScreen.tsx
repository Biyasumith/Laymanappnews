import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArticleCard from '../../components/article/ArticleCard';
import { useHomeViewModel } from '../../viewmodels/useHomeViewModel';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { articles, loading, refreshing, loadingMore, error, onRefresh, loadMore, retry } =
    useHomeViewModel();

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF4500" />
        <Text style={styles.loadingText}>Loading news...</Text>
      </View>
    );
  }

  if (error && articles.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={retry}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={articles}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ArticleCard article={item} />}

        ListHeaderComponent={
          <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
            <Text style={styles.headerTitle}>Today's News</Text>
            <Text style={styles.headerSub}>Tech & Business</Text>
          </View>
        }

        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FF4500" />
        }

        onEndReached={loadMore}
        onEndReachedThreshold={0.4}

        ListFooterComponent={
          loadingMore ? <ActivityIndicator color="#FF4500" style={{ marginVertical: 16 }} /> : null
        }

        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F6' },
  list: { paddingBottom: 24 },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#111' },
  headerSub: { fontSize: 14, color: '#999', marginTop: 2 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { color: '#999', fontSize: 14 },
  errorText: { color: '#333', fontSize: 15, textAlign: 'center', paddingHorizontal: 32 },
  retryBtn: { backgroundColor: '#FF4500', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
  retryText: { color: '#FFF', fontWeight: '700' },
});
