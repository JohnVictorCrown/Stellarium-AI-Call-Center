# Telnyx AI Caller — King John Victor

Custom pipeline: Telnyx Voice API + media streaming (WebSocket) -> streaming ASR -> LLM (sales script) -> TTS -> back into call.

## What it does
- Reads contacts.csv, extracts phone numbers (regex), keeps US numbers only (+1 / 10-digit), dedupes
- Calls one after another (configurable concurrency), resumable log (called_log.csv, progress)
- Call state via Telnyx webhooks: answered, hangup, machine detection
- Media stream: bidirectional audio over WebSocket
- Language: +1 = English (extend: +55 = Portuguese)
- Half-duplex safe mode + barge-in option
- Transcript + outcome logged per call

## Safety / compliance built in
- AI disclosure line at start of script (edit in script.js)
- Opt-out: if person says stop/remove/do not call -> hangup + suppression.txt, never call again
- Calling hours guard, max calls/day, dry-run mode default ON
- Only call numbers with consent/opt-in basis. No impersonation.

## Setup
1. Telnyx account, buy US number, create Voice API application, set webhook URL to https://YOUR-SERVER/webhooks/telnyx
2. Copy .env.example to .env, fill keys (never share keys in chat)
3. npm install
4. Put contacts.csv in this folder
5. npm run dry   (lists US numbers it would call, calls nobody)
6. npm start     (real calls, only after test call to your own number)

## Files
- server.js — webhook + media stream WebSocket + pipeline
- dialer.js — CSV parse, US filter, sequential dialing, logs
- script.js — sales system prompt EN/PT, disclosure, objection handling
- .env.example — config template
