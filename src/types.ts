export interface KnowledgeArticle {
  id: string;
  title: string;
  intent: string;
  tags: string[];
  keywords: string[];
  summary: string;
  steps: string[];
  mockHandoffQueue?: string;
}

export interface DemoConversation {
  id: string;
  userMessage: string;
  expectedIntent: string;
}

export interface SeedData {
  articles: KnowledgeArticle[];
  demoConversations: DemoConversation[];
}

export interface MockHandoff {
  queue: string;
  reference: string;
}

export interface ChatReply {
  input: string;
  intent: string;
  confidence: number;
  matchedArticle?: Pick<KnowledgeArticle, "id" | "title">;
  messages: string[];
  disclaimer: string;
  boundaryNotice?: string;
  mockHandoff?: MockHandoff;
}
