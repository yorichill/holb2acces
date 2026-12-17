import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { evaluationStatus } from "@/lib/quiz";
import { userOpensAt } from "@/lib/schedule";
import { startQuizAction } from "../actions";

export default async function QuizIntro({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = (await getCurrentUser())!;
  const quiz = await db.quiz.findUnique({
    where: { slug },
    include: { attempts: { where: { userId: user.id }, orderBy: { startedAt: "desc" } } },
  });
  if (!quiz) notFound();

  const evaluation = quiz.kind === "evaluation";
  const last = quiz.attempts[0];
  const opensAt = evaluation ? await userOpensAt(user.id, quiz) : null;
  if (opensAt === undefined) notFound(); // cursus non suivi
  const st = evaluationStatus(opensAt, Boolean(last?.submittedAt));
  const inProgress = last && !last.submittedAt;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/quizzes" className="text-sm text-muted hover:text-white">← QCM</Link>
      <h1 className="text-3xl font-semibold tracking-tight">{quiz.title}</h1>

      <div className="space-y-3 rounded-2xl border border-line bg-surface p-5 text-sm text-soft">
        <p>
          <b>{quiz.questionCount} questions</b> · <b>{quiz.durationMin} minutes</b>
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Une question peut avoir plusieurs bonnes réponses (cases à cocher) : il faut cocher exactement les bonnes.</li>
          <li>À la fin du temps, tes réponses enregistrées sont envoyées automatiquement.</li>
          <li>Le temps passé hors de la page (autre onglet, autre fenêtre) est retiré du score au prorata de la durée.</li>
          {evaluation ? (
            <li>Évaluation : <b>une seule tentative</b>. Prévue le jour indiqué ; possible ensuite, mais marquée « commencée en retard ».</li>
          ) : (
            <li>Entraînement : tentatives illimitées, corrections détaillées à la fin.</li>
          )}
        </ul>
      </div>

      {evaluation && st === "upcoming" ? (
        <p className="rounded-lg bg-surface-2 p-3 text-sm text-soft">Cette évaluation n&apos;est pas encore ouverte.</p>
      ) : evaluation && st === "done" ? (
        <Link href={`/quizzes/attempt/${last!.id}`} className="inline-block btn px-4 py-2 text-sm">
          Voir mon résultat
        </Link>
      ) : (
        <form action={startQuizAction}>
          <input type="hidden" name="slug" value={quiz.slug} />
          <button className="btn px-4 py-2 text-sm">
            {inProgress ? "Reprendre" : evaluation && st === "late" ? "Commencer (en retard)" : "Commencer"}
          </button>
        </form>
      )}

      {!evaluation && quiz.attempts.some((a) => a.submittedAt) && (
        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">Mes essais</h2>
          <ul className="space-y-1 text-sm">
            {quiz.attempts
              .filter((a) => a.submittedAt)
              .map((a) => (
                <li key={a.id}>
                  <Link href={`/quizzes/attempt/${a.id}`} className="text-soft hover:text-white">
                    {a.submittedAt!.toLocaleString("fr-FR")} : {a.score!.toFixed(1)} %
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}
