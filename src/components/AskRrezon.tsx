"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { assistantCopy } from "@/data/portfolio";

const AskPanel = dynamic(() => import("@/components/AskPanel").then(module => module.AskPanel), { ssr: false });
const openEvent = "portfolio:ask-rrezon";

export function AskButton() {
  return (
    <button
      type="button"
      className="ask-trigger"
      aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new Event(openEvent))}
    >
      <Sparkles size={16} aria-hidden="true" />
      {assistantCopy.name}
    </button>
  );
}

export function AskRrezon() {
  const [state, setState] = useState<"unused" | "open" | "closed">("unused");
  useEffect(() => {
    function open() {
      if (!document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]:not([inert])')) {
        setState("open");
      }
    }
    function checkLink() {
      if (window.location.hash !== "#ask-rrezon") return;
      history.replaceState(history.state, "", location.pathname + location.search);
      open();
    }
    const frame = requestAnimationFrame(checkLink);
    window.addEventListener(openEvent, open);
    window.addEventListener("hashchange", checkLink);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(openEvent, open);
      window.removeEventListener("hashchange", checkLink);
    };
  }, []);
  return state !== "unused" && <AskPanel open={state === "open"} onDismiss={() => setState("closed")} />;
}
