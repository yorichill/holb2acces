import { execFile } from "node:child_process";
import { stat } from "node:fs/promises";
import path from "node:path";
import type { CheckResult, DockerSpec } from "./types";

const IMAGE = process.env.CHECKER_IMAGE ?? "ubuntu:22.04";

type ExecOut = { code: number; stdout: string; stderr: string };

function exec(cmd: string, args: string[], timeoutMs: number): Promise<ExecOut> {
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout: timeoutMs, maxBuffer: 1024 * 1024, windowsHide: true }, (err, stdout, stderr) => {
      const code = err ? (typeof (err as NodeJS.ErrnoException).code === "number" ? Number((err as NodeJS.ErrnoException).code) : 1) : 0;
      resolve({ code, stdout: String(stdout), stderr: String(stderr || (err && !stdout ? err.message : "")) });
    });
  });
}

export async function dockerAvailable() {
  const r = await exec("docker", ["version", "--format", "{{.Server.Version}}"], 15000);
  return r.code === 0 && r.stdout.trim().length > 0;
}

/**
 * Lance le script de l'élève dans un conteneur jetable :
 * pas de réseau, mémoire/CPU/processus limités, dépôt monté en lecture seule.
 */
export async function checkDocker(projectDir: string, spec: DockerSpec): Promise<CheckResult> {
  const lines: CheckResult["lines"] = [];
  const scriptPath = path.join(projectDir, spec.script);
  const exists = await stat(scriptPath).then((s) => s.isFile()).catch(() => false);
  lines.push({ ok: exists, text: `Le fichier ${spec.script} existe` });
  if (!exists) return { passed: false, lines };

  if (!(await dockerAvailable())) {
    lines.push({ ok: false, text: "Docker n'est pas lancé : impossible d'exécuter le script (installe ou démarre Docker Desktop)." });
    return { passed: false, lines };
  }

  const program = [
    "set -u",
    spec.setup ?? "true",
    'cd /tmp && bash "/repo/$SCRIPT" > /tmp/.out 2>&1; echo "__EXIT=$?"',
    "if (",
    spec.verify,
    '); then echo "__VERIFY=ok"; else echo "__VERIFY=ko"; fi',
  ].join("\n");

  const r = await exec(
    "docker",
    [
      "run", "--rm",
      "--network", "none",
      "--memory", "256m",
      "--cpus", "1",
      "--pids-limit", "128",
      "-e", `SCRIPT=${spec.script}`,
      "-v", `${projectDir}:/repo:ro`,
      IMAGE,
      "bash", "-c", program,
    ],
    120000, // le premier lancement télécharge l'image Ubuntu
  );

  const exitLine = r.stdout.match(/__EXIT=(\d+)/);
  lines.push({ ok: Boolean(exitLine), text: exitLine ? `Script exécuté (code ${exitLine[1]})` : `Le conteneur a échoué : ${r.stderr.trim().slice(0, 300)}` });
  const verified = r.stdout.includes("__VERIFY=ok");
  lines.push({ ok: verified, text: verified ? "Résultat conforme à la consigne" : "Le résultat ne correspond pas à la consigne" });
  return { passed: lines.every((l) => l.ok), lines };
}
