/** @jest-environment node */
import { POST } from "@/app/api/dispatch/route";
import { samples } from "@/data/dispatch";

const send = (data: unknown, origin = "https://rrezon.dev") => POST(new Request("https://rrezon.dev/api/dispatch", {
  method: "POST", headers: { origin, "Content-Type": "application/json" }, body: JSON.stringify(data),
}));
const mockReply = (value: object) => jest.mocked(fetch).mockResolvedValue(Response.json({
  success: true, result: { choices: [{ message: { content: JSON.stringify(value) } }] },
}));

beforeEach(() => {
  jest.replaceProperty(process, "env", {
    ...process.env,
    CLOUDFLARE_ACCOUNT_ID: "test-id", CLOUDFLARE_API_TOKEN: "test-token", CLOUDFLARE_WORKERS_FREE_CONFIRMED: "true",
  });
  jest.spyOn(global, "fetch");
});

afterEach(() => jest.restoreAllMocks());

it("rejects unknown messages, extra fields and cross-origin calls without running inference", async () => {
  expect((await send({ id: "missing" })).status).toBe(400);
  expect((await send({ id: "paper", body: "my own email" })).status).toBe(400);
  expect((await send({ id: "paper" }, "https://elsewhere.example")).status).toBe(403);
  expect(fetch).not.toHaveBeenCalled();
});

it("requires the free plan flag before processing a sample", async () => {
  delete process.env.CLOUDFLARE_WORKERS_FREE_CONFIRMED;
  expect((await send({ id: "paper" })).status).toBe(503);
  expect(fetch).not.toHaveBeenCalled();
});

it("checks invoice data and shares simultaneous requests for the same sample", async () => {
  const { invoice, category, summary, reply, body } = samples.find(item => item.id === "paper")!;
  mockReply({ invoice, category, summary, reply });
  const result = await Promise.all([send({ id: "paper" }), send({ id: "paper" })]);
  expect(fetch).toHaveBeenCalledTimes(1);
  const payload = String(jest.mocked(fetch).mock.calls[0][1]?.body);
  expect(payload).toContain(body);
  expect(payload).not.toContain(summary);
  for (const response of result) expect(await response.json()).toEqual({ invoice, category, summary, reply });
});

it("rejects a made-up total instead of displaying it", async () => {
  const { invoice, category, summary, reply } = samples.find(item => item.id === "type")!;
  mockReply({ invoice: { ...invoice, total: "€20.00" }, category, summary, reply });
  expect((await send({ id: "type" })).status).toBe(503);
});

it("preserves the sample fallback on a provider error", async () => {
  jest.mocked(fetch).mockRejectedValue(new Error("timeout"));
  expect((await send({ id: "forms" })).status).toBe(503);
});
