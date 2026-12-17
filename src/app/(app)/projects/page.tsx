import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { getProjectsWithProgress } from "@/lib/progress";
import { projectEnd } from "@/lib/format";
import { ProjectCard } from "@/components/ProjectCard";

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ track?: string }> }) {
  const user = (await getCurrentUser())!;
  const projects = await getProjectsWithProgress(user.id);
  const tracks = [...new Map(projects.map((p) => [p.track.slug, p.track])).values()];
  const { track: wanted } = await searchParams;

  // Cursus affiché : celui demandé, sinon celui qui a un projet en cours aujourd'hui, sinon le premier
  const now = new Date();
  const current = projects.find((p) => p.startAt <= now && projectEnd(p) > now)?.track.slug;
  const selected = tracks.find((t) => t.slug === wanted)?.slug ?? current ?? tracks[0]?.slug;
  const list = projects.filter((p) => p.track.slug === selected).sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
  const curated = list.filter((p) => p.curated).length;
  // Regroupement par module, dans l'ordre où chaque module commence
  const modules = [...list.reduce((m, p) => m.set(p.module, [...(m.get(p.module) ?? []), p]), new Map<string, typeof list>())];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Projets</h1>
        <p className="text-sm text-muted">Tes cursus, projets et échéances.</p>
      </header>

      <nav className="flex flex-wrap gap-2">
        {tracks.map((t) => (
          <Link
            key={t.slug}
            href={`/projects?track=${t.slug}`}
            className={`rounded-full px-3.5 py-1.5 text-sm ${t.slug === selected ? "bg-white text-black" : "border border-line bg-surface text-soft hover:border-white/15"}`}
          >
            {t.name}
          </Link>
        ))}
      </nav>

      <p className="text-xs text-muted">
        {list.length} projets · {curated} avec consignes réécrites et correction automatique · {list.filter((p) => p.locked).length} pas encore ouverts
      </p>

      {modules.map(([module, items]) => (
        <section key={module || "_"} className="space-y-3">
          {module && (
            <div className="flex items-baseline justify-between pt-2">
              <h2 className="text-[15px] font-semibold">{module}</h2>
              <span className="text-xs text-muted">
                {items.length} projet{items.length > 1 ? "s" : ""} · {items.filter((p) => p.percent === 100).length} terminé{items.filter((p) => p.percent === 100).length > 1 ? "s" : ""}
              </span>
            </div>
          )}
          <div className="grid gap-3 md:grid-cols-2">
            {items.map((p) => (
              <ProjectCard key={p.id} p={p} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
