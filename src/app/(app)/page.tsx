import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { getProjectsWithProgress } from "@/lib/progress";
import { fmtDate, projectEnd } from "@/lib/format";
import { evaluationStatus } from "@/lib/quiz";
import { ProgressBar } from "@/components/ProjectCard";
import { getSchedule, getUserQuizzes } from "@/lib/schedule";

const DAY = 86400000;
const SEG = ["#60a5fa", "#93c5fd", "#a78bfa", "#f0abfc", "#f9a8d4", "#fdba74"];
const longDate = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const shortDay = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export default async function Dashboard() {
  const user = (await getCurrentUser())!;
  const schedule = await getSchedule(user.id);
  const projects = await getProjectsWithProgress(user.id, schedule);
  const now = new Date();

  const byStart = [...projects].sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
  const current = byStart.filter((p) => p.startAt <= now && projectEnd(p) > now);
  const upcoming = byStart.filter((p) => p.startAt > now).slice(0, 5);
  const activeTracks = new Set(byStart.filter((p) => projectEnd(p) > now).map((p) => p.trackId));
  const late = byStart.filter((p) => activeTracks.has(p.trackId) && projectEnd(p) <= now && p.percent < 100 && !p.locked).reverse();

  const max = projects.reduce((s, p) => s + p.max, 0);
  const got = projects.reduce((s, p) => s + p.got, 0);
  const overall = max ? Math.round((got / max) * 100) : 0;
  const tasksTotal = projects.reduce((s, p) => s + p.tasks.length, 0);
  const tasksDone = projects.reduce((s, p) => s + p.tasksDone, 0);

  // Avancement des projets en cours (la carte irisée)
  const curDone = current.reduce((s, p) => s + p.tasksDone, 0);
  const curTotal = current.reduce((s, p) => s + p.tasks.length, 0);

  // Semaine du cursus principal (celui du premier projet en cours)
  const mainTrack = current[0]?.trackId ?? upcoming[0]?.trackId;
  const trackStart = Math.min(...byStart.filter((p) => p.trackId === mainTrack).map((p) => p.startAt.getTime()));
  const week = Number.isFinite(trackStart) ? Math.floor((now.getTime() - trackStart) / (7 * DAY)) + 1 : null;

  // QCM
  const evals = (await getUserQuizzes(user.id, schedule)).filter((q) => q.kind === "evaluation");
  const evalRows = evals.map((q) => ({ q, st: evaluationStatus(q.opensAt, q.attempts.some((a) => a.submittedAt)), score: q.attempts.find((a) => a.score != null)?.score }));
  const scores = evalRows.filter((r) => r.score != null).map((r) => r.score!);
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
  const nextEval = evalRows.find((r) => r.st === "open") ?? evalRows.find((r) => r.st === "upcoming");

  // Prochaine étape : QCM ouvert aujourd'hui, sinon le projet en cours le moins avancé
  const focus = [...current].sort((a, b) => a.percent - b.percent)[0];
  const next =
    nextEval?.st === "open"
      ? { kicker: "Aujourd'hui · QCM", title: nextEval.q.title.replace("Évaluation : ", ""), sub: `${nextEval.q.questionCount} questions · ${nextEval.q.durationMin} min`, href: `/quizzes/${nextEval.q.slug}`, cta: "Commencer" }
      : focus
        ? { kicker: `Jusqu'au ${fmtDate(projectEnd(focus))}`, title: focus.title, sub: `${focus.tasksDone}/${focus.tasks.length} tâches · ${focus.percent}%`, href: `/projects/${focus.slug}`, cta: "Continuer" }
        : upcoming[0]
          ? { kicker: `Le ${fmtDate(upcoming[0].startAt)}`, title: upcoming[0].title, sub: upcoming[0].track.name, href: `/projects/${upcoming[0].slug}`, cta: "Voir le projet" }
          : null;

  // Avant le premier jour : compte à rebours
  const startsIn = current.length === 0 && upcoming[0] ? Math.ceil((upcoming[0].startAt.getTime() - now.getTime()) / DAY) : null;

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <header className="flex items-end justify-between pb-2">
        <div>
          <p className="text-xs capitalize text-muted">
            {longDate.format(now)}
            {week && week > 0 ? ` · Semaine ${week}` : ""}
          </p>
          <h1 className="mt-1 text-4xl font-semibold tracking-tight">Bonjour {user.name?.split(" ")[0] ?? user.login}</h1>
        </div>
        <Link href="/calendar" className="flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-4 pr-1.5 text-xs font-medium hover:bg-surface-2">
          Calendrier <span className="grid h-6 w-6 place-items-center rounded-full bg-surface-2">↗</span>
        </Link>
      </header>

      {/* Ligne 1 : carte irisée + deux indicateurs */}
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="iris relative min-h-[240px] rounded-3xl p-6 lg:col-span-2">
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              {startsIn != null && startsIn > 0 ? (
                <>
                  <p className="text-xs text-white/70">Ta formation commence</p>
                  <p className="mt-1 text-[88px] font-semibold leading-none tracking-tighter">
                    J<span className="text-white/35">-</span>
                    {startsIn}
                  </p>
                  <p className="mt-2 text-xs capitalize text-white/60">{longDate.format(upcoming[0].startAt)}</p>
                </>
              ) : (
                <>
                  <p className="text-xs text-white/70">Projets en cours</p>
                  <p className="mt-1 text-[88px] font-semibold leading-none tracking-tighter">
                    {curDone}
                    <span className="text-white/35">/{curTotal}</span>
                  </p>
                  <p className="mt-2 text-xs text-white/60">tâches validées</p>
                </>
              )}
            </div>
            <div className="mt-6 flex gap-1.5">
              {current.map((p, i) => (
                <span key={p.id} title={p.title} className="h-1 w-8 rounded-full" style={{ background: SEG[i % SEG.length], opacity: 0.35 + 0.65 * (p.percent / 100) }} />
              ))}
            </div>
          </div>

          {next && (
            <div className="absolute bottom-5 right-5 z-10 w-64 rounded-2xl border border-white/10 bg-black/70 p-4 backdrop-blur-md">
              <p className="bg-gradient-to-r from-sky-300 via-violet-300 to-orange-300 bg-clip-text text-[11px] font-medium text-transparent">Prochaine étape · {next.kicker}</p>
              <p className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug">{next.title}</p>
              <p className="mt-0.5 text-xs text-white/60">{next.sub}</p>
              <Link href={next.href} className="btn mt-3 w-full justify-between py-1.5 pl-4 pr-2 text-xs">
                {next.cta} <span className="btn-dot !mr-0">→</span>
              </Link>
            </div>
          )}
        </section>

        <div className="grid gap-4">
          <section className="rounded-3xl border border-line bg-surface p-5">
            <p className="text-xs text-muted">Progression globale</p>
            <div className="mt-2 flex items-end justify-between">
              <p className="text-4xl font-semibold tracking-tight tabular-nums">
                {overall}
                <span className="text-lg text-muted">%</span>
              </p>
              <div className="flex h-12 items-end gap-1">
                {current.concat(upcoming).slice(0, 7).map((p) => (
                  <span key={p.id} title={p.title} className="w-3 rounded-sm bg-white/10" style={{ height: `${20 + p.percent * 0.8}%`, background: p.percent ? "white" : undefined }} />
                ))}
              </div>
            </div>
            <p className="mt-1 text-xs text-muted">
              {tasksDone}/{tasksTotal} tâches · {projects.filter((p) => p.percent === 100).length} projets terminés
            </p>
          </section>
          <section className="rounded-3xl border border-line bg-surface p-5">
            <p className="text-xs text-muted">QCM · moyenne</p>
            <p className="mt-2 text-4xl font-semibold tracking-tight tabular-nums">
              {avg == null ? "—" : avg.toFixed(0)}
              {avg != null && <span className="text-lg text-muted">%</span>}
            </p>
            <p className="mt-1 text-xs text-muted">
              {scores.length} évaluation{scores.length > 1 ? "s" : ""} passée{scores.length > 1 ? "s" : ""}
              {evalRows.some((r) => r.st === "late") && <span className="text-orange-300"> · {evalRows.filter((r) => r.st === "late").length} à rattraper</span>}
            </p>
          </section>
        </div>
      </div>

      {/* Suggestion */}
      {late.length > 0 && (
        <section className="rounded-3xl border border-line bg-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">Suggestion</h2>
            <span className="text-xs text-muted">à toi de voir</span>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-black/40 px-4 py-3">
            <p className="text-[13px]">
              {late.length} projet{late.length > 1 ? "s" : ""} en retard dans ton cursus. Reprendre « {late[0].title} » ({late[0].percent}%) ?
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <Link href={`/projects/${late[0].slug}`} className="btn py-1.5 pl-4 pr-2 text-xs">
                Reprendre <span className="btn-dot !mr-0">✓</span>
              </Link>
              <Link href="/projects" className="rounded-full px-3 py-1.5 text-xs font-medium text-soft hover:text-white">
                Tout voir
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Ligne 3 : projets en cours (liste) + à venir et QCM */}
      <div className="grid gap-4 lg:grid-cols-5">
        <section className="min-w-0 rounded-3xl border border-line bg-surface p-5 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">Projets en cours</h2>
            <span className="text-xs text-muted">{current.filter((p) => p.percent === 100).length} sur {current.length}</span>
          </div>
          {current.length === 0 ? (
            <p className="text-sm text-muted">Aucun projet en cours aujourd&apos;hui.</p>
          ) : (
            <ul>
              {current.map((p) => (
                <li key={p.id}>
                  <Link href={`/projects/${p.slug}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-surface-2">
                    <Check done={p.percent === 100} />
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-[13px] ${p.percent === 100 ? "text-muted" : "font-medium"}`}>{p.title}</p>
                      <div className="mt-1.5 w-40">
                        <ProgressBar percent={p.percent} />
                      </div>
                    </div>
                    <span className="hidden max-w-[11rem] truncate text-xs text-muted xl:block">{p.track.name}</span>
                    <span className="w-14 text-right text-[13px] font-semibold tabular-nums">{fmtDate(projectEnd(p))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="min-w-0 space-y-4 lg:col-span-2">
          <section className="rounded-3xl border border-line bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">À venir</h2>
              <Link href="/calendar" className="text-xs text-muted hover:text-white">Voir le calendrier</Link>
            </div>
            <ul className="space-y-2.5">
              {upcoming.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 text-[13px]">
                  <Link href={`/projects/${p.slug}`} className="truncate hover:text-white">
                    <span className="text-muted">{fmtDate(p.startAt)} · </span>
                    {p.title}
                  </Link>
                  {p.locked && <span className="shrink-0 text-[10px] text-muted">pas ouvert</span>}
                </li>
              ))}
              {upcoming.length === 0 && <li className="text-sm text-muted">Rien de prévu pour l&apos;instant.</li>}
            </ul>
          </section>

          <section className="rounded-3xl border border-line bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">QCM</h2>
              <Link href="/quizzes" className="text-xs text-muted hover:text-white">Tout voir</Link>
            </div>
            <ul className="space-y-2.5">
              {evalRows.slice(-4).reverse().map(({ q, st, score }) => (
                <li key={q.id} className="flex items-center justify-between gap-3 text-[13px]">
                  <Link href={`/quizzes/${q.slug}`} className="truncate hover:text-white">
                    <span className="text-muted">{q.opensAt && shortDay.format(q.opensAt)} · </span>
                    {q.title.replace("Évaluation : ", "")}
                  </Link>
                  <span className={`shrink-0 text-xs tabular-nums ${st === "late" ? "text-orange-300" : st === "open" ? "text-white" : "text-muted"}`}>
                    {score != null ? `${score.toFixed(0)} %` : st === "late" ? "à rattraper" : st === "open" ? "aujourd'hui" : "à venir"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

function Check({ done }: { done: boolean }) {
  return done ? (
    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-[10px] text-black">✓</span>
  ) : (
    <span className="h-5 w-5 shrink-0 rounded-full border border-white/25" />
  );
}
