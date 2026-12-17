import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { Md, fmtDate, projectEnd } from "@/lib/format";
import { ProgressBar } from "@/components/ProjectCard";
import { CheckButton } from "@/components/CheckButton";
import { getSchedule, shift } from "@/lib/schedule";

async function linkRepo(formData: FormData) {
  "use server";
  const user = await getCurrentUser();
  if (!user) return;
  const projectId = String(formData.get("projectId"));
  const slug = String(formData.get("slug"));
  const repoUrl = String(formData.get("repoUrl") ?? "").trim();
  if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(repoUrl)) return;
  await db.projectRepo.upsert({
    where: { userId_projectId: { userId: user.id, projectId } },
    create: { userId: user.id, projectId, repoUrl },
    update: { repoUrl },
  });
  revalidatePath(`/projects/${slug}`);
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = (await getCurrentUser())!;
  const project = await db.project.findUnique({
    where: { slug },
    include: {
      track: true,
      tasks: { orderBy: { number: "asc" }, include: { results: { where: { userId: user.id } } } },
      repos: { where: { userId: user.id } },
    },
  });
  if (!project) notFound();

  const max = project.tasks.reduce((s, t) => s + t.points, 0);
  const got = project.tasks.reduce((s, t) => s + (t.results[0]?.score ?? 0), 0);
  const percent = max ? Math.round((got / max) * 100) : 0;
  const repo = project.repos[0];
  const myStart = shift(await getSchedule(user.id), project.trackId, project.startAt);

  return (
    <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_280px]">
      <article className="min-w-0 space-y-8">
        <header className="space-y-3">
          <p className="text-xs uppercase tracking-wide text-muted">
            {project.track.name}
            {project.module && ` · ${project.module}`}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">{project.title}</h1>
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge>{project.level}</Badge>
            <Badge>Poids : {project.weight}</Badge>
            {myStart ? (
              <Badge>
                {fmtDate(myStart)} → {fmtDate(projectEnd({ startAt: myStart, durationDays: project.durationDays }))}
              </Badge>
            ) : (
              <Badge>Hors de tes formations</Badge>
            )}
          </div>
        </header>

        {!project.curated && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-300">
            {project.locked
              ? "Ce projet n'est pas encore ouvert : ses tâches apparaîtront au prochain import."
              : project.sourceUrl
                ? "Tâches importées de la fiche du projet. Les consignes réécrites et la correction automatique n'existent pas encore : suis la fiche source et valide chaque tâche toi-même."
                : "Structure importée de l'intranet. Les consignes réécrites et la correction automatique n'existent pas encore pour ce projet : suis l'énoncé original et valide chaque tâche toi-même."}
          </div>
        )}

        <Block title="Description">
          <Md text={project.description} />
        </Block>
        {project.objectives && (
          <Block title="Objectifs d'apprentissage">
            <Md text={project.objectives} />
          </Block>
        )}

        <section>
          <h2 className="mb-3 text-lg font-semibold">Tâches</h2>
          <div className="space-y-3">
            {project.tasks.map((t) => {
              const r = t.results[0];
              return (
                <div key={t.id} id={`task-${t.number}`} className="rounded-2xl border border-line bg-surface">
                  <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
                    <h3 className="font-medium">
                      {t.number}. {t.title}
                    </h3>
                    <span className={`rounded-full px-2 py-0.5 text-xs ${r?.passed ? "bg-emerald-500/15 text-emerald-300" : "bg-surface-2 text-soft"}`}>
                      {r ? r.score : 0}/{t.points} pt{t.points > 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="space-y-3 px-4 py-3 text-sm text-soft">
                    <Md text={t.body} />
                    {t.files && t.files !== "[]" && (
                      <p className="text-xs text-muted">
                        Fichier : <code className="font-mono">{[project.repoDir, t.files].filter(Boolean).join("/")}</code>
                      </p>
                    )}
                    <CheckButton taskId={t.id} slug={project.slug} manual={t.checkType === "manual"} />
                    {r && <CheckReport output={r.output} checkedAt={r.checkedAt} />}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </article>

      <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-xs uppercase tracking-wide text-muted">Score</p>
          <p className="mb-2 text-3xl font-semibold tabular-nums">{percent}%</p>
          <ProgressBar percent={percent} />
          <ol className="mt-4 space-y-1 text-sm">
            {project.tasks.map((t) => (
              <li key={t.id}>
                <a href={`#task-${t.number}`} className="flex justify-between text-soft hover:text-white">
                  <span className="truncate">
                    {t.number}. {t.title}
                  </span>
                  <span className="tabular-nums">
                    {t.results[0]?.score ?? 0}/{t.points}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>

        <form action={linkRepo} className="space-y-2 rounded-2xl border border-line bg-surface p-4">
          <p className="text-xs uppercase tracking-wide text-muted">Dépôt GitHub</p>
          <input type="hidden" name="projectId" value={project.id} />
          <input type="hidden" name="slug" value={project.slug} />
          <input
            name="repoUrl"
            defaultValue={repo?.repoUrl ?? ""}
            placeholder="https://github.com/toi/mon-depot"
            className="w-full rounded-lg border border-line px-3 py-2 text-sm"
          />
          <button className="w-full btn px-3 py-2 text-sm">
            {repo ? "Mettre à jour" : "Lier le dépôt"}
          </button>
        </form>

        {project.externalId && (
          <a
            href={`https://intranet.hbtn.io/projects/${project.externalId}`}
            target="_blank"
            rel="noreferrer"
            className="block text-center text-xs text-muted underline hover:text-white"
          >
            Énoncé original
          </a>
        )}
        {project.sourceUrl && (
          <a href={project.sourceUrl} target="_blank" rel="noreferrer" className="block text-center text-xs text-muted underline hover:text-white">
            Fiche source
          </a>
        )}
      </aside>
    </div>
  );
}

const timeFmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });

function CheckReport({ output, checkedAt }: { output: string; checkedAt: Date }) {
  let data: { lines: { ok: boolean; text: string }[]; error: string | null } = { lines: [], error: null };
  try {
    data = JSON.parse(output);
  } catch {}
  return (
    <div className="rounded-lg bg-surface-2 p-3 text-xs">
      {data.error && <p className="mb-1 text-red-400">{data.error}</p>}
      <ul className="space-y-0.5">
        {data.lines.map((l, i) => (
          <li key={i} className={l.ok ? "text-emerald-300" : "text-red-400"}>
            {l.ok ? "✓" : "✗"} {l.text}
          </li>
        ))}
      </ul>
      <p className="mt-1 text-muted">Corrigé le {timeFmt.format(checkedAt)}</p>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-surface-2 px-2.5 py-1 text-soft">{children}</span>;
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold">{title}</h2>
      <div className="text-sm leading-relaxed text-soft">{children}</div>
    </section>
  );
}
