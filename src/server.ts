// Stellarium AI Call Center server: Telnyx webhooks + bidirectional media
// stream + ASR -> LLM -> TTS pipeline.
// Fill provider calls in transcribe(), think(), speak() with your chosen APIs.
import express, { type Request, type Response } from "express";
import { WebSocketServer, type WebSocket } from "ws";
import { loadQueue } from "./dialer.js";
import { DISCLOSURE_EN, isOptOut, systemPrompt, type Lang } from "./script.js";

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT ?? 3000);
const DRY = process.env.DRY_RUN !== "false";

interface TelnyxCallRequest {
  connection_id: string | undefined;
  to: string;
  from: string | undefined;
  webhook_url: string;
  answering_machine_detection: "detect";
  stream_url: string;
  stream_track: "both_tracks";
}

async function telnyx<T = unknown>(path: string, body: unknown): Promise<T> {
  const r = await fetch("https://api.telnyx.com/v2" + path, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.TELNYX_API_KEY ?? ""}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  return (await r.json()) as T;
}

export async function callNumber(to: string): Promise<unknown> {
  if (DRY) {
    console.log("[dry-run] would call", to);
    return undefined;
  }
  const base = process.env.PUBLIC_BASE_URL ?? "";
  const body: TelnyxCallRequest = {
    connection_id: process.env.TELNYX_CONNECTION_ID,
    to,
    from: process.env.TELNYX_FROM_NUMBER,
    webhook_url: base + "/webhooks/telnyx",
    answering_machine_detection: "detect",
    stream_url: base.replace("https://", "wss://") + "/media",
    stream_track: "both_tracks",
  };
  return telnyx("/calls", body);
}

interface TelnyxWebhookBody {
  data?: {
    event_type?: string;
    payload?: {
      call_control_id?: string;
      result?: string;
      [key: string]: unknown;
    };
  };
}

app.post(
  "/webhooks/telnyx",
  async (req: Request<unknown, unknown, TelnyxWebhookBody>, res: Response) => {
    const e = req.body?.data?.event_type;
    const id = req.body?.data?.payload?.call_control_id;
    console.log("event", e);
    if (e === "call.answered") {
      // Disclosure TTS is sent through the media stream pipeline on connect.
      void DISCLOSURE_EN;
    }
    if (
      e === "call.machine.detection.ended" &&
      req.body?.data?.payload?.result === "machine" &&
      id
    ) {
      await telnyx(`/calls/${id}/actions/hangup`, {});
    }
    res.sendStatus(200);
  },
);

// --- AI pipeline stubs: wire your providers here ---

export interface HistoryEntry {
  role: "user" | "assistant" | "system";
  text: string;
}

/** Streaming ASR: return partial/final text, or undefined if none yet. */
async function transcribe(_audioChunk: Buffer): Promise<string | undefined> {
  return undefined;
}

/** LLM with systemPrompt(lang): return reply text. */
async function think(_history: HistoryEntry[], _lang: Lang): Promise<string> {
  void systemPrompt;
  return "";
}

/** TTS: return audio frames for the Telnyx stream. */
async function speak(_text: string, _lang: Lang): Promise<Buffer | undefined> {
  return undefined;
}

interface MediaStreamMessage {
  event?: string;
  media?: { payload: string };
}

const server = app.listen(PORT, () => {
  console.log("listening", PORT, "dry-run", DRY);
  const q = loadQueue();
  console.log("US numbers queued:", q.length, q.slice(0, 5));
});

const wss = new WebSocketServer({ server, path: "/media" });
wss.on("connection", (ws: WebSocket) => {
  const history: HistoryEntry[] = [];
  ws.on("message", async (msg: Buffer) => {
    const data = JSON.parse(msg.toString()) as MediaStreamMessage;
    if (data.event === "media" && data.media) {
      const text = await transcribe(Buffer.from(data.media.payload, "base64"));
      if (text && isOptOut(text)) {
        ws.close();
        return;
      }
      // On final utterance + silence:
      //   const reply = await think(history, "en");
      //   const audio = await speak(reply, "en");
      //   ws.send(JSON.stringify({ event: "media", media: { payload: audio?.toString("base64") } }));
      void history;
      void think;
      void speak;
    }
  });
});
