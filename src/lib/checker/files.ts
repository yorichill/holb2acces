import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import type { CheckResult, FileAssertion } from "./types";

async function kindOf(p: string) {
  try {
    const s = await stat(p);
    return s.isDirectory() ? "dir" : "file";
  } catch {
    return null;
  }
}

const norm = (s: string) => s.replace(/\r\n/g, "\n").trim();

export async function checkFiles(base: string, assertions: FileAssertion[]): Promise<CheckResult> {
  const lines: CheckResult["lines"] = [];
  for (const a of assertions) {
    const full = path.join(base, a.path);
    const k = await kindOf(full);
    switch (a.kind) {
      case "exists":
        lines.push({ ok: k === "file", text: `Le fichier ${a.path} existe` });
        break;
      case "dir":
        lines.push({ ok: k === "dir", text: `Le dossier ${a.path} existe` });
        break;
      case "shebang": {
        const ok = k === "file" && (await readFile(full, "utf8")).startsWith("#!/bin/bash");
        lines.push({ ok, text: `${a.path} commence par #!/bin/bash` });
        break;
      }
      case "content": {
        const ok = k === "file" && a.anyOf.map(norm).includes(norm(await readFile(full, "utf8")));
        lines.push({ ok, text: `Réponse correcte dans ${a.path}` });
        break;
      }
      case "notContains": {
        const ok = k === "file" && !(await readFile(full, "utf8")).includes(a.text);
        lines.push({ ok, text: `${a.path} ne contient pas « ${a.text} »` });
        break;
      }
    }
  }
  return { passed: lines.every((l) => l.ok), lines };
}
