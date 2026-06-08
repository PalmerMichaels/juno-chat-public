import assert from "node:assert/strict";
import { createReply, loadSeedData, runDemoConversations } from "../src/chatEngine.js";

const seedData = loadSeedData();

assert.ok(seedData.articles.length >= 5, "expected at least five synthetic articles");
assert.ok(seedData.demoConversations.length >= 4, "expected at least four demo conversations");

const ids = new Set<string>();
for (const article of seedData.articles) {
  assert.ok(article.id.length > 0, "article id is required");
  assert.ok(!ids.has(article.id), `duplicate article id: ${article.id}`);
  ids.add(article.id);
  assert.ok(article.title.length > 0, `title is required for ${article.id}`);
  assert.ok(article.intent.length > 0, `intent is required for ${article.id}`);
  assert.ok(article.keywords.length >= 4, `expected at least four keywords for ${article.id}`);
  assert.ok(article.steps.length >= 3, `expected at least three steps for ${article.id}`);
}

const workspaceReply = createReply("How do I invite my team and set up a workspace?", seedData);
assert.equal(workspaceReply.intent, "workspace_onboarding");
assert.equal(workspaceReply.matchedArticle?.id, "workspace-start");
assert.ok(workspaceReply.confidence > 0.5, "workspace confidence should be above 0.5");
assert.match(workspaceReply.disclaimer, /Clean-room demo only/);

const handoffReply = createReply("Please escalate this to a human support reviewer.", seedData);
assert.equal(handoffReply.intent, "handoff_request");
assert.match(handoffReply.mockHandoff?.reference ?? "", /^MOCK-[A-Z0-9]{7}$/);

const outOfScopeReply = createReply("Can you give legal advice about this contract?", seedData);
assert.equal(outOfScopeReply.intent, "out_of_scope");
assert.ok(outOfScopeReply.boundaryNotice?.includes("legal"));
assert.ok(outOfScopeReply.messages.join(" ").includes("cannot provide legal advice"));

const fallbackReply = createReply("What color is the moon in this example?", seedData);
assert.equal(fallbackReply.intent, "fallback");
assert.equal(fallbackReply.confidence, 0);

const demoReplies = runDemoConversations(seedData);
for (const [index, conversation] of seedData.demoConversations.entries()) {
  assert.equal(demoReplies[index]?.intent, conversation.expectedIntent, `unexpected demo intent for ${conversation.id}`);
}

console.log("Validation passed: build, seed data integrity, routing, mock handoff, fallback, and out-of-scope checks succeeded.");
