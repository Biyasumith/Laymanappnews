import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ChatInput from '../../components/chat/ChatInput';
import MessageBubble from '../../components/chat/MessageBubble';
import { useChatViewModel } from '../../viewmodels/useChatViewModel';

export default function ChatScreen() {
  const params = useLocalSearchParams<{ articleTitle?: string; articleContent?: string }>();
  const listRef = useRef<FlatList>(null);
  const insets = useSafeAreaInsets();

  const articleContext = params.articleTitle
    ? `Title: ${params.articleTitle}\n\nContent: ${params.articleContent ?? 'No content available.'}`
    : undefined;

  const { messages, inputText, setInputText, loading, error, sendUserMessage, sendText, clearChat } =
    useChatViewModel(articleContext);

  const suggestedQuestions = params.articleTitle
    ? [
        'Summarize this article in simple terms',
        'What are the key takeaways?',
        'Why does this matter?',
      ]
    : [
        'What is happening in tech today?',
        'Explain startup funding in simple terms',
        'What are the biggest business trends?',
      ];

  const showSuggestions = messages.length === 1;

  function handleSuggestion(question: string) {
    sendText(question);
  }

  useEffect(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View>
          <Text style={styles.headerTitle}>Layman AI</Text>
          {params.articleTitle ? (
            <Text style={styles.headerSub} numberOfLines={1}>
              About: {params.articleTitle}
            </Text>
          ) : (
            <Text style={styles.headerSub}>Ask me anything</Text>
          )}
        </View>
        <TouchableOpacity onPress={clearChat} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="refresh-outline" size={22} color="#999" />
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MessageBubble message={item} />}
        contentContainerStyle={styles.messageList}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
      />

      {showSuggestions && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.suggestions}
        >
          {suggestedQuestions.map((q) => (
            <TouchableOpacity
              key={q}
              style={styles.suggestionChip}
              onPress={() => handleSuggestion(q)}
              activeOpacity={0.7}
            >
              <Text style={styles.suggestionText}>{q}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <ChatInput
        value={inputText}
        onChangeText={setInputText}
        onSend={sendUserMessage}
        loading={loading}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#111' },
  headerSub: { fontSize: 12, color: '#999', marginTop: 2, maxWidth: 260 },
  messageList: { paddingTop: 16, paddingBottom: 8 },
  suggestions: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  suggestionChip: {
    backgroundColor: '#FFF',
    borderWidth: 1.5,
    borderColor: '#FF4500',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  suggestionText: {
    color: '#FF4500',
    fontSize: 13,
    fontWeight: '600',
  },
  errorBanner: {
    backgroundColor: '#FFF0EE',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#FFD5CC',
  },
  errorText: { color: '#FF4500', fontSize: 13, textAlign: 'center' },
});
