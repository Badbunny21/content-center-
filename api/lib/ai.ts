import OpenAI from "openai";
import { env } from "./env";

const client = new OpenAI({
  apiKey: env.kimiApiKey,
  baseURL: "https://api.moonshot.cn/v1",
});

const MODEL = "moonshot-v1-8k";

function checkApiKey() {
  if (!env.kimiApiKey || env.kimiApiKey === "sk-test") {
    throw new Error(
      "KIMI_API_KEY is not configured. Please add a valid Moonshot AI API key to your .env file.",
    );
  }
}

// ─── Business Scanner ──────────────────────────────────────
export async function scanBusiness(
  name: string,
  description?: string,
  url?: string,
): Promise<{
  industry: string;
  tone: string;
  targetAudience: string;
  keyTopics: string[];
}> {
  checkApiKey();

  const prompt = `Analyze this business and return a JSON object with: industry, tone, targetAudience, keyTopics (array of 8-12 content topics).

Business Name: ${name}
${description ? `Description: ${description}` : ""}
${url ? `Website: ${url}` : ""}

Rules:
- industry: single category like "SaaS", "E-commerce", "Consulting", "Healthcare", "Food & Beverage", etc.
- tone: one of "Professional", "Casual", "Playful", "Bold", "Warm", "Technical", "Inspirational"
- targetAudience: brief description of who the business serves
- keyTopics: 8-12 specific content topics this business should post about (be specific and diverse)

Return ONLY valid JSON, no markdown, no explanation.`;

  const resp = await client.chat.completions.create({
    model: MODEL,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
    response_format: { type: "json_object" },
  });

  const text = resp.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(text);

  return {
    industry: parsed.industry ?? "General",
    tone: parsed.tone ?? "Professional",
    targetAudience: parsed.targetAudience ?? "General audience",
    keyTopics: Array.isArray(parsed.keyTopics)
      ? parsed.keyTopics.slice(0, 15)
      : [],
  };
}

// ─── Content Generation ────────────────────────────────────
const PLATFORM_CONFIG = {
  instagram: {
    name: "Instagram",
    maxChars: 2200,
    style:
      "Conversational, visual-friendly, emoji-rich but not overdone. Use line breaks for readability. Include 8-12 relevant hashtags at the bottom. Storytelling tone. Personal and relatable. Think scroll-stopping hooks.",
  },
  twitter: {
    name: "X / Twitter",
    maxChars: 280,
    style:
      "Punchy, concise, high-impact. Short sentences. One strong hook. No fluff. Single tweet only — no threads. No hashtags unless trending. Opinionated or insightful takes work best.",
  },
  reddit: {
    name: "Reddit",
    maxChars: 40000,
    style:
      "Authentic, community-native voice. No corporate speak. Write like a real person sharing advice or experience. Be helpful, honest, and occasionally self-deprecating. No emojis. Format with paragraphs and bullet points. Avoid sounding like an ad — add genuine value first.",
  },
  tiktok: {
    name: "TikTok",
    maxChars: 2200,
    style:
      "Short, punchy video script/caption. Trendy, energetic, casual Gen-Z voice. Use hooks in the first 3 seconds. Include pattern interrupts. Hashtags at bottom. Text should feel like someone talking to camera, not reading a press release.",
  },
};

export async function generateContent(params: {
  platform: "instagram" | "twitter" | "reddit" | "tiktok";
  businessName: string;
  businessDescription?: string;
  industry: string;
  tone: string;
  targetAudience: string;
  keyTopics: string[];
  previousTopics: string[];
  topic?: string;
}): Promise<{ content: string; hashtags?: string; topic: string }> {
  checkApiKey();

  const config = PLATFORM_CONFIG[params.platform];

  // Pick a topic that hasn't been used recently
  const availableTopics = params.keyTopics.filter(
    (t) => !params.previousTopics.includes(t),
  );
  const topicPool = availableTopics.length > 0 ? availableTopics : params.keyTopics;
  const selectedTopic = params.topic ?? topicPool[Math.floor(Math.random() * topicPool.length)] ?? "general";

  const uniquenessSeed = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const prompt = `You are a world-class social media copywriter. Write a ${config.name} post for this business.

Business: ${params.businessName}
Industry: ${params.industry}
Tone: ${params.tone}
Target Audience: ${params.targetAudience}
${params.businessDescription ? `About: ${params.businessDescription}` : ""}

TOPIC TO WRITE ABOUT: ${selectedTopic}

REQUIREMENTS:
- Platform: ${config.name}
- Max ${config.maxChars} characters
- Style: ${config.style}
- Must sound 100% human — natural imperfections, varied sentence length, conversational flow
- NEVER use generic phrases like "In today's fast-paced world", "game-changer", "unlock your potential", "harness the power", "delve into", "landscape"
- Include a unique angle, personal insight, or specific example
- Seed for uniqueness: ${uniquenessSeed}
- Do NOT include any meta-commentary like "Here is your post" or "---"
${params.platform === "instagram" || params.platform === "tiktok" ? "- Include 8-12 relevant hashtags at the very bottom, separated from the main text" : ""}
${params.platform === "twitter" ? "- Keep it under 280 characters. One single tweet." : ""}
${params.platform === "reddit" ? "- Write in a helpful, authentic Reddit style. No hashtags. Add value, don't sell." : ""}

Return ONLY the post content. No quotes around it. No markdown code blocks.`;

  const resp = await client.chat.completions.create({
    model: MODEL,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.95,
    max_tokens: 2000,
  });

  let content = resp.choices[0]?.message?.content?.trim() ?? "";

  // Clean up any markdown code blocks
  content = content.replace(/^```[\w]*\n?/, "").replace(/\n?```$/, "").trim();

  // Extract hashtags for Instagram and TikTok
  let hashtags: string | undefined;
  if (params.platform === "instagram" || params.platform === "tiktok") {
    const hashtagMatch = content.match(/#[\w]+/g);
    if (hashtagMatch) {
      hashtags = hashtagMatch.join(" ");
      content = content.replace(/\s*#[\w]+\s*/g, " ").trim();
    }
  }

  return { content, hashtags, topic: selectedTopic };
}
