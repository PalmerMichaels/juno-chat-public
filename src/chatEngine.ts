import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ChatReply, DemoConversation, KnowledgeArticle, MockHandoff, SeedData } from "./types.js";

export const CLEAN_ROOM_DISCLAIMER =
  "Clean-room demo only: synthetic data, mocked integrations, local deterministic logic, and non-regulated informational output.";

const FALLBACK_MESSAGE =
  "I could not confidently match a synthetic help topic. Try asking about workspace setup, project note search, local automation boundaries, privacy-safe seed data, or mock handoff review.";

const REGULATED_TERMS: Record<string, string[]> = {
  medical: ["diagnose", "dosage", "doctor", "emergency", "injury", "medical", "medicine", "symptom", "therapy"],
  legal: ["attorney", "contract", "court", "lawsuit", "legal", "liability", "subpoena", "sue"],
  financial: ["bankruptcy", "financial", "investment", "loan", "mortgage", "portfolio", "retirement", "tax"],
  insurance: ["claim", "coverage", "deductible", "insurance", "policy premium"],
  employment: ["fire employee", "hiring decision", "layoff", "terminate employee"],
  safetyCritical: ["hazard", "life support", "self harm", "weapon"]
};

interface RankedArticle {
  article: KnowledgeArticle;
  score: number;
}

interface LoadedTopicsFile {
  articles?: unknown;
}

interface LoadedConversationsFile {
  demoConversations?: unknown;
}

export function loadSeedData(rootDirectory = process.cwd()): SeedData {
  const topicsPath = join(rootDirectory, "data", "topics.json");
  const conversationsPath = join(rootDirectory, "data", "conversations.json");
  const topics = JSON.parse(readFileSync(topicsPath, "utf8")) as LoadedTopicsFile;
  const conversations = JSON.parse(readFileSync(conversationsPath, "utf8")) as LoadedConversationsFile;

  if (!Array.isArray(topics.articles)) {
    throw new Error("data/topics.json must contain an articles array.");
  }

  if (!Array.isArray(conversations.demoConversations)) {
    throw new Error("data/conversations.json must contain a demoConversations array.");
  }

  return {
    articles: topics.articles as KnowledgeArticle[],
    demoConversations: conversations.demoConversations as DemoConversation[]
  };
}

export function createReply(input: string, seedData: SeedData): ChatReply {
  const trimmedInput = input.trim();

  if (trimmedInput.length === 0) {
    return {
      input,
      intent: "empty_message",
      confidence: 1,
      messages: ["Please enter a product-support style question for the synthetic chat demo."],
      disclaimer: CLEAN_ROOM_DISCLAIMER
    };
  }

  const regulatedCategory = detectRegulatedCategory(trimmedInput);
  if (regulatedCategory) {
    return {
      input,
      intent: "out_of_scope",
      confidence: 1,
      messages: [
        `This clean-room demo cannot provide ${regulatedCategory} advice or regulated decision support.`,
        "Ask a non-regulated product-support question, or consult a qualified professional outside this demo."
      ],
      disclaimer: CLEAN_ROOM_DISCLAIMER,
      boundaryNotice: `Detected regulated category: ${regulatedCategory}.`
    };
  }

  const ranked = rankArticles(trimmedInput, seedData.articles)[0];
  if (!ranked || ranked.score === 0) {
    return {
      input,
      intent: "fallback",
      confidence: 0,
      messages: [FALLBACK_MESSAGE],
      disclaimer: CLEAN_ROOM_DISCLAIMER
    };
  }

  const confidence = Math.min(0.99, Number((ranked.score / 12).toFixed(2)));
  const mockHandoff = ranked.article.mockHandoffQueue
    ? createMockHandoff(ranked.article.mockHandoffQueue, trimmedInput)
    : undefined;

  return {
    input,
    intent: ranked.article.intent,
    confidence,
    matchedArticle: {
      id: ranked.article.id,
      title: ranked.article.title
    },
    messages: buildArticleMessages(ranked.article, confidence),
    disclaimer: CLEAN_ROOM_DISCLAIMER,
    mockHandoff
  };
}

export function runDemoConversations(seedData: SeedData): ChatReply[] {
  return seedData.demoConversations.map((conversation) => createReply(conversation.userMessage, seedData));
}

export function formatReply(reply: ChatReply): string {
  const lines = [
    reply.disclaimer,
    "",
    `Intent: ${reply.intent}`,
    `Confidence: ${reply.confidence.toFixed(2)}`
  ];

  if (reply.matchedArticle) {
    lines.push(`Matched topic: ${reply.matchedArticle.title} (${reply.matchedArticle.id})`);
  }

  if (reply.boundaryNotice) {
    lines.push(`Boundary: ${reply.boundaryNotice}`);
  }

  lines.push("", "Assistant:");
  lines.push(...reply.messages.map((message) => `- ${message}`));

  if (reply.mockHandoff) {
    lines.push("", `Mock handoff: ${reply.mockHandoff.reference} routed to ${reply.mockHandoff.queue}`);
  }

  return lines.join("\n");
}

function rankArticles(input: string, articles: KnowledgeArticle[]): RankedArticle[] {
  const normalizedInput = normalizeText(input);
  const inputTokens = new Set(tokenize(normalizedInput));

  return articles
    .map((article) => ({ article, score: scoreArticle(article, normalizedInput, inputTokens) }))
    .sort((left, right) => right.score - left.score || left.article.id.localeCompare(right.article.id));
}

function scoreArticle(article: KnowledgeArticle, normalizedInput: string, inputTokens: Set<string>): number {
  let score = 0;

  for (const keyword of article.keywords) {
    const normalizedKeyword = normalizeText(keyword);
    const keywordTokens = tokenize(normalizedKeyword);
    if (normalizedInput.includes(normalizedKeyword)) {
      score += 3;
      continue;
    }

    if (keywordTokens.every((token) => inputTokens.has(token))) {
      score += 2;
    }
  }

  for (const tag of article.tags) {
    if (inputTokens.has(normalizeText(tag))) {
      score += 1;
    }
  }

  for (const titleToken of tokenize(article.title)) {
    if (inputTokens.has(titleToken) && titleToken.length > 3) {
      score += 1;
    }
  }

  return score;
}

function buildArticleMessages(article: KnowledgeArticle, confidence: number): string[] {
  const steps = article.steps.map((step, index) => `${index + 1}. ${step}`);
  const confidenceHint =
    confidence < 0.45
      ? "The match is weak, so treat this as a nearby synthetic topic rather than a precise answer."
      : "The match is based on local keyword overlap against synthetic seed data.";

  return [`I found a synthetic help topic: ${article.title}.`, article.summary, confidenceHint, ...steps];
}

function detectRegulatedCategory(input: string): string | undefined {
  const normalizedInput = normalizeText(input);

  for (const [category, terms] of Object.entries(REGULATED_TERMS)) {
    if (terms.some((term) => normalizedInput.includes(normalizeText(term)))) {
      return category;
    }
  }

  return undefined;
}

function createMockHandoff(queue: string, input: string): MockHandoff {
  return {
    queue,
    reference: `MOCK-${hashText(input)}`
  };
}

function hashText(value: string): string {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(36).toUpperCase().padStart(7, "0").slice(0, 7);
}

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function tokenize(value: string): string[] {
  return normalizeText(value)
    .split(" ")
    .filter((token) => token.length > 0);
}
