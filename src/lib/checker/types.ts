/**
 * Spécifications des vérifications, stockées en JSON dans Task.checkSpec.
 * Tous les chemins sont relatifs au dossier du projet dans le dépôt (Project.repoDir).
 */

// checkType "files" : lu directement dans l'archive du dépôt, sans Docker
export type FileAssertion =
  | { kind: "exists"; path: string }
  | { kind: "dir"; path: string }
  | { kind: "shebang"; path: string }
  | { kind: "content"; path: string; anyOf: string[] } // contenu exact, espaces de début/fin ignorés
  | { kind: "notContains"; path: string; text: string };

// checkType "docker" : exécute un script de l'élève dans un conteneur Ubuntu isolé
export type DockerSpec = {
  script: string; // ex. "0-create_me.sh"
  setup?: string; // commandes bash exécutées avant le script
  verify: string; // commandes bash après le script ; code de sortie 0 = réussi
};

// checkType "python" : exécute checks/<test> (script de test) contre les fichiers de l'élève
export type PythonSpec = {
  files: string[]; // fichiers à rendre, relatifs au dossier du projet
  test: string; // chemin du test dans checks/
};

// checkType "github" : interroge l'API GitHub sur le dépôt lié
export type GithubAssertion =
  | { kind: "file"; path: string }
  | { kind: "minCommits"; count: number }
  | { kind: "fileMinLines"; path: string; lines: number }
  | { kind: "branch"; name: string }
  | { kind: "mergeCommit" }
  | { kind: "revertCommit" }
  | { kind: "mergedBranch"; name: string };

export type CheckResult = { passed: boolean; lines: { ok: boolean; text: string }[] };
