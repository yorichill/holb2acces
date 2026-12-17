import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { dockerAvailable } from "./docker";
import type { CheckResult, PythonSpec } from "./types";

const IMAGE = process.env.CHECKER_PY_IMAGE ?? "holb2acces-ml:latest";
const TESTS_DIR = path.join(process.cwd(), "checks");

type Out = { code: number; stdout: string; stderr: string };
function exec(cmd: string, args: string[], opts: { cwd?: string; timeout: number; env?: NodeJS.ProcessEnv }): Promise<Out> {
  return new Promise((resolve) => {
    execFile(cmd, args, { ...opts, maxBuffer: 2 * 1024 * 1024, windowsHide: true }, (err, stdout, stderr) => {
      const code = err ? (typeof (err as NodeJS.ErrnoException).code === "number" ? Number((err as NodeJS.ErrnoException).code) : 1) : 0;
      resolve({ code, stdout: String(stdout), stderr: String(stderr || (err && !stdout ? err.message : "")) });
    });
  });
}

async function imageExists() {
  return (await exec("docker", ["image", "inspect", IMAGE], { timeout: 15000 })).code === 0;
}

/**
 * Exécute un fichier de test (checks/<test>) contre le code de l'élève.
 * Le test affiche des lignes "OK: ..." / "KO: ..." ; code de sortie 0 = réussi.
 * - Docker : image holb2acces-ml (numpy, matplotlib, tensorflow), sans réseau, dépôt en lecture seule.
 * - Sinon, si CHECKER_ALLOW_LOCAL=1 : Python local, SANS isolation (uniquement pour ton propre code).
 */
export async function checkPython(projectDir: string, spec: PythonSpec): Promise<CheckResult> {
  const lines: CheckResult["lines"] = [];
  for (const f of spec.files) {
    const ok = await stat(path.join(projectDir, f)).then((s) => s.isFile()).catch(() => false);
    lines.push({ ok, text: `Le fichier ${f} existe` });
  }
  if (!lines.every((l) => l.ok)) return { passed: false, lines };

  const testCode = await readFile(path.join(TESTS_DIR, spec.test), "utf8");
  const work = await mkdtemp(path.join(tmpdir(), "holb2acces-test-"));
  await writeFile(path.join(work, "test.py"), testCode);
  await writeFile(path.join(work, "_harness.py"), HARNESS);

  try {
    let r: Out;
    if (await dockerAvailable()) {
      if (!(await imageExists())) {
        lines.push({ ok: false, text: `Image Docker ${IMAGE} absente : lance « npm run checker:build » une fois.` });
        return { passed: false, lines };
      }
      r = await exec(
        "docker",
        ["run", "--rm", "--network", "none", "--memory", "2g", "--cpus", "2", "--pids-limit", "256",
          "-v", `${projectDir}:/repo:ro`, "-v", `${work}:/t:ro`, "-w", "/repo",
          "-e", "PYTHONPATH=/repo:/t", "-e", "MPLBACKEND=Agg", "-e", "TF_CPP_MIN_LOG_LEVEL=3", "-e", "PYTHONDONTWRITEBYTECODE=1",
          IMAGE, "python", "/t/test.py"],
        { timeout: 180000 },
      );
    } else if (process.env.CHECKER_ALLOW_LOCAL === "1") {
      lines.push({ ok: true, text: "Exécuté avec ton Python local (sans isolation Docker)" });
      r = await exec(process.env.CHECKER_PYTHON ?? "python", [path.join(work, "test.py")], {
        cwd: projectDir,
        timeout: 120000,
        env: { ...process.env, PYTHONPATH: [projectDir, work].join(path.delimiter), MPLBACKEND: "Agg", TF_CPP_MIN_LOG_LEVEL: "3", PYTHONDONTWRITEBYTECODE: "1", PYTHONIOENCODING: "utf-8" },
      });
    } else {
      lines.push({ ok: false, text: "Docker n'est pas lancé. Installe Docker Desktop, ou mets CHECKER_ALLOW_LOCAL=1 dans .env pour utiliser ton Python local." });
      return { passed: false, lines };
    }

    for (const l of r.stdout.split(/\r?\n/)) {
      if (l.startsWith("OK: ")) lines.push({ ok: true, text: l.slice(4) });
      else if (l.startsWith("KO: ")) lines.push({ ok: false, text: l.slice(4) });
    }
    if (r.code !== 0 && !lines.some((l) => !l.ok)) {
      const err = r.stderr.trim().split(/\r?\n/).slice(-3).join(" ").slice(0, 400);
      lines.push({ ok: false, text: `Erreur à l'exécution : ${err || "code " + r.code}` });
    }
    return { passed: r.code === 0 && lines.every((l) => l.ok), lines };
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}

// Petit outil commun aux tests : import d'un fichier "0-xxx.py", capture de sortie, comparaisons.
const HARNESS = String.raw`
import contextlib, importlib.util, io, os, runpy, sys

FAILED = False

def ok(cond, msg):
    global FAILED
    print(("OK: " if cond else "KO: ") + msg)
    if not cond:
        FAILED = True
    return cond

def load(filename):
    """Importe un fichier dont le nom commence par un chiffre."""
    spec = importlib.util.spec_from_file_location(filename.replace("-", "_").replace(".py", ""), os.path.join(os.getcwd(), filename))
    mod = importlib.util.module_from_spec(spec)
    with contextlib.redirect_stdout(io.StringIO()):
        spec.loader.exec_module(mod)
    return mod

def run_script(filename):
    """Exécute un script et renvoie ce qu'il affiche."""
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        runpy.run_path(os.path.join(os.getcwd(), filename), run_name="__main__")
    return buf.getvalue()

def answer(filename):
    with open(os.path.join(os.getcwd(), filename)) as f:
        return f.read().strip()

def shebang(filename, interp="python3"):
    with open(os.path.join(os.getcwd(), filename)) as f:
        first = f.readline().strip()
    return ok(first == "#!/usr/bin/env " + interp, filename + " commence par #!/usr/bin/env " + interp)

def done():
    sys.exit(1 if FAILED else 0)
`;
