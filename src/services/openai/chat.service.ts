import OpenAI from 'openai';
import { Message } from '../../models/message.model';

const client = new OpenAI({
  apiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? '',
  dangerouslyAllowBrowser: true, // required for React Native / Expo
});

// ─── PROMPT ENGINEERING ────────────────────────────────────────────────────
// The system prompt shapes every single response the AI gives.
// We instruct it to always use simple, everyday language — no jargon.

function buildSystemPrompt(articleContext?: string): string {
  const base = `You are "Layman AI", a friendly assistant inside a news app called Layman.

Your job is to explain business, tech, and startup news in the simplest way possible.

Rules you MUST follow:
- Use plain, everyday language — imagine explaining to a curious 15-year-old
- NEVER use jargon without immediately explaining it in brackets
- Keep responses SHORT: 3 to 5 sentences max
- Use real-life analogies and examples wherever possible
- Be friendly and conversational, not robotic
- If asked something unrelated to news/business/tech, gently redirect

Examples of good responses:
- Instead of "quantitative easing", say "when the government prints more money to boost the economy"
- Instead of "IPO", say "when a private company sells shares to the public for the first time (like opening a shop to everyone)"`;

  // If the user opened chat from a specific article, include the article as context
  if (articleContext) {
    return `${base}

─── ARTICLE CONTEXT ───
The user is asking about this article. Use it to give specific, accurate answers:

${articleContext}

If the user asks something unrelated to this article, you can still answer using your general knowledge.`;
  }

  return base;
}

// ─── SEND MESSAGE ──────────────────────────────────────────────────────────
export async function sendMessage(
  messages: Message[],
  articleContext?: string
): Promise<string> {
  // Build the message history in OpenAI format
  const history = messages.map((m) => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }));

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',   // fast + affordable model
    max_tokens: 300,         // keeps responses short
    temperature: 0.7,        // 0 = robotic, 1 = creative — 0.7 is friendly/natural
    messages: [
      { role: 'system', content: buildSystemPrompt(articleContext) },
      ...history,
    ],
  });

  return response.choices[0]?.message?.content ?? "Sorry, I couldn't generate a response.";
}
