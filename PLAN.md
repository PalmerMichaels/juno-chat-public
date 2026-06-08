# Clean-Room Implementation Plan

## Scope

Build an original public TypeScript chat demo in this repository. The project will demonstrate a generic conversational support assistant concept using only synthetic data, deterministic local logic, and mocked integrations.

## Clean-Room Constraints

- Do not copy proprietary source, private data, protected branding, logos, visual design, marketing copy, or assets.
- Do not call real third-party services or bypass access controls.
- Use only seed data created for this repository.
- Keep all functionality non-regulated and informational: no medical, legal, financial, employment, insurance, or safety-critical advice.
- Include clear disclaimers in documentation and runtime output.

## Implementation Steps

1. Create a small TypeScript CLI application that routes user messages to synthetic knowledge-base entries, generates short assistant replies, and flags non-regulated scope limitations.
2. Add seed data for fictional topics, intents, and demo conversations.
3. Add validation scripts that build the TypeScript project and assert deterministic behavior, data integrity, and disclaimer coverage.
4. Add README instructions for installing, running, validating, and understanding the clean-room scope.
5. Commit on `main`, push to `origin`, and verify the worktree is clean with local `HEAD` matching `origin/main`.

## Deliverables

- Runnable TypeScript CLI app.
- Synthetic seed data.
- README with clean-room and non-regulated disclaimers.
- Validation script and npm commands.
- Public Git commit pushed to the configured origin.
