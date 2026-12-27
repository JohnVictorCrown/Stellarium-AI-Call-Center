// Telnyx AI caller server: webhooks + bidirectional media stream + ASR->LLM->TTS pipeline.
// Fill provider calls in transcribe(), think(), speak() with your chosen APIs.
import express from "express";
import { WebSocketServer } from "ws";
import { loadQueue } from "./dialer.js";
import { DISCLOSURE_EN, systemPrompt, OPT_OUT } from "./script.js";

const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;
const DRY = process.env.DRY_RUN !== "false";

async function telnyx(path, body) {
  const r = await fetch("https://api.telnyx.com/v2" + path, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.TELNYX_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return r.json();
}

export async function callNumber(to) {
  if (DRY) { console.log("[dry-run] would call", to); return; }
  return telnyx("/calls", {
    connection_id: process.env.TELNYX_CONNECTION_ID,
    to, from: process.env.TELNYX_FROM_NUMBER,
    webhook_url: process.env.PUBLIC_BASE_URL + "/webhooks/telnyx",
    answering_machine_detection: "detect",
    stream_url: process.env.PUBLIC_BASE_URL.replace("https://","wss://") + "/media",
    stream_track: "both_tracks",
  });
}

app.post("/webhooks/telnyx", async (req, res) => {
  const e = req.body?.data?.event_type;
  const id = req.body?.data?.payload?.call_control_id;
  console.log("event", e);
  if (e === "call.answered") {
    // disclosure TTS is sent through media stream pipeline on connect
  }
  if (e === "call.machine.detection.ended" && req.body.data.payload.result === "machine") {
    await telnyx(`/calls/${id}/actions/hangup`, {});
  }
  res.sendStatus(200);
});

// --- AI pipeline stubs: wire your providers here ---
async function transcribe(audioChunk) { /* streaming ASR, return partial/final text */ }
async function think(history, lang) { /* LLM with systemPrompt(lang), return reply text */ }
async function speak(text, lang) { /* TTS, return audio frames for Telnyx stream */ }

const server = app.listen(PORT, () => {
  console.log("listening", PORT, "dry-run", DRY);
  const q = loadQueue();
  console.log("US numbers queued:", q.length, q.slice(0,5));
});
const wss = new WebSocketServer({ server, path: "/media" });
wss.on("connection", (ws) => {
  const history = [];
  ws.on("message", async (msg) => {
    const data = JSON.parse(msg.toString());
    if (data.event === "media") {
      const text = await transcribe(Buffer.from(data.media.payload, "base64"));
      if (text && OPT_OUT.some(w => text.toLowerCase().includes(w))) { ws.close(); return; }
      // on final utterance + silence: reply = await think(history,"en"); audio = await speak(reply,"en"); ws.send(...)
    }
  });
});
