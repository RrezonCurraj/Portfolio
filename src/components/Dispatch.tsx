"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowUpRight, CalendarClock, Check, CheckCheck, ChevronRight, Clock3, Copy,
  Download, Inbox, Mail, Plus, ReceiptText, RotateCcw, Search, Sparkles, Users, Zap,
} from "lucide-react";
import { categories, dispatchCopy as copy } from "@/data/dispatch";
import { calendarLink, initialReviews, localDate, queueDueReviews, restoreReviews, storageKey, type Review } from "@/lib/dispatch";
import { cn } from "@/lib/utils";
import styles from "./Dispatch.module.css";

const icons = [Inbox, CalendarClock, CheckCheck];
const fields = ["number", "total", "due"] as const;

export function Dispatch() {
  const [items, setItems] = useState(initialReviews);
  const [tab, setTab] = useState(0);
  const [filter, setFilter] = useState(copy.all);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");
  const [date, setDate] = useState("");
  const [showDetail, setShowDetail] = useState(false);
  const detail = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setItems(queueDueReviews(restoreReviews(), localDate()));
      setReady(true);
    });
    const refresh = () => setItems(existing => queueDueReviews(existing, localDate()));
    const timer = window.setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(storageKey, JSON.stringify(items)); } catch { /* In-memory mode. */ }
  }, [items, ready]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (showDetail && window.matchMedia("(max-width: 760px)").matches) {
      detail.current?.focus({ preventScroll: true });
      detail.current?.scrollIntoView({ block: "start" });
    }
  }, [showDetail]);

  const counts = copy.tabs.map((_, index) => items.filter(item => item.status === index).length);
  const stats = [
    { label: copy.total, value: counts[0], icon: Mail },
    { label: copy.leads, value: items.filter(item => item.category === "Lead" && item.status !== 2).length, icon: Users },
    { label: copy.invoices, value: items.filter(item => item.category === "Invoice" && item.status !== 2).length, icon: ReceiptText },
    { label: copy.saved, value: counts[2] * 4 + " min", icon: Clock3 },
  ];
  const list = items.filter(item => item.status === tab && (filter === copy.all || item.category === filter) &&
    [item.subject, item.name, item.company, item.body].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  if (tab !== 2) list.sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));
  const current = list.find(item => item.id === selected) ?? list[0];

  function update(id: string, changes: Partial<Review>) {
    setItems(previous => previous.map(item => item.id === id ? { ...item, ...changes } : item));
  }

  function pick(id = "") {
    setSelected(id);
    setDate("");
    setShowDetail(!!id);
  }

  function switchTab(index: number) {
    pick();
    setSearch("");
    setFilter(copy.all);
    setTab(index);
  }

  function move(status: Review["status"]) {
    update(current.id, { status, due: status === 1 ? date : undefined });
    setNotice([copy.reopened, copy.scheduled, copy.completed][status]);
    pick();
  }

  async function analyze(item: Review) {
    if (busy || (item.edited && !window.confirm(copy.overwrite))) return;
    setBusy(item.id);
    try {
      const response = await fetch("/api/dispatch", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id }),
      });
      if (!response.ok) throw new Error();
      const { category, summary, reply, invoice } = await response.json();
      update(item.id, { category, summary, reply, invoice, live: true, edited: false });
    } catch { setNotice(copy.failed); } finally { setBusy(""); }
  }

  async function copyReply() {
    try {
      await navigator.clipboard.writeText(current.reply);
      setNotice(copy.copied);
    } catch { setNotice(copy.manualCopy); }
  }

  return <main className={styles.app}>
    <div className={styles.shell}>
      <header className={styles.top}>
        <div className={styles.brand}>
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <path fill="currentColor" d="M0 4h19l5 5H5zm0 9h23l5 5H5zm0 9h15l5 5H5z"/>
          </svg>{copy.title}
        </div>
        <span className={styles.demo}>{copy.demo}</span>
        <Link href="/">{copy.exit} <ArrowUpRight size={15}/></Link>
      </header>
      <div className={styles.heading}>
        <div><h1>{copy.heading}</h1><p>{copy.subheading}</p></div>
        <button disabled={!!busy} onClick={() => {
          if (window.confirm(copy.confirm)) { setItems(initialReviews); switchTab(0); }
        }}><RotateCcw size={14}/>{copy.reset}</button>
      </div>
      <div className={styles.stats}>
        {stats.map(({ label, value, icon: Icon }) => <div key={label}>
          <Icon size={18}/><span>{label}</span><strong>{value}</strong>
        </div>)}
      </div>
      <nav className={styles.tabs} aria-label={copy.queue}>
        {copy.tabs.map((label, i) => {
          const Icon = icons[i];
          return <button key={label} aria-pressed={tab === i} onClick={() => switchTab(i)}>
            <Icon size={16}/>{label}<span>{counts[i]}</span>
          </button>;
        })}
      </nav>
      <div className={cn(styles.panes, showDetail && current && styles.open)}>
        <div className={styles.queue}>
          <label className={styles.search}><Search size={16}/>
            <input type="search" aria-label={copy.search} placeholder={copy.search} value={search}
              onChange={e => { setSearch(e.target.value); pick(); }}/>
          </label>
          <div className={styles.filters}>
            {[copy.all, ...categories].map(label => <button key={label} aria-pressed={filter === label}
              onClick={() => { setFilter(label); pick(); }}>{label}</button>)}
          </div>
          {list.map(item => <button className={styles.row} key={item.id} onClick={() => pick(item.id)}
            aria-pressed={current?.id === item.id} data-kind={item.category}>
            <span className={styles.avatar}>{item.name.split(" ").map(part => part[0]).join("")}</span>
            <span className={styles.snippet}>
              <b>{item.name}</b><span>{item.subject}</span>
              <small>{item.category}{item.due && tab === 0 && ` · ${copy.due}`}</small>
            </span>
            <span className={styles.time}>{item.due || item.time}<ChevronRight size={16}/></span>
          </button>)}
          {!list.length && <p className={styles.empty}>{copy.empty}</p>}
        </div>
        <article ref={detail} tabIndex={-1} aria-label={copy.detail} className={styles.detail}>
          {!current ? <div className={styles.empty}><Inbox size={32}/>{copy.select}</div> : <>
            <button className={styles.back} onClick={() => pick()}><ArrowLeft size={16}/>{copy.back}</button>
            <div className={styles.meta} data-kind={current.category}>
              <span className={styles.chip}>{current.category}</span>{current.time}
              {current.due && <a download="follow-up.ics" href={calendarLink(current)} title={copy.reminder} aria-label={copy.reminder}>
                <Download size={14}/>{current.due}</a>}
            </div>
            <h2>{current.subject}</h2>
            <p className={styles.sender}><b>{current.name}</b> · {current.company}</p>
            <p className={styles.body}>{current.body}</p>
            <div className={styles.analysis}>
              <Sparkles size={18}/><span>{current.summary}</span>
              <button disabled={!!busy || tab === 2} title={copy.runHint} onClick={() => analyze(current)}>
                <Zap size={14}/>{busy === current.id ? copy.busy : current.live ? copy.retry : copy.prompt}
              </button>
            </div>
            {current.invoice && <dl className={styles.invoice}>
              {fields.map((key, i) => <div key={key}><dt>{copy.fields[i]}</dt><dd>{current.invoice?.[key]}</dd></div>)}
            </dl>}
            <div className={styles.compose}>
              <div><b>{current.edited ? copy.edited : current.live ? copy.liveDraft : copy.savedDraft}</b>
                <button onClick={copyReply} disabled={!current.reply.trim()}><Copy size={14}/>{copy.copy}</button>
              </div>
              <textarea key={current.id} aria-label={copy.draft} maxLength={2000} value={current.reply}
                readOnly={busy === current.id || tab === 2}
                onChange={e => update(current.id, { reply: e.target.value, edited: true })}/>
            </div>
            <div className={styles.actions}>
              {tab !== 0 && <button disabled={busy === current.id} onClick={() => move(0)}><RotateCcw size={14}/>{copy.reopen}</button>}
              {tab !== 2 && <>
                <button disabled={busy === current.id} onClick={() => setDate(date ? "" : (tab === 1 && current.due) || localDate(2))}>
                  <CalendarClock size={16}/>{date ? copy.cancel : copy.schedule}
                </button>
                <button className={styles.primary} disabled={!current.reply.trim() || busy === current.id}
                  title={!current.reply.trim() ? copy.noDraft : undefined} onClick={() => move(2)}><Check size={17}/>{copy.done}</button>
              </>}
            </div>
            {date && <form className={styles.plan} onSubmit={e => { e.preventDefault(); move(1); }}>
              <span>{copy.scheduleHint}</span>
              <input required type="date" aria-label={copy.dateHint} min={localDate(1)} value={date} onChange={e => setDate(e.target.value)}/>
              <button type="submit" disabled={busy === current.id}><Plus size={15}/>{copy.due}</button>
            </form>}
          </>}
        </article>
      </div>
      <footer className={styles.footer}><span>{copy.demoNote}</span><span>{copy.basis}</span></footer>
    </div>
    <div role="status" className={styles.notice}>{notice}</div>
  </main>;
}
