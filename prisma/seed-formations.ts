/**
 * Les deux formations proposées, Kickstart et Machine Learning (temps plein), d'après prisma/data/formations.json.
 *
 *   npm run seed:formations   (premier script de npm run db:setup)
 *
 * Le fichier ne contient aucune date réelle : chaque projet a un jour de départ relatif au début
 * de sa formation ("day") et une durée. Les dates écrites ici partent d'une date de référence
 * arbitraire ; chaque personne choisit ensuite son propre jour de départ (page /welcome).
 *
 * Les projets à consignes et tests réécrits reçoivent leurs tâches de npm run seed (projets de base)
 * et npm run seed:ml : ils n'ont pas de tâches ici.
 */
import { PrismaClient } from "@prisma/client";
import formations from "./data/formations.json";

const db = new PrismaClient();
const DAY = 86400000;
const REFERENCE = Date.UTC(2027, 0, 4); // un lundi, sans lien avec une promo

type P = {
  slug: string;
  title: string;
  module?: string;
  day: number;
  durationDays: number;
  externalId?: number;
  sourceUrl?: string;
  description?: string;
  locked?: boolean;
  tasks?: string[]; // "N. Titre|points"
};

async function main() {
  let tasks = 0;
  for (const [position, t] of formations.tracks.entries()) {
    const data = { name: t.name, summary: t.summary, position, offered: true };
    const track = await db.track.upsert({ where: { slug: t.slug }, create: { slug: t.slug, ...data }, update: data });

    for (const [i, p] of (t.projects as P[]).entries()) {
      const fields = {
        title: p.title,
        module: p.module ?? "",
        position: i,
        startAt: new Date(REFERENCE + p.day * DAY),
        durationDays: p.durationDays,
        externalId: p.externalId ?? null,
        sourceUrl: p.sourceUrl ?? null,
        locked: p.locked ?? false,
        trackId: track.id,
      };
      const project = await db.project.upsert({
        where: { slug: p.slug },
        create: { slug: p.slug, description: p.description ?? "", ...fields },
        // la description d'un projet réécrit (seed, seed:ml) n'est pas écrasée
        update: p.description === undefined ? fields : { ...fields, description: p.description },
      });
      for (const raw of p.tasks ?? []) {
        // "numéro. titre|points" ou "numéro. titre|points|fichier attendu"
        const [, num, title, pts, file] = raw.match(/^(\d+)\.\s*(.+?)\|(\d+)(?:\|(.*))?$/) ?? [];
        if (!num) throw new Error(`Tâche illisible dans ${p.slug} : ${raw}`);
        const task = {
          title,
          points: Number(pts),
          body: p.sourceUrl ? "Consigne détaillée : voir la fiche du projet (lien « Fiche source »)." : "Consigne détaillée : voir l'énoncé original.",
          mandatory: true,
          files: file ?? "",
          checkType: "manual",
          checkSpec: "[]",
        };
        await db.task.upsert({
          where: { projectId_number: { projectId: project.id, number: Number(num) } },
          create: { projectId: project.id, number: Number(num), ...task },
          update: task,
        });
        tasks++;
      }
    }
  }
  console.log(`Formations : ${formations.tracks.map((t) => `${t.name} (${t.projects.length} projets)`).join(", ")} ; ${tasks} tâches.`);
}

main().finally(() => db.$disconnect());
