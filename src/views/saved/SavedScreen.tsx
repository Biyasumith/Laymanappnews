import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import ArticleCard from '../../components/article/ArticleCard';
import { useSaved } from '../../store/saved.store';

export default function SavedScreen() {
  const { savedArticles, loading, error, refresh } = useSaved();

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF4500" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={savedArticles}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ArticleCard article={item} />}

        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Saved</Text>
            <Text style={styles.headerSub}>
              {savedArticles.length} article{savedArticles.length !== 1 ? 's' : ''}
            </Text>
          </View>
        }

        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="bookmark-outline" size={48} color="#CCC" />
            <Text style={styles.emptyTitle}>Nothing saved yet</Text>
            <Text style={styles.emptySub}>Tap the bookmark icon on any article to save it here.</Text>
          </View>
        }

        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} tintColor="#FF4500" />
        }

        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F6',
  },
  list: {
    paddingBottom: 24,
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111',
  },
  headerSub: {
    fontSize: 14,
    color: '#999',
    marginTop: 2,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  emptySub: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
});
