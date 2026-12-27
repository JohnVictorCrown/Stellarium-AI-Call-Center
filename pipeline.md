# Pipeline (cheapest / simplest)

CSV upload (web UI) -> detect phone column(s) by header + regex scan of
every cell -> normalize E.164 -> keep US (+1) -> dedupe -> SQLite DB
(contacts, calls, transcripts, suppression) -> dialer queue

Telnyx call -> webhooks (call state) + media stream WS (audio)
  -> VAD silence detection
  -> Whisper transcription of utterance paragraph
     (local faster-whisper = free, or hosted Whisper API = cheap)
  -> cheap LLM with sales system prompt (src/script.ts)
  -> TTS (browser speechSynthesis is free but cannot inject into call
     from server; use cheap server TTS, e.g. Edge TTS / Piper local free,
     or hosted TTS) -> audio frames back into Telnyx stream

State machine per call: dialing -> ringing -> answered -> disclosure ->
listening -> thinking -> speaking -> listening ... -> opt-out/hangup ->
log outcome, next number.

Note: Whisper is not true streaming; utterance-on-silence design matches
that. Latency: silence 700ms + Whisper + LLM + TTS. Keep replies short.
