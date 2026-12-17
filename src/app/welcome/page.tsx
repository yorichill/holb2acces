import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { dayInput, trackLengths } from "@/lib/schedule";
import { WelcomeForm } from "@/components/WelcomeForm";

export default async function WelcomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [tracks, lengths, enrollments] = await Promise.all([
    db.track.findMany({
      where: { offered: true },
      orderBy: { position: "asc" },
      include: { projects: { select: { curated: true } } },
    }),
    trackLengths(),
    db.enrollment.findMany({ where: { userId: user.id } }),
  ]);
  const editing = enrollments.length > 0;
  const firstName = user.name?.split(" ")[0] ?? user.login;

  return (
    <main className="relative min-h-screen overflow-hidden bg-black px-6 py-12">
      <div className="iris pointer-events-none absolute inset-x-0 top-0 h-80 opacity-50 [mask-image:linear-gradient(black,transparent)]" aria-hidden />
      <div className="relative mx-auto max-w-3xl">
        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold tracking-tight">
            holb2acces<sup className="ml-0.5 text-[9px] font-medium text-muted">ML</sup>
          </span>
          {editing && (
            <Link href="/" className="text-xs text-soft hover:text-white">
              ← Retour au tableau de bord
            </Link>
          )}
        </div>

        <p className="mt-16 text-xs text-white/70">{editing ? "Mes formations" : "Première connexion"}</p>
        <h1 className="mt-1 text-5xl font-semibold tracking-tight">
          {editing ? "Ton planning" : `Bienvenue, ${firstName}`}
        </h1>
        <p className="mt-3 max-w-xl text-sm text-soft">
          Choisis ta ou tes formations et le jour où tu commences. Projets, échéances et QCM suivent ensuite le même rythme que le
          cursus d&apos;origine, à partir de ta date.
        </p>

        <WelcomeForm
          editing={editing}
          tracks={tracks.map((t) => {
            const e = enrollments.find((x) => x.trackId === t.id);
            return {
              slug: t.slug,
              name: t.name,
              summary: t.summary,
              projects: t.projects.length,
              curated: t.projects.filter((p) => p.curated).length,
              lengthDays: lengths.get(t.id) ?? 7,
              enrolledStart: e ? dayInput(e.startAt) : null,
            };
          })}
        />
      </div>
    </main>
  );
}
