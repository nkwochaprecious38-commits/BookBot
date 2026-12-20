import { z } from 'zod';
import { CATEGORIES } from './categories';

export const aiConfigured = () => Boolean(process.env.GEMINI_API_KEY);

async function gemini(prompt: string, schema: object): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('AI_NOT_CONFIGURED');
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.1, responseMimeType: 'application/json', responseSchema: schema },
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned no content');
  return JSON.parse(text);
}

const catResult = z.object({
  results: z.array(z.object({ id: z.string(), category: z.enum(CATEGORIES), confidence: z.number().min(0).max(1), reasoning: z.string().max(240) })),
});
export type AiCategorization = z.infer<typeof catResult>['results'];

/** Categorizes a batch of transactions. Output is schema-constrained AND re-validated with zod. */
export async function aiCategorize(txns: Array<{ id: string; description: string; amount: number }>, hint?: string): Promise<AiCategorization> {
  const prompt = `You are a bookkeeping assistant for a US accounting firm. Categorize each bank transaction into EXACTLY one of these categories:\n${CATEGORIES.join(', ')}.\nNegative amounts are money out, positive are money in. Return a confidence between 0 and 1 reflecting how certain you are; use "Uncategorized" with low confidence if the description is ambiguous. ${hint ? `Client context: ${hint}\n` : ''}Transactions (JSON):\n${JSON.stringify(txns)}`;
  const schema = {
    type: 'OBJECT', properties: { results: { type: 'ARRAY', items: { type: 'OBJECT', properties: { id: { type: 'STRING' }, category: { type: 'STRING', enum: [...CATEGORIES] }, confidence: { type: 'NUMBER' }, reasoning: { type: 'STRING' } }, required: ['id', 'category', 'confidence', 'reasoning'] } } }, required: ['results'],
  };
  const parsed = catResult.parse(await gemini(prompt, schema));
  const ids = new Set(txns.map((t) => t.id));
  return parsed.results.filter((r) => ids.has(r.id));          // drop hallucinated ids
}

const explainResult = z.object({ summary: z.string().max(600), suggested_action: z.string().max(300) });
export async function aiExplainAnomaly(f: { kind: string; detail: string; description: string; amount: number; category: string | null }) {
  const prompt = `A bookkeeping review flagged this transaction. Explain in two plain sentences why a human reviewer should look at it and suggest one concrete next step. Do not invent facts beyond the data.\n${JSON.stringify(f)}`;
  const schema = { type: 'OBJECT', properties: { summary: { type: 'STRING' }, suggested_action: { type: 'STRING' } }, required: ['summary', 'suggested_action'] };
  return explainResult.parse(await gemini(prompt, schema));
}
