import path from "node:path";
import { db } from "../db";
import { checkDocker } from "./docker";
import { checkFiles } from "./files";
import { checkGithub } from "./github";
import { checkPython } from "./python";
import { downloadRepo, parseRepoUrl } from "./repo";
import type { CheckResult, DockerSpec, FileAssertion, GithubAssertion, PythonSpec } from "./types";

export type CheckOutcome = CheckResult & { error?: string };

/** Corrige une tâche pour un utilisateur et enregistre le résultat. */
export async function runCheck(userId: string, taskId: string): Promise<CheckOutcome> {
  const task = await db.task.findUnique({
    where: { id: taskId },
    include: { project: { include: { repos: { where: { userId } } } } },
  });
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!task || !user) return { passed: false, lines: [], error: "Tâche introuvable." };

  let outcome: CheckOutcome;
  try {
    outcome = await evaluate(task, task.project.repos[0]?.repoUrl, user.accessToken);
  } catch (e) {
    outcome = { passed: false, lines: [], error: e instanceof Error ? e.message : String(e) };
  }

  const output = JSON.stringify({ lines: outcome.lines, error: outcome.error ?? null });
  await db.taskResult.upsert({
    where: { userId_taskId: { userId, taskId } },
    create: { userId, taskId, passed: outcome.passed, score: outcome.passed ? task.points : 0, output },
    update: { passed: outcome.passed, score: outcome.passed ? task.points : 0, output, checkedAt: new Date() },
  });
  return outcome;
}

async function evaluate(
  task: { checkType: string; checkSpec: string; project: { repoDir: string | null } },
  repoUrl: string | undefined,
  token: string | null,
): Promise<CheckOutcome> {
  if (task.checkType === "manual") {
    return { passed: true, lines: [{ ok: true, text: "Validée par toi (tâche sans correction automatique)" }] };
  }

  if (!repoUrl) return { passed: false, lines: [], error: "Lie d'abord ton dépôt GitHub à ce projet (encadré à droite)." };
  const parsed = parseRepoUrl(repoUrl);
  if (!parsed) return { passed: false, lines: [], error: "URL de dépôt GitHub invalide." };

  if (task.checkType === "github") {
    return checkGithub(parsed.owner, parsed.repo, JSON.parse(task.checkSpec) as GithubAssertion[], token);
  }

  const repo = await downloadRepo(parsed.owner, parsed.repo, token);
  try {
    const projectDir = path.join(repo.root, task.project.repoDir ?? "");
    if (task.checkType === "files") return await checkFiles(projectDir, JSON.parse(task.checkSpec) as FileAssertion[]);
    if (task.checkType === "docker") return await checkDocker(projectDir, JSON.parse(task.checkSpec) as DockerSpec);
    if (task.checkType === "python") return await checkPython(projectDir, JSON.parse(task.checkSpec) as PythonSpec);
    return { passed: false, lines: [], error: `Type de correction inconnu : ${task.checkType}` };
  } finally {
    await repo.cleanup();
  }
}
