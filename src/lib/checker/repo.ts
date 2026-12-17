import { execFile } from "node:child_process";
import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

export function parseRepoUrl(url: string) {
  const m = url.match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/);
  return m ? { owner: m[1], repo: m[2] } : null;
}

export function githubHeaders(token?: string | null): Record<string, string> {
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": "holb2acces-checker",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/**
 * Télécharge la dernière version de la branche par défaut et l'extrait dans un dossier temporaire.
 * Pas besoin de Git installé : on passe par l'archive tar.gz de l'API GitHub.
 */
export async function downloadRepo(owner: string, repo: string, token?: string | null) {
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/tarball`, {
    headers: githubHeaders(token),
    redirect: "follow",
  });
  if (res.status === 404) throw new Error("Dépôt introuvable (vérifie l'URL, et qu'il est public).");
  if (!res.ok) throw new Error(`GitHub a répondu ${res.status} au téléchargement du dépôt.`);

  const work = await mkdtemp(path.join(tmpdir(), "holb2acces-"));
  const archive = path.join(work, "repo.tar.gz");
  await writeFile(archive, Buffer.from(await res.arrayBuffer()));
  await run("tar", ["-xzf", archive, "-C", work]);
  // L'archive contient un seul dossier "owner-repo-sha"
  const top = (await readdir(work, { withFileTypes: true })).find((e) => e.isDirectory());
  if (!top) {
    await rm(work, { recursive: true, force: true });
    throw new Error("Archive du dépôt vide.");
  }
  return {
    root: path.join(work, top.name),
    cleanup: () => rm(work, { recursive: true, force: true }),
  };
}
