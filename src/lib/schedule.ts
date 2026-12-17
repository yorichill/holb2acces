import { db } from "./db";

export const DAY = 86400000;

/**
 * Planning personnel.
 * Chaque formation a un calendrier de référence (formations.json). Une personne inscrite
 * avec une date de début voit toutes les dates du cursus décalées d'autant : même rythme,
 * mêmes durées, mêmes écarts entre projets et QCM.
 */
export type Schedule = Map<string, { trackId: string; slug: string; name: string; startAt: Date; anchor: Date; shiftMs: number }>;

/** Début de référence d'un cursus : son premier projet. */
export async function trackAnchors() {
  const rows = await db.project.groupBy({ by: ["trackId"], _min: { startAt: true } });
  return new Map(rows.map((r) => [r.trackId, r._min.startAt!]));
}

/** Fin de référence d'un cursus, en jours après son début. */
export async function trackLengths() {
  const projects = await db.project.findMany({ select: { trackId: true, startAt: true, durationDays: true } });
  const start = new Map<string, number>();
  const end = new Map<string, number>();
  for (const p of projects) {
    const s = p.startAt.getTime();
    start.set(p.trackId, Math.min(start.get(p.trackId) ?? s, s));
    end.set(p.trackId, Math.max(end.get(p.trackId) ?? 0, s + p.durationDays * DAY));
  }
  return new Map([...start].map(([id, s]) => [id, Math.round((end.get(id)! - s) / DAY)]));
}

/** Inscriptions de la personne, indexées par trackId. */
export async function getSchedule(userId: string): Promise<Schedule> {
  const [enrollments, anchors] = await Promise.all([
    db.enrollment.findMany({ where: { userId }, include: { track: true } }),
    trackAnchors(),
  ]);
  const map: Schedule = new Map();
  for (const e of enrollments) {
    const anchor = anchors.get(e.trackId);
    if (!anchor) continue;
    map.set(e.trackId, { trackId: e.trackId, slug: e.track.slug, name: e.track.name, startAt: e.startAt, anchor, shiftMs: e.startAt.getTime() - anchor.getTime() });
  }
  return map;
}

/** Date de référence → date personnelle (null si la personne ne suit pas ce cursus). */
export function shift(schedule: Schedule, trackId: string, date: Date): Date | null {
  const s = schedule.get(trackId);
  return s ? new Date(date.getTime() + s.shiftMs) : null;
}

export function bySlug(schedule: Schedule) {
  return new Map([...schedule.values()].map((s) => [s.slug, s]));
}

/** "2026-12-17" → minuit UTC, comme les dates importées. */
export function parseDay(v: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(`${v}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export const dayInput = (d: Date) => d.toISOString().slice(0, 10);

/**
 * QCM de la personne : évaluations des cursus suivis (date décalée),
 * entraînements des projets de ces cursus.
 */
export async function getUserQuizzes(userId: string, schedule?: Schedule) {
  const sched = schedule ?? (await getSchedule(userId));
  const slugs = bySlug(sched);
  const projectSlugs = new Set(
    (await db.project.findMany({ where: { trackId: { in: [...sched.keys()] } }, select: { slug: true } })).map((p) => p.slug),
  );
  const quizzes = await db.quiz.findMany({
    orderBy: [{ opensAt: "asc" }, { title: "asc" }],
    include: { attempts: { where: { userId }, orderBy: { startedAt: "desc" } } },
  });
  return quizzes.flatMap((q) => {
    if (q.kind === "evaluation") {
      const s = q.trackSlug ? slugs.get(q.trackSlug) : undefined;
      if (!s || !q.opensAt) return [];
      return [{ ...q, opensAt: new Date(q.opensAt.getTime() + s.shiftMs) }];
    }
    const covers = (JSON.parse(q.projectSlugs) as string[]).some((p) => projectSlugs.has(p));
    return covers ? [q] : [];
  });
}

/** Date d'ouverture personnelle d'un QCM (null = pas de date, ou cursus non suivi). */
export async function userOpensAt(userId: string, quiz: { opensAt: Date | null; trackSlug: string | null }) {
  if (!quiz.opensAt || !quiz.trackSlug) return null;
  const s = bySlug(await getSchedule(userId)).get(quiz.trackSlug);
  return s ? new Date(quiz.opensAt.getTime() + s.shiftMs) : undefined;
}
