import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArticleCard from '../../components/article/ArticleCard';
import { Category, useHomeViewModel } from '../../viewmodels/useHomeViewModel';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const {
    articles,
    loading,
    refreshing,
    loadingMore,
    error,
    onRefresh,
    loadMore,
    retry,
    selectedCategory,
    selectCategory,
    categories,
  } = useHomeViewModel();

  if (loading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color="#FF4500" />
        <Text style={styles.loadingText}>Loading news...</Text>
      </View>
    );
  }

  if (error && articles.length === 0) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={retry}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const header = (
    <View style={{ paddingTop: insets.top + 16 }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Today's News</Text>
      </View>

      {/* Category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {categories.map((cat: Category) => {
          const active = cat.value === selectedCategory.value;
          return (
            <TouchableOpacity
              key={cat.value}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => selectCategory(cat)}
              activeOpacity={0.75}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={articles}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ArticleCard article={item} />}

        ListHeaderComponent={header}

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
  header: { paddingHorizontal: 16, paddingBottom: 14 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#111' },
  chips: { paddingHorizontal: 16, gap: 8, paddingBottom: 16 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#ECECEC',
  },
  chipActive: {
    backgroundColor: '#FF4500',
  },
  chipText: { fontSize: 13, fontWeight: '600', color: '#555' },
  chipTextActive: { color: '#FFF' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { color: '#999', fontSize: 14 },
  errorText: { color: '#333', fontSize: 15, textAlign: 'center', paddingHorizontal: 32 },
  retryBtn: { backgroundColor: '#FF4500', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
  retryText: { color: '#FFF', fontWeight: '700' },
});
