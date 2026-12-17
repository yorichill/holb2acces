import { db } from "./db";
import { userOpensAt } from "./schedule";

const DAY = 86400000;
const GRACE_MS = 30_000; // marge réseau à la soumission

export type QuizStatus = "upcoming" | "open" | "late" | "done";

/** Statut d'une évaluation : à venir, ouverte le jour J, rattrapable ensuite (marquée en retard), terminée. */
export function evaluationStatus(opensAt: Date | null, submitted: boolean, now = new Date()): QuizStatus {
  if (submitted) return "done";
  if (!opensAt) return "open";
  if (now.getTime() < opensAt.getTime()) return "upcoming";
  return now.getTime() < opensAt.getTime() + DAY ? "open" : "late";
}

function shuffle<T>(a: T[]) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Ordre d'affichage des options, stable pour une tentative donnée (indices d'origine). */
export function optionOrder(seed: string, n: number) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ i;
    const j = (h >>> 0) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** Démarre (ou reprend) une tentative. Une seule tentative par évaluation ; illimité en entraînement. */
export async function startAttempt(userId: string, quizSlug: string) {
  const quiz = await db.quiz.findUnique({ where: { slug: quizSlug } });
  if (!quiz) throw new Error("QCM introuvable");
  const now = new Date();

  const open = await db.quizAttempt.findFirst({ where: { userId, quizId: quiz.id, submittedAt: null }, orderBy: { startedAt: "desc" } });
  if (open) return open;
  let opensAt: Date | null = null;
  if (quiz.kind === "evaluation") {
    const done = await db.quizAttempt.findFirst({ where: { userId, quizId: quiz.id } });
    if (done) return done;
    const mine = await userOpensAt(userId, quiz);
    if (mine === undefined) throw new Error("Cette évaluation concerne un cursus que tu ne suis pas.");
    opensAt = mine;
    if (opensAt && now < opensAt) throw new Error("Cette évaluation n'est pas encore ouverte.");
  }

  const pool = await db.question.findMany({ where: { projectSlug: { in: JSON.parse(quiz.projectSlugs) as string[] } }, select: { id: true } });
  const picked = shuffle(pool.map((q) => q.id)).slice(0, quiz.questionCount);
  return db.quizAttempt.create({
    data: {
      userId,
      quizId: quiz.id,
      questionIds: JSON.stringify(picked),
      lateStart: quiz.kind === "evaluation" && evaluationStatus(opensAt, false, now) === "late",
    },
  });
}

export function deadline(attempt: { startedAt: Date }, durationMin: number) {
  return new Date(attempt.startedAt.getTime() + durationMin * 60000);
}

/** Enregistre les réponses en cours (reprise possible après rechargement). */
export async function saveProgress(userId: string, attemptId: string, answers: Record<string, number[]>, awayMs: number) {
  const a = await db.quizAttempt.findUnique({ where: { id: attemptId } });
  if (!a || a.userId !== userId || a.submittedAt) return;
  await db.quizAttempt.update({ where: { id: attemptId }, data: { answers: JSON.stringify(answers), awayMs: Math.max(a.awayMs, Math.round(awayMs)) } });
}

/**
 * Note la tentative : une question est juste si l'ensemble des réponses cochées est exactement le bon.
 * Pénalité : le pourcentage de la durée passé hors de la page est retiré du score.
 */
export async function submitAttempt(userId: string, attemptId: string, answers: Record<string, number[]>, awayMs: number) {
  const a = await db.quizAttempt.findUnique({ where: { id: attemptId }, include: { quiz: true } });
  if (!a || a.userId !== userId) throw new Error("Tentative introuvable");
  if (a.submittedAt) return a;

  const now = new Date();
  // Après la fin du temps, on garde les dernières réponses enregistrées
  const timedOut = now.getTime() > deadline(a, a.quiz.durationMin).getTime() + GRACE_MS;
  const finalAnswers = timedOut ? (JSON.parse(a.answers) as Record<string, number[]>) : answers;
  const away = Math.max(a.awayMs, Math.round(awayMs));

  const ids = JSON.parse(a.questionIds) as string[];
  const questions = await db.question.findMany({ where: { id: { in: ids } } });
  const correct = questions.filter((q) => {
    const expected = (JSON.parse(q.answers) as number[]).slice().sort().join(",");
    const given = (finalAnswers[q.id] ?? []).slice().sort().join(",");
    return expected === given;
  }).length;

  const rawScore = ids.length ? (correct / ids.length) * 100 : 0;
  const penalty = Math.min(100, (away / (a.quiz.durationMin * 60000)) * 100);
  const score = Math.max(0, rawScore - penalty);

  return db.quizAttempt.update({
    where: { id: attemptId },
    data: { answers: JSON.stringify(finalAnswers), awayMs: away, submittedAt: now, rawScore, score },
  });
}
