import { calendarLink, initialReviews, queueDueReviews, type Review } from "@/lib/dispatch";

it("returns due follow-ups to the inbox without changing completed reviews or edits", () => {
  const due: Review = { ...initialReviews[0], status: 1, due: "2027-03-20", edited: true, reply: "My review" };
  const future: Review = { ...initialReviews[1], status: 1, due: "2027-03-23" };
  const closed: Review = { ...initialReviews[2], status: 2 };
  const result = queueDueReviews([due, future, closed], "2027-03-21");
  expect(result).toEqual([{ ...due, status: 0 }, future, closed]);
  expect(queueDueReviews(result, "2027-03-21")).toBe(result);
  expect(queueDueReviews(result, "2027-03-23")[1].status).toBe(0);
});

it("creates an all-day reminder without including the edited reply", () => {
  const text = decodeURIComponent(calendarLink({ ...initialReviews[0], due: "2027-03-21", reply: "Private draft" }));
  expect(text).toContain("DTSTART;VALUE=DATE:20270321");
  expect(text).toContain("BEGIN:VALARM");
  expect(text).not.toContain("Private draft");
});
