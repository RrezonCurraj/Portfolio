"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

function useDraftState() {
  const [message, setMessage] = useState("");
  const [requested, setRequested] = useState(false);
  return { message, setMessage, requested, setRequested };
}

const ContactDraft = createContext<ReturnType<typeof useDraftState> | null>(null);

export function ContactDraftProvider({ children }: { children: ReactNode }) {
  const state = useDraftState();
  return <ContactDraft.Provider value={state}>{children}</ContactDraft.Provider>;
}

export function useContactDraft() {
  const draft = useContext(ContactDraft);
  if (!draft) throw new Error("Missing ContactDraftProvider");
  return draft;
}
