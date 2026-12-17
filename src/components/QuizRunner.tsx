"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Md } from "@/lib/format";
import { saveProgressAction, submitQuizAction } from "@/app/(app)/quizzes/actions";

type Q = { id: string; text: string; options: { i: number; text: string }[]; multiple: boolean };

export function QuizRunner(props: {
  attemptId: string;
  deadline: number; // ms epoch
  questions: Q[];
  initialAnswers: Record<string, number[]>;
  initialAwayMs: number;
}) {
  const [answers, setAnswers] = useState(props.initialAnswers);
  const [now, setNow] = useState(() => Date.now());
  const [awayMs, setAwayMs] = useState(props.initialAwayMs);
  const [pending, start] = useTransition();
  const hiddenSince = useRef<number | null>(null);
  const away = useRef(props.initialAwayMs);
  const answersRef = useRef(answers);
  const submitted = useRef(false);
  answersRef.current = answers;

  const submit = useCallback(() => {
    if (submitted.current) return;
    submitted.current = true;
    const extra = hiddenSince.current ? Date.now() - hiddenSince.current : 0;
    start(() => submitQuizAction(props.attemptId, answersRef.current, away.current + extra));
  }, [props.attemptId]);

  // Chronomètre + envoi automatique à la fin du temps
  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= props.deadline) submit();
    }, 500);
    return () => clearInterval(t);
  }, [props.deadline, submit]);

  // Temps passé hors de la page
  useEffect(() => {
    const leave = () => {
      if (hiddenSince.current == null) hiddenSince.current = Date.now();
    };
    const back = () => {
      if (hiddenSince.current != null) {
        away.current += Date.now() - hiddenSince.current;
        hiddenSince.current = null;
        setAwayMs(away.current);
        saveProgressAction(props.attemptId, answersRef.current, away.current);
      }
    };
    const onVis = () => (document.hidden ? leave() : back());
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", leave);
    window.addEventListener("focus", back);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", leave);
      window.removeEventListener("focus", back);
    };
  }, [props.attemptId]);

  function toggle(q: Q, i: number) {
    const cur = answers[q.id] ?? [];
    const next = q.multiple ? (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]) : [i];
    const all = { ...answers, [q.id]: next };
    setAnswers(all);
    saveProgressAction(props.attemptId, all, away.current);
  }

  const left = Math.max(0, props.deadline - now);
  const mm = String(Math.floor(left / 60000)).padStart(2, "0");
  const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, "0");
  const answered = props.questions.filter((q) => (answers[q.id] ?? []).length).length;

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 flex items-center justify-between rounded-2xl border border-line bg-surface/90 px-4 py-3 backdrop-blur">
        <span className="text-sm text-soft">
          {answered}/{props.questions.length} répondues
          {awayMs > 0 && <span className="ml-3 text-amber-300">hors page : {Math.round(awayMs / 1000)} s</span>}
        </span>
        <span className={`font-mono text-lg tabular-nums ${left < 60000 ? "text-red-400" : ""}`}>
          {mm}:{ss}
        </span>
      </div>

      {props.questions.map((q, n) => (
        <div key={q.id} className="rounded-2xl border border-line bg-surface p-4">
          <div className="mb-3 flex gap-2 text-sm font-medium">
            <span className="text-muted">{n + 1}.</span>
            <Md text={q.text} />
          </div>
          {q.multiple && <p className="mb-2 text-xs text-muted">Plusieurs réponses possibles</p>}
          <div className="space-y-1.5">
            {q.options.map(({ i, text: o }) => {
              const checked = (answers[q.id] ?? []).includes(i);
              return (
                <label key={i} className={`flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-2 text-sm ${checked ? "border-white/40 bg-white/10" : "border-line hover:bg-surface-2"}`}>
                  <input type={q.multiple ? "checkbox" : "radio"} name={q.id} checked={checked} onChange={() => toggle(q, i)} className="mt-0.5" />
                  <Md text={o} />
                </label>
              );
            })}
          </div>
        </div>
      ))}

      <button
        onClick={submit}
        disabled={pending}
        className="w-full btn px-4 py-2.5 text-sm disabled:opacity-60"
      >
        {pending ? "Envoi…" : "Terminer et voir mon score"}
      </button>
    </div>
  );
}
