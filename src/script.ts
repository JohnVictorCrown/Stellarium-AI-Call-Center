// Sales script / system prompt. Edit freely.

export type Lang = "en" | "pt";

export const DISCLOSURE_EN =
  "Hello, this is an AI assistant calling on behalf of John Victor from the Stellarium Foundation. This call may be recorded. If you prefer not to receive calls, just say stop.";

export const DISCLOSURE_PT =
  "Olá, sou um assistente de IA ligando em nome de John Victor, da Stellarium Foundation. Esta ligação pode ser gravada. Se preferir não receber ligações, diga parar.";

export function disclosure(lang: Lang): string {
  return lang === "pt" ? DISCLOSURE_PT : DISCLOSURE_EN;
}

export function systemPrompt(lang: Lang): string {
  return lang === "pt"
    ? "Você é um operador de vendas educado da Stellarium Foundation. Siga o roteiro, responda objeções com calma, nunca pressione, nunca minta, ofereça encerrar a qualquer momento. Objetivo: [DEFINA A OFERTA]."
    : "You are a polite sales operator for the Stellarium Foundation. Follow the script, handle objections calmly, never pressure, never lie, offer to end the call anytime. Goal: [DEFINE THE OFFER].";
}

export const OPT_OUT: readonly string[] = [
  "stop",
  "remove me",
  "do not call",
  "don't call",
  "parar",
  "remover",
  "não ligue",
  "nao ligue",
];

export function isOptOut(text: string): boolean {
  const lower = text.toLowerCase();
  return OPT_OUT.some((w) => lower.includes(w));
}
