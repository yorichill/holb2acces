/**
 * QCM : banque de questions (prisma/data/questions.ts), un entraînement par projet,
 * et une évaluation chaque jeudi sur les projets démarrés dans les 7 jours précédents
 * (même rythme que les « evaluation quizzes » de l'intranet).
 *
 *   npm run seed:quiz   (après npm run import)
 */
import { PrismaClient } from "@prisma/client";
import { bank } from "./data/questions";

const db = new PrismaClient();
const DAY = 86400000;

async function main() {
  // 1. Questions
  let nq = 0;
  for (const [projectSlug, qs] of Object.entries(bank)) {
    for (const [i, [text, options, answers, explanation]] of qs.entries()) {
      const data = { projectSlug, text, options: JSON.stringify(options), answers: JSON.stringify(answers), explanation };
      await db.question.upsert({ where: { key: `${projectSlug}/${i}` }, create: { key: `${projectSlug}/${i}`, ...data }, update: data });
      nq++;
    }
  }

  // 2. Entraînements : un par projet ayant des questions
  const projects = await db.project.findMany({ where: { slug: { in: Object.keys(bank) } } });
  for (const p of projects) {
    const data = {
      title: `Entraînement : ${p.title}`,
      kind: "practice",
      projectSlugs: JSON.stringify([p.slug]),
      questionCount: bank[p.slug].length,
      durationMin: 10,
      opensAt: null,
    };
    await db.quiz.upsert({ where: { slug: `practice-${p.slug}` }, create: { slug: `practice-${p.slug}`, ...data }, update: data });
  }

  // 3. Évaluations hebdomadaires (jeudi) pour chaque cursus ayant des projets avec questions
  const tracks = await db.track.findMany({ where: { offered: true }, include: { projects: true } });
  let ne = 0;
  const keep: string[] = [];
  for (const t of tracks) {
    const withQ = t.projects.filter((p) => bank[p.slug]);
    if (!withQ.length) continue;
    const first = Math.min(...withQ.map((p) => p.startAt.getTime()));
    const last = Math.max(...withQ.map((p) => p.startAt.getTime()));
    // premier jeudi après le premier projet
    const d = new Date(first);
    d.setUTCDate(d.getUTCDate() + ((4 - d.getUTCDay() + 7) % 7 || 7));
    for (let thu = d.getTime(); thu <= last + 7 * DAY; thu += 7 * DAY) {
      const covered = withQ.filter((p) => p.startAt.getTime() >= thu - 7 * DAY && p.startAt.getTime() < thu);
      if (!covered.length) continue;
      const date = new Date(thu).toISOString().slice(0, 10);
      const slug = `eval-${t.slug}-${date}`;
      const pool = covered.reduce((s, p) => s + bank[p.slug].length, 0);
      const data = {
        title: `Évaluation : ${covered.map((p) => p.title).join(" + ")}`,
        kind: "evaluation",
        projectSlugs: JSON.stringify(covered.map((p) => p.slug)),
        questionCount: Math.min(12, pool),
        durationMin: 15,
        opensAt: new Date(thu),
        trackSlug: t.slug,
      };
      await db.quiz.upsert({ where: { slug }, create: { slug, ...data }, update: data });
      ne++;
      keep.push(slug);
    }
  }
  // évaluations d'anciens cursus ou d'un ancien calendrier
  const stale = await db.quiz.deleteMany({ where: { kind: "evaluation", slug: { notIn: keep } } });
  if (stale.count) console.log(`${stale.count} anciennes évaluations supprimées.`);
  console.log(`QCM : ${nq} questions, ${projects.length} entraînements, ${ne} évaluations.`);
}

main().finally(() => db.$disconnect());
