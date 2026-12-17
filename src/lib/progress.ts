import { db } from "./db";
import { getSchedule, type Schedule } from "./schedule";

export type ProjectWithProgress = Awaited<ReturnType<typeof getProjectsWithProgress>>[number];

/**
 * Projets des cursus que la personne suit, aux dates de SON planning,
 * avec son score (points obtenus / points max).
 */
export async function getProjectsWithProgress(userId: string, schedule?: Schedule) {
  const sched = schedule ?? (await getSchedule(userId));
  const projects = await db.project.findMany({
    where: { trackId: { in: [...sched.keys()] } },
    orderBy: [{ track: { position: "asc" } }, { position: "asc" }],
    include: {
      track: true,
      tasks: { include: { results: { where: { userId } } }, orderBy: { number: "asc" } },
    },
  });
  return projects.map((p) => {
    const max = p.tasks.reduce((s, t) => s + t.points, 0);
    const got = p.tasks.reduce((s, t) => s + (t.results[0]?.score ?? 0), 0);
    const tasksDone = p.tasks.filter((t) => t.results[0]?.passed).length;
    const startAt = new Date(p.startAt.getTime() + sched.get(p.trackId)!.shiftMs);
    return { ...p, startAt, max, got, tasksDone, percent: max ? Math.round((got / max) * 100) : 0 };
  });
}
