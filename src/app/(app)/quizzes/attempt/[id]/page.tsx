import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { deadline, optionOrder } from "@/lib/quiz";
import { Md } from "@/lib/format";
import { QuizRunner } from "@/components/QuizRunner";

export default async function AttemptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = (await getCurrentUser())!;
  const attempt = await db.quizAttempt.findUnique({ where: { id }, include: { quiz: true } });
  if (!attempt || attempt.userId !== user.id) notFound();

  const ids = JSON.parse(attempt.questionIds) as string[];
  const rows = await db.question.findMany({ where: { id: { in: ids } } });
  const questions = ids.map((qid) => rows.find((r) => r.id === qid)!).filter(Boolean);
  const answers = JSON.parse(attempt.answers) as Record<string, number[]>;

  if (!attempt.submittedAt) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-xl font-semibold">{attempt.quiz.title}</h1>
        <QuizRunner
          attemptId={attempt.id}
          deadline={deadline(attempt, attempt.quiz.durationMin).getTime()}
          questions={questions.map((q) => {
            const opts = JSON.parse(q.options) as string[];
            return {
              id: q.id,
              text: q.text,
              // options mélangées ; chaque option garde son indice d'origine
              options: optionOrder(attempt.id + q.id, opts.length).map((i) => ({ i, text: opts[i] })),
              multiple: (JSON.parse(q.answers) as number[]).length > 1,
            };
          })}
          initialAnswers={answers}
          initialAwayMs={attempt.awayMs}
        />
      </div>
    );
  }

  const duration = Math.round((attempt.submittedAt.getTime() - attempt.startedAt.getTime()) / 1000);
  const penalty = (attempt.rawScore ?? 0) - (attempt.score ?? 0);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/quizzes" className="text-sm text-muted hover:text-white">← QCM</Link>
      <h1 className="text-3xl font-semibold tracking-tight">{attempt.quiz.title}</h1>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Score" value={`${attempt.score!.toFixed(1)} %`} />
        <Stat label="Bonnes réponses" value={`${attempt.rawScore!.toFixed(1)} %`} />
        <Stat label="Durée" value={`${Math.floor(duration / 60)} min ${duration % 60} s`} />
      </div>
      {(attempt.awayMs > 0 || attempt.lateStart) && (
        <p className="rounded-lg bg-amber-500/10 p-3 text-sm text-amber-300">
          {attempt.awayMs > 0 && `${Math.round(attempt.awayMs / 1000)} s hors de la page : −${penalty.toFixed(1)} % sur le score. `}
          {attempt.lateStart && "Commencée après le jour prévu."}
        </p>
      )}

      <div className="space-y-3">
        {questions.map((q, n) => {
          const opts = JSON.parse(q.options) as string[];
          const good = JSON.parse(q.answers) as number[];
          const given = answers[q.id] ?? [];
          const right = good.slice().sort().join() === given.slice().sort().join();
          return (
            <div key={q.id} className={`rounded-2xl border bg-surface p-4 ${right ? "border-emerald-500/30" : "border-red-500/30"}`}>
              <div className="mb-2 flex gap-2 text-sm font-medium">
                <span>{right ? "✓" : "✗"}</span>
                <span className="text-muted">{n + 1}.</span>
                <Md text={q.text} />
              </div>
              <ul className="space-y-1 text-sm">
                {optionOrder(attempt.id + q.id, opts.length).map((i) => [opts[i], i] as const).map(([o, i]) => (
                  <li
                    key={i}
                    className={`flex gap-2 rounded px-2 py-1 ${good.includes(i) ? "bg-emerald-500/10 text-emerald-300" : given.includes(i) ? "bg-red-500/10 text-red-300" : "text-soft"}`}
                  >
                    <span className="w-4">{given.includes(i) ? "●" : "○"}</span>
                    <Md text={o} />
                  </li>
                ))}
              </ul>
              {q.explanation && (
                <div className="mt-2 text-xs text-muted">
                  <Md text={q.explanation} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
