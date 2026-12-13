import { assistantCopy, portfolioData } from "@/data/portfolio";

export const questionLimit = 1000;
export const answerLimit = 2400;
export const historyLimit = 8;

export type Turn = { role: "user" | "assistant"; content: string };
export type ChatRequest = {
  history: Turn[];
  question: string;
  action: "ask" | "draft" | "suggestion";
};

export function relatedProjects(text: string) {
  const lower = text.toLowerCase();
  return portfolioData.projects.filter(project =>
    project.caseStudy && [project.slug, project.displayTitle, project.title].some(
      name => name && lower.includes(name.toLowerCase())
    )
  );
}

export function templateFor(history: Turn[]) {
  const questions = history.filter(turn => turn.role === "user").map(turn => turn.content);
  if (/recruit|\brole\b|our team|job offer|hiring|interview/i.test(questions.join(" "))) {
    return assistantCopy.roleDraft;
  }
  for (const text of questions.reverse()) {
    const project = relatedProjects(text)[0];
    if (project) return assistantCopy.related(project.displayTitle || project.title);
  }
  return assistantCopy.projectDraft;
}

export function savedAnswer(question: string, history: Turn[]) {
  if (/\b(cost|rate|rates|pricing|budget|price|availability|available)\b/i.test(question)) return assistantCopy.pricing;
  if (/social media|graphic design|instagram/i.test(question)) return assistantCopy.social;
  const projects = relatedProjects(question);
  const lastReply = history.at(-1)?.content ?? "";
  if (/\b(fail|fails|failure|fallback|down|error)\b/i.test(question) &&
    /hireon/i.test(projects.length ? question : lastReply)) return assistantCopy.followUp.answer;
  if (projects.length) {
    const project = projects[0];
    return `${project.title}. ${project.description} ${project.tech.join(", ")}.`;
  }
  if (/\b(skills|stack|tools|technologies|n8n|gemini|claude)\b/i.test(question)) return assistantCopy.skills;
  if (/\b(ai|automation)\b/i.test(question)) return assistantCopy.suggestions[0].answer;
  if (/\b(projects|portfolio|work samples)\b/i.test(question)) return assistantCopy.suggestions[1].answer;
  if (/\b(client|business|website|freelance)\b/i.test(question)) return assistantCopy.suggestions[2].answer;
  if (/\b(team|experience|hiring|hire|recruiting)\b/i.test(question)) return assistantCopy.suggestions[3].answer;
}
