import { useCallback, useRef, useState } from 'react';
import { Message } from '../models/message.model';
import { sendMessage } from '../services/openai/chat.service';

export function useChatViewModel(articleContext?: string) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: articleContext
        ? "Hi! I've read this article. Ask me anything about it and I'll explain it simply!"
        : "Hi! I'm Layman AI. Ask me anything about business, tech, or startup news and I'll explain it in plain English!",
      createdAt: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Use a ref to always access the latest messages without stale closure issues
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const sendText = useCallback(async (text: string) => {
    if (!text.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setLoading(true);
    setError(null);

    try {
      const history = messagesRef.current
        .filter((m) => m.id !== 'welcome')
        .concat(userMessage);

      const reply = await sendMessage(history, articleContext);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: reply,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch {
      setError('Failed to get a response. Please try again.');
      setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
      setInputText(text.trim());
    } finally {
      setLoading(false);
    }
  }, [loading, articleContext]);

  const sendUserMessage = useCallback(async () => {
    const text = inputText.trim();
    if (!text || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setLoading(true);
    setError(null);

    try {
      // Use ref to get the latest messages (avoids stale closure)
      const history = messagesRef.current
        .filter((m) => m.id !== 'welcome')
        .concat(userMessage);

      const reply = await sendMessage(history, articleContext);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: reply,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch {
      setError('Failed to get a response. Please try again.');
      setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
      setInputText(text);
    } finally {
      setLoading(false);
    }
  }, [inputText, loading, articleContext]);

  const clearChat = useCallback(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: 'Chat cleared! Ask me anything.',
        createdAt: new Date().toISOString(),
      },
    ]);
  }, []);

  return { messages, inputText, setInputText, loading, error, sendUserMessage, sendText, clearChat };
}
