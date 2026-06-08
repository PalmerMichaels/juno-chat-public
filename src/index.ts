#!/usr/bin/env node
import { createReply, formatReply, loadSeedData, runDemoConversations } from "./chatEngine.js";

interface CliOptions {
  demo: boolean;
  help: boolean;
  json: boolean;
  listTopics: boolean;
  message: string;
}

const options = parseArgs(process.argv.slice(2));
const seedData = loadSeedData();

if (options.help) {
  printHelp();
} else if (options.listTopics) {
  for (const article of seedData.articles) {
    console.log(`${article.id}: ${article.title}`);
  }
} else if (options.demo) {
  const replies = runDemoConversations(seedData);
  if (options.json) {
    console.log(JSON.stringify(replies, null, 2));
  } else {
    replies.forEach((reply, index) => {
      console.log(`Demo ${index + 1}: ${seedData.demoConversations[index]?.userMessage ?? ""}`);
      console.log(formatReply(reply));
      console.log("");
    });
  }
} else if (options.message.length > 0) {
  const reply = createReply(options.message, seedData);
  console.log(options.json ? JSON.stringify(reply, null, 2) : formatReply(reply));
} else {
  printHelp();
}

function parseArgs(args: string[]): CliOptions {
  const messageParts: string[] = [];
  const options: CliOptions = {
    demo: false,
    help: false,
    json: false,
    listTopics: false,
    message: ""
  };

  for (const arg of args) {
    if (arg === "--demo") {
      options.demo = true;
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--json") {
      options.json = true;
    } else if (arg === "--list-topics") {
      options.listTopics = true;
    } else {
      messageParts.push(arg);
    }
  }

  options.message = messageParts.join(" ").trim();
  return options;
}

function printHelp(): void {
  console.log(`Synthetic Support Chat Demo

Clean-room TypeScript CLI using synthetic data, local deterministic routing, and mocked integrations only.

Usage:
  npm run build
  npm start -- "How do I invite my team?"
  npm start -- --demo
  npm start -- --list-topics
  npm start -- --json "Please escalate this to support"

Scope:
  This is a non-regulated demo. It does not provide medical, legal, financial, insurance, employment, or safety-critical advice.
`);
}
