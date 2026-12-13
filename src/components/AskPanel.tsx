"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, FilePenLine, Sparkles, X } from "lucide-react";
import { useMode } from "@/components/Providers";
import { useContactDraft } from "@/components/ContactDraft";
import { assistantCopy as copy, portfolioData } from "@/data/portfolio";
import { historyLimit, questionLimit, relatedProjects, savedAnswer, templateFor, type ChatRequest, type Turn } from "@/lib/assistant";
import { contactLimits } from "@/lib/contact";
import styles from "./AskPanel.module.css";

type Message = Turn & { saved?: boolean; offline?: boolean; error?: boolean };
type Draft = { text: string; template: boolean };
const limit = contactLimits.message;

export function AskPanel({ open, onDismiss }: { open: boolean; onDismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const request = useRef<AbortController | null>(null);
  const router = useRouter();
  const { isRecruiterMode, toggleMode } = useMode();
  const contact = useContactDraft();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editing, setEditing] = useState(false);
  const [choose, setChoose] = useState(false);

  useEffect(() => {
    const panel = dialog.current;
    if (!panel || !open) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    const viewport = window.visualViewport;
    const fit = () => {
      panel.style.height = viewport ? `${viewport.height}px` : "100dvh";
      panel.style.top = `${viewport?.offsetTop ?? 0}px`;
    };
    fit();
    panel.showModal();
    if (window.matchMedia("(pointer: fine)").matches) composer.current?.focus();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    return () => {
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      panel.close();
      root.style.overflow = overflow;
    };
  }, [open]);

  useEffect(() => {
    if (open && log.current && messages.length) log.current.scrollTop = log.current.scrollHeight;
  }, [open, editing, messages, busy]);

  useEffect(() => () => {
    request.current?.abort();
    request.current = null;
  }, []);

  function clear() {
    request.current?.abort();
    request.current = null;
    setMessages([]);
    setText("");
    setDraft(null);
    setEditing(false);
    setChoose(false);
    setBusy(false);
    composer.current?.focus();
  }

  async function send(action: ChatRequest["action"], question = "") {
    if (request.current || (action !== "draft" && !question.trim())) return;
    const drafting = action === "draft";
    const suggestion = [...copy.suggestions, copy.followUp].find(item => item.question === question);
    const previous = messages.filter((message, i) =>
      message.role === "assistant" ? !message.error : !messages[i + 1]?.error
    );
    const history = previous.slice(-historyLimit).map(({ role, content }) => ({ role, content }));
    const append = (content: string, options: Partial<Message> = {}) =>
      setMessages(current => [...current, { role: "assistant", content, ...options }]);
    if (!drafting) {
      if (action === "ask") setText("");
      setMessages(current => [...current, { role: "user", content: question }]);
      if (suggestion && previous.every(m => m.role === "user" || m.saved)) {
        append(suggestion.answer, { saved: true });
        return;
      }
    }

    const controller = new AbortController();
    request.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 25000);
    setBusy(true);
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, question, history } satisfies ChatRequest),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      if (typeof data.text !== "string" || !data.text.trim()) throw new Error();
      if (request.current !== controller) return;
      if (drafting) {
        setDraft({ text: data.text, template: false });
        setEditing(true);
      } else append(data.text);
    } catch (error) {
      if (request.current !== controller) return;
      if (drafting) {
        setDraft({ text: templateFor(messages), template: true });
        setEditing(true);
      } else {
        const fallback = suggestion?.answer ?? savedAnswer(question, history);
        if (fallback) append(fallback, { saved: true, offline: true });
        else append(error instanceof Error && error.message === "429" ? copy.limited : copy.unavailable, { error: true });
      }
    } finally {
      window.clearTimeout(timeout);
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  function goToContact(useDraft = false) {
    if (useDraft && draft) {
      if (!choose && contact.message.trim() && contact.message !== draft.text) {
        setChoose(true);
        return;
      }
      contact.setMessage(draft.text);
      setDraft(null);
    }
    setEditing(false);
    setChoose(false);
    contact.setRequested(true);
    onDismiss();
    if (isRecruiterMode) toggleMode();
    if (location.pathname !== "/") router.push("/", { scroll: false });
  }

  const last = messages.at(-1);
  const showFollowUp = last?.role === "assistant" && /hireon/i.test(last.content)
    && !messages.some(message => message.content === copy.followUp.question);
  const suggestions = (
    <div className={styles.suggestions}>
      {copy.suggestions.map(({ question }) => (
        <button type="button" key={question} disabled={busy} onClick={() => send("suggestion", question)}>
          {question}<ArrowUpRight size={16} aria-hidden />
        </button>
      ))}
    </div>
  );

  return (
    <dialog ref={dialog} className={styles.panel} data-assistant data-lenis-prevent
      aria-labelledby="ask-title" onCancel={event => { event.preventDefault(); onDismiss(); }}
      onClick={event => { if (event.target === dialog.current && event.clientX < event.currentTarget.getBoundingClientRect().left) onDismiss(); }}
      onKeyDown={event => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") event.preventDefault();
        event.stopPropagation();
      }}
    >
      <header className={styles.top}>
        <h2 id="ask-title"><Sparkles size={20} aria-hidden />{copy.name}</h2>
        {(messages.length > 0 || text || draft) && <button type="button" className={styles.clear} onClick={clear}>{copy.clear}</button>}
        <button type="button" className="icon-button" aria-label={copy.close} onClick={onDismiss}><X size={22} /></button>
      </header>

      {editing && draft ? (
        <div className={styles.review}>
          <button type="button" className={styles.link} onClick={() => { setChoose(false); setEditing(false); }}>
            <ArrowLeft size={15} aria-hidden />{copy.back}
          </button>
          <h3>{copy.edit}</h3>
          <p>{copy.draftHint}</p>
          {draft.template && <p role="status">{copy.draftUnavailable}</p>}
          <textarea aria-label={copy.draftLabel} rows={8} dir="auto" value={draft.text}
            onChange={event => { setChoose(false); setDraft({ ...draft, text: event.target.value }); }} />
          <small>{draft.text.length} / {limit}</small>
          {draft.text.length > limit && <p role="alert">{copy.long}</p>}
          {choose && <>
            <p role="alert">{copy.conflict}</p>
            <blockquote dir="auto">{contact.message}</blockquote>
            <button className={styles.link} type="button" onClick={() => goToContact()}>{copy.keep}</button>
          </>}
          <button className={styles.primary} type="button" onClick={() => goToContact(true)}
            disabled={!draft.text.trim() || draft.text.length > limit}>
            {choose ? copy.replace : copy.continue}<ArrowRight size={16} aria-hidden />
          </button>
        </div>
      ) : (
        <>
          <div className={styles.log} ref={log}>
            {!messages.length && (
              <div className={styles.welcome}>
                <div className={styles.mark} aria-hidden><Sparkles size={28} strokeWidth={1.6} /></div>
                <span className="eyebrow">{copy.label}</span>
                <h3>{copy.title}</h3>
                <p>{copy.welcome}</p>
                {suggestions}
              </div>
            )}
            <div role="log" aria-label={copy.label} aria-live="polite">
              {messages.map((message, i) => (
                <div key={i} className={message.role === "user" ? styles.question : styles.answer}>
                  {message.saved && <small>{message.offline ? copy.offline : copy.saved}</small>}
                  <p dir="auto">{message.content}</p>
                  {message.role === "assistant" && !message.error && (
                    <div className={styles.references}>
                      {relatedProjects(message.content).map(project => (
                        <Link key={project.slug} href={`/projects/${project.slug}`} onNavigate={onDismiss} className={styles.link}>
                          {project.displayTitle || project.title} <ArrowRight size={14} aria-hidden />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {busy && <p className={styles.thinking} role="status">{copy.thinking}</p>}
            </div>
            {last?.error && suggestions}
            {showFollowUp && (
              <div className={styles.suggestions}>
                <button type="button" disabled={busy} onClick={() => send("suggestion", copy.followUp.question)}>
                  {copy.followUp.question}<ArrowUpRight size={16} aria-hidden />
                </button>
              </div>
            )}
          </div>
          <footer className={styles.footer}>
            <div className={styles.actions}>
              {messages.length > 0 &&
                <button type="button" disabled={busy} onClick={() => draft ? setEditing(true) : send("draft")}>
                  <FilePenLine size={14} aria-hidden />{draft ? copy.edit : copy.draft}
                </button>}
              <button type="button" onClick={() => goToContact()}>{copy.contact}</button>
              <Link href="/#projects" onNavigate={onDismiss}>{copy.projects}</Link>
              <a href="/Rrezon_Curraj_CV.pdf" download>{copy.cv}</a>
              <a href={`mailto:${portfolioData.personal.email}`}>{copy.email}</a>
            </div>
            <form className={styles.input} onSubmit={event => { event.preventDefault(); void send("ask", text.trim()); }}>
              <textarea ref={composer} dir="auto" rows={1} maxLength={questionLimit} placeholder={copy.placeholder}
                aria-label={copy.placeholder} value={text} onChange={event => setText(event.target.value)}
                onKeyDown={event => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }} />
              <button type="submit" disabled={busy || !text.trim()} aria-label={copy.send}><ArrowUp size={20} /></button>
            </form>
            <p>{copy.privacy}</p>
          </footer>
        </>
      )}
    </dialog>
  );
}
