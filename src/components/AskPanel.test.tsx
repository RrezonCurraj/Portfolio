import { act, fireEvent, render, screen } from "@testing-library/react";
import { AskPanel } from "@/components/AskPanel";
import { useContactDraft } from "@/components/ContactDraft";
import { ModeProvider } from "@/components/Providers";
import { assistantCopy as copy } from "@/data/portfolio";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));

const originalFetch = global.fetch;
const button = (name: string) => screen.getByRole("button", { name });
function Field() {
  const { message, setMessage } = useContactDraft();
  return <input aria-label="Current inquiry" value={message} onChange={event => setMessage(event.target.value)} />;
}
function renderPanel() {
  const dismiss = jest.fn();
  render(<ModeProvider><AskPanel open onDismiss={dismiss} /><Field /></ModeProvider>);
  return dismiss;
}
function ask(question: string) {
  fireEvent.change(screen.getByLabelText(copy.placeholder), { target: { value: question } });
  fireEvent.click(button(copy.send));
}

beforeEach(() => { global.fetch = jest.fn(); });
afterEach(() => { global.fetch = originalFetch; });

it("opens and answers English suggestions without inference and keeps unsent text", () => {
  renderPanel();
  fireEvent.change(screen.getByLabelText(copy.placeholder), { target: { value: "One more thing" } });
  fireEvent.click(button(copy.suggestions[0].question));
  expect(screen.getByRole("link", { name: "Hireon" })).toHaveAttribute("href", "/projects/hireon");
  fireEvent.click(button(copy.followUp.question));
  expect(screen.getByText(copy.followUp.answer)).toBeVisible();
  expect(screen.getByLabelText(copy.placeholder)).toHaveValue("One more thing");
  expect(fetch).not.toHaveBeenCalled();
});

it("keeps context when switching languages and only transfers an explicitly approved draft", async () => {
  const dismiss = renderPanel();
  const field = screen.getByLabelText("Current inquiry");
  fireEvent.change(field, { target: { value: "Existing message" } });
  const reply = (text: string) => ({ ok: true, json: async () => ({ text }) }) as Response;
  jest.mocked(fetch).mockResolvedValueOnce(reply("Rrezoni ndërtoi Hireon."))
    .mockResolvedValueOnce(reply("Hireon nutzt Puter.js."))
    .mockResolvedValueOnce(reply("Hallo Rrezon!"));
  ask("Çfarë ndërtoi?");
  await screen.findByText("Rrezoni ndërtoi Hireon.");
  ask("Wie funktioniert das?");
  await screen.findByText("Hireon nutzt Puter.js.");
  const request = JSON.parse(String(jest.mocked(fetch).mock.calls[1][1]?.body));
  expect(request.history).toEqual([
    { role: "user", content: "Çfarë ndërtoi?" },
    { role: "assistant", content: "Rrezoni ndërtoi Hireon." },
  ]);
  fireEvent.click(button(copy.draft));
  const draft = await screen.findByLabelText(copy.draftLabel);
  expect(draft).toHaveValue("Hallo Rrezon!");
  fireEvent.change(draft, { target: { value: "x".repeat(2001) } });
  expect(button(copy.continue)).toBeDisabled();
  fireEvent.change(draft, { target: { value: "مرحبًا ريزون" } });
  fireEvent.click(button(copy.continue));
  expect(field).toHaveValue("Existing message");
  fireEvent.click(button(copy.replace));
  expect(field).toHaveValue("مرحبًا ريزون");
  expect(dismiss).toHaveBeenCalledTimes(1);
  expect(fetch).toHaveBeenCalledTimes(3);
  for (const [url, options] of jest.mocked(fetch).mock.calls) {
    expect(url).toBe("/api/ask");
    expect(options?.body).not.toContain("Existing message");
  }
});

it("keeps contact links and saved answers usable on quota exhaustion", async () => {
  renderPanel();
  jest.mocked(fetch).mockResolvedValue({ ok: false, status: 429 } as Response);
  ask("Is there more?");
  expect(await screen.findByText(copy.limited)).toBeVisible();
  expect(screen.getByRole("link", { name: copy.cv })).toHaveAttribute("download");
  fireEvent.click(button(copy.suggestions[3].question));
  fireEvent.click(button(copy.draft));
  expect(await screen.findByLabelText(copy.draftLabel)).toHaveValue(copy.roleDraft);
  expect(screen.getByText(copy.draftUnavailable)).toBeVisible();
});

it("discards a pending reply when chat is cleared", async () => {
  let resolve!: (response: Response) => void;
  jest.mocked(fetch).mockReturnValue(new Promise<Response>(done => { resolve = done; }));
  renderPanel();
  ask("Tell me more");
  fireEvent.click(button(copy.clear));
  await act(async () => resolve({ ok: true, json: async () => ({ text: "Late response" }) } as Response));
  expect(screen.queryByText("Late response")).toBeNull();
  expect(screen.getByText(copy.title)).toBeVisible();
});
