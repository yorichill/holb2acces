import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { evaluationStatus, type QuizStatus } from "@/lib/quiz";
import { getUserQuizzes } from "@/lib/schedule";

const dateFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const statusUi: Record<QuizStatus, { label: string; cls: string }> = {
  upcoming: { label: "À venir", cls: "bg-surface-2 text-soft" },
  open: { label: "Ouverte aujourd'hui", cls: "bg-white text-black" },
  late: { label: "À rattraper", cls: "bg-amber-500/15 text-amber-300" },
  done: { label: "Terminée", cls: "bg-emerald-500/15 text-emerald-300" },
};

export default async function QuizzesPage() {
  const user = (await getCurrentUser())!;
  const quizzes = await getUserQuizzes(user.id);
  const evaluations = quizzes.filter((q) => q.kind === "evaluation").reverse();
  const practice = quizzes.filter((q) => q.kind === "practice");

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">QCM</h1>
        <p className="text-sm text-muted">Évaluations hebdomadaires chronométrées et entraînements libres.</p>
      </header>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">Évaluations</h2>
        <div className="space-y-2">
          {evaluations.map((q) => {
            const attempt = q.attempts[0];
            const st = evaluationStatus(q.opensAt, Boolean(attempt?.submittedAt));
            return (
              <Link
                key={q.id}
                href={st === "done" ? `/quizzes/attempt/${attempt!.id}` : `/quizzes/${q.slug}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-4 py-3 hover:border-white/15"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{q.title}</p>
                  <p className="text-xs text-muted">
                    {q.opensAt && dateFmt.format(q.opensAt)} · {q.questionCount} questions · {q.durationMin} min
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {attempt?.score != null && <span className="text-sm font-semibold tabular-nums">{attempt.score.toFixed(1)} %</span>}
                  <span className={`rounded-full px-2.5 py-1 text-xs ${statusUi[st].cls}`}>{statusUi[st].label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">Entraînement</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {practice.map((q) => {
            const scores = q.attempts.filter((a) => a.score != null).map((a) => a.score!);
            return (
              <Link key={q.id} href={`/quizzes/${q.slug}`} className="rounded-2xl border border-line bg-surface p-4 hover:border-white/15">
                <p className="font-medium">{q.title.replace("Entraînement : ", "")}</p>
                <p className="text-xs text-muted">
                  {q.questionCount} questions · {scores.length ? `meilleur score ${Math.max(...scores).toFixed(0)} % (${scores.length} essai${scores.length > 1 ? "s" : ""})` : "jamais tenté"}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
