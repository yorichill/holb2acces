"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { parseDay } from "@/lib/schedule";

export type EnrollState = { error?: string };

/** Enregistre les cursus choisis et leur date de début. Décocher un cursus retire l'inscription (les résultats sont conservés). */
export async function saveEnrollments(_prev: EnrollState, formData: FormData): Promise<EnrollState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const offered = await db.track.findMany({ where: { offered: true } });
  const chosen: { trackId: string; startAt: Date }[] = [];
  for (const t of offered) {
    if (formData.get(`track:${t.slug}`) !== "on") continue;
    const startAt = parseDay(String(formData.get(`start:${t.slug}`) ?? ""));
    if (!startAt) return { error: `Choisis une date de début pour « ${t.name} ».` };
    chosen.push({ trackId: t.id, startAt });
  }
  if (!chosen.length) return { error: "Choisis au moins une formation." };

  await db.$transaction([
    db.enrollment.deleteMany({ where: { userId: user.id, trackId: { in: offered.map((t) => t.id) }, NOT: { trackId: { in: chosen.map((c) => c.trackId) } } } }),
    ...chosen.map((c) =>
      db.enrollment.upsert({
        where: { userId_trackId: { userId: user.id, trackId: c.trackId } },
        create: { userId: user.id, ...c },
        update: { startAt: c.startAt },
      }),
    ),
  ]);
  revalidatePath("/", "layout");
  redirect("/");
}
