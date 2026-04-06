import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Article } from '../../models/article.model';
import { useSaved } from '../../store/saved.store';

export default function ArticleDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ data: string }>();
  const { isSaved, toggleSave } = useSaved();

  let article: Article;
  try {
    article = JSON.parse(params.data ?? '{}');
  } catch {
    article = {} as Article;
  }
  const saved = isSaved(article.id);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={22} color="#111" />
        </TouchableOpacity>

        <View style={styles.headerRight}>
          {/* Bookmark */}
          <TouchableOpacity onPress={() => toggleSave(article)} style={styles.iconBtn}>
            <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={22} color={saved ? '#FF4500' : '#111'} />
          </TouchableOpacity>

          {/* Ask AI */}
          <TouchableOpacity
            style={styles.askAiBtn}
            onPress={() =>
              router.push({
                pathname: '/(tabs)/chat',
                params: {
                  articleTitle: article.title,
                  articleContent: article.description,
                },
              })
            }
          >
            <Ionicons name="chatbubble-ellipses-outline" size={16} color="#FFF" />
            <Text style={styles.askAiText}>Ask AI</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Category & Source */}
        <View style={styles.meta}>
          <Text style={styles.source}>{article.source?.toUpperCase()}</Text>
          {article.category ? <Text style={styles.category}>{article.category}</Text> : null}
        </View>

        {/* Title */}
        <Text style={styles.title}>{article.title}</Text>

        {/* Date */}
        <Text style={styles.date}>{formatDate(article.publishedAt)}</Text>

        {/* Image */}
        {article.imageUrl ? (
          <Image source={{ uri: article.imageUrl }} style={styles.image} />
        ) : null}

        {/* Description */}
        <Text style={styles.description}>{article.description}</Text>

        {/* Read Full Article */}
        {article.url ? (
          <TouchableOpacity
            style={styles.readBtn}
            onPress={() => Linking.openURL(article.url)}
          >
            <Text style={styles.readBtnText}>Read Full Article</Text>
            <Ionicons name="open-outline" size={16} color="#FF4500" />
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </View>
  );
}

function formatDate(dateString: string): string {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: { padding: 6 },
  askAiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF4500',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 5,
  },
  askAiText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  content: { padding: 20, paddingBottom: 40 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  source: { fontSize: 11, fontWeight: '700', color: '#FF4500', letterSpacing: 0.5 },
  category: {
    fontSize: 11, color: '#FFF', backgroundColor: '#111',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20,
  },
  title: { fontSize: 22, fontWeight: '800', color: '#111', lineHeight: 30, marginBottom: 8 },
  date: { fontSize: 13, color: '#999', marginBottom: 16 },
  image: { width: '100%', height: 220, borderRadius: 12, marginBottom: 20, backgroundColor: '#F0F0F0' },
  description: { fontSize: 16, color: '#333', lineHeight: 26 },
  readBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 24, paddingVertical: 14, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#FF4500', justifyContent: 'center',
  },
  readBtnText: { color: '#FF4500', fontWeight: '700', fontSize: 15 },
});
