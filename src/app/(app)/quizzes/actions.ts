"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/session";
import { saveProgress, startAttempt, submitAttempt } from "@/lib/quiz";

export async function startQuizAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const attempt = await startAttempt(user.id, String(formData.get("slug")));
  redirect(`/quizzes/attempt/${attempt.id}`);
}

export async function saveProgressAction(attemptId: string, answers: Record<string, number[]>, awayMs: number) {
  const user = await getCurrentUser();
  if (!user) return;
  await saveProgress(user.id, attemptId, answers, awayMs);
}

export async function submitQuizAction(attemptId: string, answers: Record<string, number[]>, awayMs: number) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  await submitAttempt(user.id, attemptId, answers, awayMs);
  revalidatePath("/quizzes");
  redirect(`/quizzes/attempt/${attemptId}`);
}
