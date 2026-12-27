# Webhooks — how to connect (Telnyx)

## 1. Public URL
Telnyx must reach your server from the internet.
- Test: ngrok http 3000  -> gives https://xxxx.ngrok-free.app
- Production: Render / VPS with domain, e.g. https://caller.thestellarium.org
Put that in .env as PUBLIC_BASE_URL (no trailing slash).

## 2. Telnyx portal
1. Create account, add balance, buy a US number.
2. Voice -> Programmable Voice -> Create application (Call Control).
3. Webhook URL: PUBLIC_BASE_URL/webhooks/telnyx   Method: POST
4. Assign your US number to this application.
5. Create API key -> put in .env TELNYX_API_KEY (never in chat/code).
6. Connection ID = the application/connection id -> .env TELNYX_CONNECTION_ID.
7. From number -> .env TELNYX_FROM_NUMBER=+1...

## 3. Events you receive
- call.initiated, call.ringing, call.answered
- call.machine.detection.ended (human / machine) -> hang up machines
- call.hangup (cause: normal, busy, no_answer...)
- streaming.started / streaming.stopped / streaming.failed

## 4. Media stream
On outbound call creation we pass stream_url wss://.../media and
stream_track both_tracks. Telnyx opens WebSocket, sends JSON events:
connected, start (call_control_id, media_format), media (base64 audio
payload, mu-law 8kHz by default), stop. We send back media events with
base64 audio to speak into the call.

## 5. Test order
1. npm run build && npm run dry -> check CSV queue count, calls nobody.
2. Call your own number only (TEST_NUMBER in .env).
3. Check webhook logs + transcript log.
4. Only then real list, small batch, calling hours, opt-in numbers.
