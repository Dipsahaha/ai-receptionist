import { GoogleGenAI } from "@google/genai";

const MODEL = "gemini-2.5-flash";

export const hasKey = () => Boolean(process.env.GEMINI_API_KEY);

function client() {
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
}

type Turn = { role: "user" | "assistant"; content: string };
const toContents = (turns: Turn[]) =>
  turns.map((t) => ({ role: t.role === "user" ? "user" : "model", parts: [{ text: t.content }] }));

const config = (system: string, maxOutputTokens: number) => ({
  systemInstruction: system,
  temperature: 0.2,
  maxOutputTokens,
  thinkingConfig: { thinkingBudget: 0 },
});

export async function* streamAnswer(system: string, turns: Turn[]) {
  const stream = await client().models.generateContentStream({
    model: MODEL,
    contents: toContents(turns),
    config: config(system, 300),
  });
  for await (const chunk of stream) if (chunk.text) yield chunk.text;
}

export async function generateText(system: string, prompt: string, maxOutputTokens = 500) {
  const res = await client().models.generateContent({
    model: MODEL,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: config(system, maxOutputTokens),
  });
  return res.text?.trim() ?? "";
}
