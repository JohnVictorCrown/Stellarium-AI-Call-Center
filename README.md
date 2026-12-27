# Stellarium AI Call Center — King John Victor

Automatic AI sales operator in TypeScript. Custom pipeline: Telnyx Voice API
+ media streaming (WebSocket) -> ASR (Whisper endpoint) -> LLM (sales script)
-> TTS -> back into call.

## What it does
- Reads contacts.csv, extracts phone numbers (regex), keeps US numbers only (+1 / 10-digit), dedupes
- Calls one after another (configurable concurrency), resumable log (called_log.csv, progress)
- Call state via Telnyx webhooks: answered, hangup, machine detection
- Media stream: bidirectional audio over WebSocket
- Language: +1 = English (extend: +55 = Portuguese)
- Half-duplex safe mode + barge-in option
- Transcript + outcome logged per call

## Safety / compliance built in
- AI disclosure line at start of script (edit in src/script.ts)
- Opt-out: if person says stop/remove/do not call -> hangup + suppression.txt, never call again
- Calling hours guard, max calls/day, dry-run mode default ON
- Only call numbers with consent/opt-in basis. No impersonation.

## Setup (npm)
Requires Node.js >= 18.

1. Telnyx account, buy US number, create Voice API application, set webhook URL to https://YOUR-SERVER/webhooks/telnyx
2. Copy .env.example to .env, fill keys (never share keys in chat)
3. `npm install`
4. Put contacts.csv in this folder
5. `npm run build`   (compile TypeScript src/ -> dist/)
6. `npm run dry`     (lists US numbers it would call, calls nobody)
7. `npm start`       (real calls, only after test call to your own number)

Development: `npm run dev` runs the TypeScript source directly with reload
(tsx). `npm run typecheck` type-checks without emitting files.

## Files
- src/server.ts — webhook + media stream WebSocket + ASR/LLM/TTS pipeline stubs
- src/dialer.ts — CSV parse, US filter, queue, suppression/called logs
- src/script.ts — sales system prompt EN/PT, disclosure, opt-out words
- public/index.html — browser control panel
- docs-webhooks.md — how to connect Telnyx webhooks/media stream
- pipeline.md — pipeline design notes
- tsconfig.json — TypeScript config (strict, ESM/NodeNext, builds to dist/)
- .env.example — config template
