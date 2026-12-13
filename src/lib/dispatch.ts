import { samples, type Sample } from "@/data/dispatch";

export type Review = Sample & {
  status: 0 | 1 | 2;
  due?: string;
  live?: boolean;
  edited?: boolean;
};

export const initialReviews = samples.map((sample): Review => ({ ...sample, status: 0 }));
export const storageKey = "dispatch-demo-v1";

export function restoreReviews(): Review[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || "null");
    if (Array.isArray(saved) && saved.length === samples.length && saved.every((item, i) =>
      item.id === samples[i].id && typeof item.reply === "string" &&
      typeof item.summary === "string" && [0, 1, 2].includes(item.status) &&
      (item.status !== 1 || /^\d{4}-\d{2}-\d{2}$/.test(item.due))
    )) return saved;
  } catch { /* Storage may be disabled. */ }
  return initialReviews;
}

export function localDate(days = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

export function queueDueReviews(items: Review[], today: string) {
  const isDue = (item: Review) => item.status === 1 && item.due && item.due <= today;
  if (!items.some(isDue)) return items;
  return items.map((item): Review => isDue(item) ? { ...item, status: 0 } : item);
}

export function calendarLink(item: Review) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const event = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dispatch//Review//EN", "BEGIN:VEVENT",
    `UID:${item.id}-${item.due}@dispatch.demo`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${item.due?.replaceAll("-", "")}`,
    `SUMMARY:Follow up with ${item.name} at ${item.company}`,
    "BEGIN:VALARM", "TRIGGER:PT9H", "ACTION:DISPLAY", "DESCRIPTION:Follow up",
    "END:VALARM", "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(event);
}
