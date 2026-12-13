export const categories = ["Lead", "Invoice", "Support"] as const;
export type Category = typeof categories[number];

export type Sample = {
  id: string;
  name: string;
  company: string;
  subject: string;
  time: string;
  body: string;
  category: Category;
  summary: string;
  reply: string;
  invoice?: { number: string; total: string; due: string };
};

export const samples: Sample[] = [
  {
    id: "ceramics", name: "Mira Thompson", company: "Forma Studio", time: "10:42",
    subject: "A new home for our ceramics",
    body: "We’re opening our second studio in March and need a bilingual shop for 80 handmade pieces. We have product photos and a budget of €6,000. Could we talk about a launch before opening day?",
    category: "Lead", summary: "Bilingual shop for 80 products · €6,000 budget · March launch",
    reply: "Hi Mira,\n\nCongratulations on the second studio! Which two languages should the shop support, and how do you manage stock across locations? That will help us scope the work ahead of March.\n\nCould you share a good time for a short call?",
  },
  {
    id: "paper", name: "Tomás Vega", company: "Offset Press", time: "10:18",
    subject: "Final invoice for print proofs",
    body: "Here’s the final invoice OP-2481 for the print proofs. The total including VAT is €1,280.00, due 18 March 2027. Please confirm it reached your accounts team.",
    category: "Invoice", summary: "Print proof invoice awaiting confirmation of receipt",
    invoice: { number: "OP-2481", total: "€1,280.00", due: "18 March 2027" },
    reply: "Hi Tomás,\n\nThanks for sending invoice OP-2481. We’ve received it and noted the due date of 18 March. Can you include the purchase order reference for our review?",
  },
  {
    id: "booking", name: "Ava Chen", company: "Field Club", time: "09:54",
    subject: "Mobile booking issue",
    body: "Customers on iPhones can pick a class but the confirmation button disappears when the keyboard opens. Can you take a look? We have a new class this Friday.",
    category: "Support", summary: "iPhone keyboard hides booking controls · Class starts Friday",
    reply: "Hi Ava,\n\nThanks for flagging the booking issue before Friday. Could you share the iOS version, browser and a screenshot with any customer details hidden? That will help us reproduce it.",
  },
  {
    id: "catalog", name: "Jon Bell", company: "Pine Office", time: "09:26",
    subject: "Trade catalog and dealer access",
    body: "We’d like a private product catalog with dealer pricing and a quote request form. We have 42 resellers. What information do you need for an estimate?",
    category: "Lead", summary: "Private catalog and quote requests for 42 dealers",
    reply: "Hi Jon,\n\nDo your 42 resellers use one price list or individual rates? A sample catalog and the fields you need on the quote form would help us put together an estimate.",
  },
  {
    id: "type", name: "Nora Ali", company: "Index Type", time: "08:51",
    subject: "Annual type license renewal",
    body: "Invoice IT-039 for the annual web font license totals €420.00. Payment is due 24 March 2027. Let us know if the domain has changed.",
    category: "Invoice", summary: "Annual font license renewal · Check the licensed domain",
    invoice: { number: "IT-039", total: "€420.00", due: "24 March 2027" },
    reply: "Hi Nora,\n\nThanks for invoice IT-039. Could you confirm the domain and the traffic tier covered by this renewal so we can check them before payment?",
  },
  {
    id: "forms", name: "Elio Rossi", company: "Alto Tours", time: "08:15",
    subject: "Routing our tour requests",
    body: "Our tour guides spend an hour every morning sorting requests by region and language. Could you build a workflow to route the messages and prepare a first reply for review?",
    category: "Lead", summary: "Route trip inquiries by region and language for guide review",
    reply: "Hi Elio,\n\nWhich regions and languages should the workflow cover? A few anonymized requests would help us map the routing rules and show how your guides could review each draft.",
  },
];

export const dispatchCopy = {
  title: "Dispatch",
  description: "An interactive inbox for reviewing incoming leads, invoices and support requests.",
  demo: "Demo workspace",
  exit: "Portfolio",
  heading: "Review inbox",
  subheading: "Sort requests, check invoices and review replies.",
  tabs: ["Inbox", "Follow-ups", "Completed"],
  total: "In review", leads: "Open leads", invoices: "Invoices", saved: "Est. time saved",
  basis: "Estimate based on 4 minutes per completed review. Illustrative only.",
  search: "Search messages", all: "All",
  empty: "No matching messages", back: "Back to list",
  prompt: "Run AI", busy: "Analyzing…", retry: "Run again",
  savedDraft: "Sample draft", liveDraft: "AI draft", edited: "Edited draft",
  draft: "Reply draft", copy: "Copy", copied: "Copied", manualCopy: "Select and copy the draft manually.",
  done: "Complete review", reopen: "Reopen", cancel: "Cancel", schedule: "Set follow-up",
  due: "Follow up", scheduled: "Follow-up saved", completed: "Review completed", reopened: "Moved to inbox",
  reset: "Reset demo", confirm: "Reset all demo edits and reminders?",
  fields: ["Invoice", "Amount", "Due date"],
  failed: "Live analysis is unavailable. Your current draft is still here.",
  overwrite: "Replace your edited draft with a new analysis?",
  demoNote: "Sample data only. Edits stay in this tab. Nothing is sent.",
  reminder: "Download calendar reminder", detail: "Review message",
  select: "Select a message to begin", runHint: "Analyze the original sample and generate a fresh draft.",
  scheduleHint: "While this tab stays open, the request returns to your inbox on the chosen date.",
  dateHint: "Follow-up date", queue: "Queue", noDraft: "Enter a reply to complete this review.",
};
