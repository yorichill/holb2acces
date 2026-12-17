import { githubHeaders } from "./repo";
import type { CheckResult, GithubAssertion } from "./types";

type Commit = { sha: string; parents: unknown[]; commit: { message: string } };

/** Vérifications sur l'historique du dépôt, via l'API GitHub (pas besoin de Git en local). */
export async function checkGithub(owner: string, repo: string, assertions: GithubAssertion[], token?: string | null): Promise<CheckResult> {
  const base = `https://api.github.com/repos/${owner}/${repo}`;
  const get = async <T,>(p: string): Promise<{ status: number; data: T | null }> => {
    const r = await fetch(base + p, { headers: githubHeaders(token), cache: "no-store" });
    if (r.status === 403 && r.headers.get("x-ratelimit-remaining") === "0") {
      throw new Error("Limite de l'API GitHub atteinte. Connecte-toi avec GitHub pour l'augmenter, ou réessaie dans une heure.");
    }
    return { status: r.status, data: r.ok ? ((await r.json()) as T) : null };
  };

  const info = await get<{ default_branch: string }>("");
  if (!info.data) throw new Error("Dépôt introuvable (vérifie l'URL, et qu'il est public).");
  const main = info.data.default_branch;

  let commitsCache: Commit[] | null = null;
  const commits = async () => (commitsCache ??= (await get<Commit[]>(`/commits?sha=${main}&per_page=100`)).data ?? []);

  const lines: CheckResult["lines"] = [];
  for (const a of assertions) {
    switch (a.kind) {
      case "file": {
        const r = await get(`/contents/${encodeURI(a.path)}?ref=${main}`);
        lines.push({ ok: r.status === 200, text: `Le fichier ${a.path} est sur la branche ${main}` });
        break;
      }
      case "minCommits": {
        const n = (await commits()).length;
        lines.push({ ok: n >= a.count, text: `Au moins ${a.count} commits sur ${main} (trouvés : ${n}${n === 100 ? "+" : ""})` });
        break;
      }
      case "fileMinLines": {
        const r = await get<{ content?: string }>(`/contents/${encodeURI(a.path)}?ref=${main}`);
        const text = r.data?.content ? Buffer.from(r.data.content, "base64").toString("utf8") : "";
        const n = text.split("\n").filter((l) => l.trim()).length;
        lines.push({ ok: n >= a.lines, text: `${a.path} contient au moins ${a.lines} lignes (trouvées : ${n})` });
        break;
      }
      case "branch": {
        const r = await get(`/branches/${encodeURIComponent(a.name)}`);
        lines.push({ ok: r.status === 200, text: `La branche ${a.name} existe sur GitHub` });
        break;
      }
      case "mergeCommit": {
        const ok = (await commits()).some((c) => c.parents.length >= 2);
        lines.push({ ok, text: `Un commit de fusion (merge) existe sur ${main}` });
        break;
      }
      case "revertCommit": {
        const ok = (await commits()).some((c) => /^Revert\b/.test(c.commit.message));
        lines.push({ ok, text: "Un commit créé avec git revert existe" });
        break;
      }
      case "mergedBranch": {
        const b = await get(`/branches/${encodeURIComponent(a.name)}`);
        if (b.status !== 200) {
          lines.push({ ok: false, text: `La branche ${a.name} existe sur GitHub` });
          break;
        }
        const cmp = await get<{ ahead_by: number }>(`/compare/${main}...${encodeURIComponent(a.name)}`);
        const ok = cmp.data?.ahead_by === 0;
        lines.push({ ok, text: `La branche ${a.name} est entièrement fusionnée dans ${main}` });
        break;
      }
    }
  }
  return { passed: lines.every((l) => l.ok), lines };
}
