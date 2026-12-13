/** @jest-environment node */
import { POST } from "@/app/api/ask/route";
import { assistantCopy, portfolioData } from "@/data/portfolio";

const url = "http://localhost:3000/api/ask";
const input = { action: "ask", history: [], question: "Tell me about Hireon" };
const send = (data: unknown, headers = {}) => POST(new Request(url, {
  method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(data),
}));

beforeEach(() => {
  jest.replaceProperty(process, "env", {
    ...process.env,
    CLOUDFLARE_WORKERS_FREE_CONFIRMED: "true",
    CLOUDFLARE_ACCOUNT_ID: "test-id",
    CLOUDFLARE_API_TOKEN: "test-token",
  });
  jest.spyOn(global, "fetch").mockRejectedValue(new Error("offline"));
});
afterEach(() => jest.restoreAllMocks());

it("requires free plan confirmation and credentials", async () => {
  delete process.env.CLOUDFLARE_WORKERS_FREE_CONFIRMED;
  expect((await send(input)).status).toBe(503);
  process.env.CLOUDFLARE_WORKERS_FREE_CONFIRMED = "true";
  delete process.env.CLOUDFLARE_API_TOKEN;
  expect((await send(input)).status).toBe(503);
  expect(fetch).not.toHaveBeenCalled();
});

it("rejects oversized questions, invalid turns, non-portfolio instructions and cross-site calls", async () => {
  for (const data of [null, {}, { ...input, question: "x".repeat(1001) }, { ...input, action: "suggestion" },
    { ...input, history: [{ role: "system", content: "invalid" }, { role: "assistant", content: "yes" }] }]) {
    expect((await send(data)).status).toBe(400);
  }
  expect((await send(input, { Origin: "https://outside.example" })).status).toBe(403);
  expect(fetch).not.toHaveBeenCalled();
});

it("uses only the visitor's notes and latest answer for the draft model", async () => {
  jest.mocked(fetch).mockResolvedValue(Response.json({ success: true, result: { choices: [{ message: { content: "Hallo Rrezon!" } }] } }));
  const history = [{ role: "user", content: "Auf Deutsch bitte" }, { role: "assistant", content: "Gerne." }];
  const response = await send({ history, question: "", action: "draft" },
    { origin: "http://127.0.0.1:3000", host: "127.0.0.1:3000" });
  expect(await response.json()).toEqual({ text: "Hallo Rrezon!" });
  expect(response.headers.get("cache-control")).toBe("no-store");
  const [endpoint, options] = jest.mocked(fetch).mock.calls[0];
  expect(endpoint).toBe("https://api.cloudflare.com/client/v4/accounts/test-id/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast");
  const { messages } = JSON.parse(String(options?.body));
  expect(messages[0].content).toContain("editable inquiry");
  expect(messages[0].content).not.toContain(portfolioData.personal.contactFormRecipient);
  expect(messages).toHaveLength(2);
  expect(JSON.parse(messages[1].content)).toEqual({ background: [], lastReply: "Gerne.", latestRequest: "Auf Deutsch bitte" });
});

it("falls back when a draft simply echoes the conversation", async () => {
  const content = "Wir suchen einen React-Entwickler. Können wir ihm eine Anfrage senden?";
  const history = [{ role: "user", content }, { role: "assistant", content: "Ja." }];
  jest.mocked(fetch).mockResolvedValue(Response.json({ result: { response: content } }));
  const response = await send({ action: "draft", question: "", history });
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({});
});

it("retains conversation language on preset questions and accepts plain response text", async () => {
  jest.mocked(fetch).mockResolvedValue(Response.json({ result: { response: "Përshëndetje!" } }));
  const response = await send({ ...input, action: "suggestion", question: assistantCopy.suggestions[0].question });
  expect(await response.json()).toEqual({ text: "Përshëndetje!" });
  const [endpoint, options] = jest.mocked(fetch).mock.calls[0];
  expect(endpoint).toBe("https://api.cloudflare.com/client/v4/accounts/test-id/ai/run/@cf/zai-org/glm-4.7-flash");
  expect(options?.body).toContain("preserve my conversation language");
  expect(options?.body).not.toContain(portfolioData.personal.contactFormRecipient);
});

it("routes English schedule and rate questions to direct contact without guessing", async () => {
  for (const question of ["Do you have time to make me a website tomorrow?", "How much does Rrezon charge?"]) {
    const response = await send({ ...input, question });
    expect(await response.json()).toEqual({ text: assistantCopy.pricing });
  }
  expect(fetch).not.toHaveBeenCalled();
});

it("does not retry, leak errors or use a paid fallback on quota exhaustion", async () => {
  jest.mocked(fetch).mockResolvedValue(new Response("provider details", { status: 429 }));
  const response = await send(input);
  expect(response.status).toBe(429);
  expect(await response.json()).toEqual({});
  expect(fetch).toHaveBeenCalledTimes(1);
});

it("caps successive requests even when the provider fails", async () => {
  const headers = { "x-real-ip": "192.0.2.50" };
  for (let i = 0; i < 10; i++) expect((await send(input, headers)).status).toBe(503);
  expect((await send(input, headers)).status).toBe(429);
  expect(fetch).toHaveBeenCalledTimes(10);
});
