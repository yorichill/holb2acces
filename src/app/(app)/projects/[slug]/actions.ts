"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/session";
import { runCheck } from "@/lib/checker";

export async function checkTaskAction(taskId: string, slug: string) {
  const user = await getCurrentUser();
  if (!user) return;
  await runCheck(user.id, taskId);
  revalidatePath(`/projects/${slug}`);
  revalidatePath("/");
}
