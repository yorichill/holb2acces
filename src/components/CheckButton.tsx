"use client";

import { useTransition } from "react";
import { checkTaskAction } from "@/app/(app)/projects/[slug]/actions";

export function CheckButton({ taskId, slug, manual }: { taskId: string; slug: string; manual: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button
      onClick={() => start(() => checkTaskAction(taskId, slug))}
      disabled={pending}
      className="btn px-3 py-1.5 text-xs disabled:opacity-60"
    >
      {pending ? "Correction en cours…" : manual ? "Marquer comme faite" : "Lancer la correction"}
    </button>
  );
}
