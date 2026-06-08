# Synthetic Support Chat Demo

This repository contains an original clean-room TypeScript CLI that demonstrates a public conversational support assistant concept. It routes product-support style messages to synthetic help topics, generates deterministic local replies, and creates mock handoff references without contacting outside services.

## Clean-Room Disclaimer

- This project is not affiliated with, endorsed by, or based on any private product implementation.
- It does not copy proprietary source, private data, protected branding, logos, visual design, marketing copy, or assets.
- All records in `data/` are synthetic seed data created for this repository.
- Integrations are mocked locally. The app does not call real third-party services, send emails, open tickets, or bypass access controls.
- Output is non-regulated and informational only. It does not provide medical, legal, financial, insurance, employment, safety-critical, or other regulated advice.

## What It Demonstrates

- Local keyword-based message routing.
- Synthetic knowledge-base responses.
- Deterministic mock handoff references.
- Boundary handling for regulated advice requests.
- Validation of seed data and expected demo behavior.

## Requirements

- Node.js 20 or newer.
- npm.

## Install

```bash
npm install
```

## Run

```bash
npm run build
npm start -- "How do I invite my team and set up a workspace?"
```

Run the bundled synthetic conversation set:

```bash
npm run demo
```

List the synthetic help topics:

```bash
npm start -- --list-topics
```

Return JSON output:

```bash
npm start -- --json "Please escalate this to a human support reviewer."
```

## Validate

```bash
npm run validate
```

The validation script compiles the TypeScript project and checks seed data integrity, deterministic routing, mock handoff formatting, fallback behavior, and regulated-scope refusal behavior.

## Data

- `data/topics.json` contains fictional help topics, keywords, and response steps.
- `data/conversations.json` contains synthetic demo prompts and expected intents.

The seed data intentionally uses placeholder scenarios and must not be replaced with private, regulated, or confidential records.

## Scope Limitations

This is a small demonstration tool, not a production chat service. It has no authentication, persistence, network integrations, model provider, or live support workflow. The routing algorithm is intentionally simple and deterministic so it can be validated locally.
