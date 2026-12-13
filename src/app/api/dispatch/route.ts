import { categories, samples, type Sample } from "@/data/dispatch";

const system = `You work at a web design studio. Analyze this fictional incoming email.
Return only a JSON object with these fields:
"category": one of Lead (new work), Invoice (payment request), Support (existing problem)
"summary": an English summary in 14 words or less
"reply": a friendly English reply to the named sender in 35 to 50 words that mentions specific details from their message, with one concrete next question. Never promise action or payment. Never request sensitive details. For invoices only acknowledge receipt, reference the invoice number and ask for a purchase order reference. Omit signatures and placeholders.
For an invoice also include "invoice" with "number", "total" and "due", each copied exactly from the source, including currency and punctuation. No markdown.`;

function parseAnalysis(raw: string, sample: Sample) {
  const result = JSON.parse(raw.trim().replace(/^\x60{3}(json)?/i, "").replace(/\x60{3}$/, ""));
  if (!categories.includes(result?.category) ||
    typeof result.summary !== "string" || !result.summary.trim() || result.summary.length > 200 ||
    typeof result.reply !== "string" || !result.reply.trim() || result.reply.length > 900) return;
  const { category, summary, reply } = result;
  // Cross-check extracted values against the original sample before displaying them.
  if (sample.invoice || category === "Invoice") {
    if (!sample.invoice || category !== "Invoice" ||
      !Object.entries(sample.invoice).every(([key, value]) => result.invoice?.[key] === value)) return;
    return { category, summary, reply, invoice: sample.invoice };
  }
  return { category, summary, reply };
}

const respond = (data: object, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

// Only the built-in messages can reach the model. Share repeated runs for the same example.
const runs = new Map<string, { until: number; result: Promise<ReturnType<typeof parseAnalysis>> }>();

async function analyze(sample: Sample, account: string, token: string) {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`, {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    cache: "no-store", signal: AbortSignal.timeout(18000),
    body: JSON.stringify({
      messages: [
        { role: "system", content: system },
        { role: "user", content: JSON.stringify({ from: sample.name, subject: sample.subject, body: sample.body }) },
      ],
      temperature: 0.1, max_tokens: 360,
    }),
  });
  if (!response.ok) return;
  const data = await response.json();
  const content = data.result?.choices?.[0]?.message?.content ?? data.result?.response;
  if (data.success !== false && typeof content === "string") return parseAnalysis(content, sample);
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? new URL(request.url).host;
  if (origin && origin !== `${new URL(request.url).protocol}//${host}`) return respond({}, 403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return respond({}, 415);
  if (Number(request.headers.get("content-length")) > 256) return respond({}, 413);
  const input = await request.json().catch(() => null);
  const sample = samples.find(item => item.id === input?.id);
  if (!sample || Object.keys(input).length !== 1) return respond({}, 400);

  const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_WORKERS_FREE_CONFIRMED: free } = process.env;
  if (!account || !token || free !== "true") return respond({}, 503);
  let run = runs.get(sample.id);
  if (!run || run.until < Date.now()) {
    run = { until: Date.now() + 60000, result: analyze(sample, account, token).catch(() => undefined) };
    runs.set(sample.id, run);
  }
  const result = await run.result;
  if (!result && runs.get(sample.id) === run) run.until = Date.now() + 5000;
  return result ? respond(result) : respond({}, 503);
}
