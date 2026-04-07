import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Article } from '../../models/article.model';
import { useSaved } from '../../store/saved.store';

interface Props {
  article: Article;
}

export default function ArticleCard({ article }: Props) {
  const router = useRouter();
  const { isSaved, toggleSave } = useSaved();
  const saved = isSaved(article.id);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={() =>
        router.push({
          pathname: '/article/[id]',
          params: { id: article.id, data: JSON.stringify(article) },
        })
      }
    >
      {article.imageUrl ? (
        <Image source={{ uri: article.imageUrl }} style={styles.image} />
      ) : (
        <View style={styles.imagePlaceholder} />
      )}

      <View style={styles.info}>
        <View style={styles.meta}>
          <Text style={styles.source}>{article.source.toUpperCase()}</Text>
          <Text style={styles.date}>{formatDate(article.publishedAt)}</Text>
        </View>

        <Text style={styles.title} numberOfLines={3}>
          {article.title}
        </Text>

        {/* Bookmark button */}
        <TouchableOpacity
          style={styles.bookmarkBtn}
          onPress={() => {
            Haptics.impactAsync(
              saved ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium,
            );
            toggleSave(article);
          }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={saved ? '#FF4500' : '#999'}
          />
          <Text style={[styles.bookmarkText, saved && styles.bookmarkTextActive]}>
            {saved ? 'Saved' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

function formatDate(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: '#F0F0F0',
  },
  imagePlaceholder: {
    width: '100%',
    height: 180,
    backgroundColor: '#F0F0F0',
  },
  info: {
    padding: 14,
    gap: 8,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  source: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FF4500',
    letterSpacing: 0.5,
  },
  date: {
    fontSize: 11,
    color: '#999',
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111',
    lineHeight: 22,
  },
  bookmarkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  bookmarkText: {
    fontSize: 13,
    color: '#999',
  },
  bookmarkTextActive: {
    color: '#FF4500',
    fontWeight: '600',
  },
});
