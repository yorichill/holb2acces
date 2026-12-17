/**
 * Projets de base de Kickstart (Git, shell, éditeurs) : même découpage (tâches, points) que l'original,
 * avec des consignes réécrites pour être corrigées automatiquement par holb2acces.
 * Les projets doivent exister (npm run seed:formations) ; le planning vient de formations.json.
 */
import { PrismaClient } from "@prisma/client";
import type { DockerSpec, FileAssertion, GithubAssertion } from "../src/lib/checker/types";

const db = new PrismaClient();

type Check =
  | { type: "manual" }
  | { type: "files"; spec: FileAssertion[] }
  | { type: "docker"; spec: DockerSpec }
  | { type: "github"; spec: GithubAssertion[] };

type SeedTask = { title: string; points: number; body: string; files?: string; check: Check };
type SeedProject = {
  externalId: number;
  slug: string;
  title: string;
  level?: string;
  repoDir?: string;
  description: string;
  objectives: string;
  tasks: SeedTask[];
};

const manual: Check = { type: "manual" };

// --- Shell, navigation : scripts exécutés dans un Ubuntu 22.04 vierge ---
const sh = (script: string, setup: string, verify: string): Check => ({ type: "docker", spec: { script, setup, verify } });

// --- Emacs / vi : un fichier par réponse, contenant la combinaison de touches ---
const answer = (file: string, anyOf: string[]): Check => ({
  type: "files",
  spec: [{ kind: "content", path: file, anyOf }],
});
const answerDir = (file = "README.md"): Check => ({ type: "files", spec: [{ kind: "exists", path: file }] });

const basics: SeedProject[] = [
  {
    externalId: 3598,
    slug: "git-scm-basics",
    title: "Git - SCM Basics",
    repoDir: "",
    description: [
      "Premiers pas avec le contrôle de version : installer et configurer Git, créer un dépôt, le relier à GitHub, puis travailler avec des commits, des branches et des fusions.",
      "Crée un dépôt public `git-basics` sur GitHub et lie-le à ce projet. La correction lit directement l'historique sur GitHub : pense à `git push` avant de lancer une correction.",
    ].join("\n"),
    objectives: [
      "- Expliquer ce qu'est un dépôt, un commit, une branche",
      "- Configurer son identité Git",
      "- Pousser et récupérer des changements depuis GitHub",
      "- Résoudre un conflit de fusion",
      "- Revenir à une version antérieure",
    ].join("\n"),
    tasks: [
      {
        title: "Configuration initiale",
        points: 1,
        files: "README.md",
        body: "Installe Git, configure `user.name` et `user.email`, crée le dépôt `git-basics` sur GitHub, clone-le, ajoute un `README.md` et pousse-le.",
        check: { type: "github", spec: [{ kind: "file", path: "README.md" }] },
      },
      {
        title: "Premiers commits",
        points: 2,
        body: "Fais au moins 3 commits avec des messages clairs (un changement logique par commit) et pousse-les.",
        check: { type: "github", spec: [{ kind: "minCommits", count: 3 }] },
      },
      {
        title: "Push et pull avec un dépôt distant",
        points: 1,
        files: "remote.txt",
        body: "Crée `remote.txt` avec une ligne directement sur GitHub (bouton « Add file »). En local, récupère-le avec `git pull`, ajoute une deuxième ligne, commit et push.",
        check: { type: "github", spec: [{ kind: "fileMinLines", path: "remote.txt", lines: 2 }] },
      },
      {
        title: "Création de branches",
        points: 1,
        body: "Crée une branche `feature`, fais-y au moins un commit et pousse-la (`git push -u origin feature`).",
        check: { type: "github", spec: [{ kind: "branch", name: "feature" }] },
      },
      {
        title: "Fusion et résolution de conflit",
        points: 1,
        files: "conflict.txt",
        body: "Modifie la même ligne de `conflict.txt` sur `feature` et sur la branche principale, puis fusionne `feature` avec `git merge --no-ff`. Résous le conflit, commit et push. Le fichier ne doit plus contenir de marqueurs `<<<<<<<`.",
        check: { type: "github", spec: [{ kind: "mergeCommit" }, { kind: "file", path: "conflict.txt" }] },
      },
      {
        title: "Retour à une version précédente",
        points: 1,
        body: "Fais un commit que tu regrettes, puis annule-le avec `git revert` (sans réécrire l'historique) et pousse.",
        check: { type: "github", spec: [{ kind: "revertCommit" }] },
      },
      {
        title: "Workflow complet",
        points: 1,
        files: "WORKFLOW.md",
        body: "Sur une branche `workflow`, rédige `WORKFLOW.md` qui décrit ton cycle de travail Git en quelques lignes. Pousse la branche, puis fusionne-la dans la branche principale et pousse.",
        check: { type: "github", spec: [{ kind: "mergedBranch", name: "workflow" }, { kind: "file", path: "WORKFLOW.md" }] },
      },
    ],
  },
  {
    externalId: 2436,
    slug: "shell-navigation",
    title: "Shell, navigation",
    repoDir: "shell_navigation",
    description: [
      "Première prise en main d'un terminal Unix : se déplacer dans l'arborescence, lister, créer, déplacer et supprimer des fichiers et des dossiers.",
      "Chaque réponse est un script Bash dans le dossier `shell_navigation/` de ton dépôt. La correction l'exécute dans un Ubuntu 22.04 vierge, en tant que root, puis vérifie le résultat.",
    ].join("\n"),
    objectives: [
      "- Naviguer dans un système Unix (`pwd`, `cd`, `ls`)",
      "- Afficher le contenu d'un fichier (`less`, `cat`)",
      "- Créer des fichiers et dossiers (`touch`, `mkdir`)",
      "- Copier, déplacer, supprimer (`cp`, `mv`, `rm`, `rmdir`)",
    ].join("\n"),
    tasks: [
      {
        title: "Create me!",
        points: 2,
        files: "0-create_me.sh",
        body: "Écris un script qui se place dans `/root` puis y crée un fichier vide `so_cool`.",
        check: sh("0-create_me.sh", "true", "test -f /root/so_cool && ! test -s /root/so_cool"),
      },
      {
        title: "More of me",
        points: 3,
        files: "1-more_of_me.sh",
        body: "Écris un script qui crée, dans `/root`, les dossiers `projects/alpha` et `projects/beta`, et le fichier vide `projects/alpha/notes.txt`.",
        check: sh("1-more_of_me.sh", "true", "test -d /root/projects/alpha && test -d /root/projects/beta && test -f /root/projects/alpha/notes.txt"),
      },
      {
        title: "To old",
        points: 3,
        files: "2-to_old.sh",
        body: "Le fichier `/root/so_cool` et le dossier `/root/old` existent. Écris un script qui déplace `so_cool` dans `/root/old`.",
        check: sh("2-to_old.sh", "touch /root/so_cool && mkdir -p /root/old", "test -f /root/old/so_cool && ! test -e /root/so_cool"),
      },
      {
        title: "Not here",
        points: 3,
        files: "3-not_here.sh",
        body: "Le fichier `/root/old/so_cool` existe. Écris un script qui le copie en `/tmp/so_cool_copy` sans supprimer l'original.",
        check: sh("3-not_here.sh", "mkdir -p /root/old && echo cool > /root/old/so_cool", "test -f /tmp/so_cool_copy && test -f /root/old/so_cool && cmp -s /tmp/so_cool_copy /root/old/so_cool"),
      },
      {
        title: "Not anymore",
        points: 1,
        files: "4-not_anymore.sh",
        body: "Écris un script qui supprime le fichier `/root/trash.txt`.",
        check: sh("4-not_anymore.sh", "touch /root/trash.txt /root/keep.txt", "! test -e /root/trash.txt && test -f /root/keep.txt"),
      },
      {
        title: "Organization is key!",
        points: 2,
        files: "5-organization.sh",
        body: "Le dossier `/root/inbox` contient `a.txt`, `b.log` et `c.txt`. Écris un script qui range les `.txt` dans `/root/inbox/text` et les `.log` dans `/root/inbox/logs` (crée les dossiers).",
        check: sh(
          "5-organization.sh",
          "mkdir -p /root/inbox && touch /root/inbox/a.txt /root/inbox/b.log /root/inbox/c.txt",
          "test -f /root/inbox/text/a.txt && test -f /root/inbox/text/c.txt && test -f /root/inbox/logs/b.log && ! test -e /root/inbox/a.txt && ! test -e /root/inbox/b.log",
        ),
      },
      {
        title: "No need",
        points: 1,
        files: "6-no_need.sh",
        body: "Écris un script qui supprime le dossier vide `/root/empty_dir`.",
        check: sh("6-no_need.sh", "mkdir -p /root/empty_dir", "! test -e /root/empty_dir"),
      },
    ],
  },
  {
    externalId: 2437,
    slug: "emacs",
    title: "Emacs",
    repoDir: "emacs",
    description: [
      "Découvrir l'éditeur Emacs : ouvrir, sauvegarder, couper, coller, chercher, annuler et quitter.",
      "Chaque réponse est un fichier du dossier `emacs/` qui contient uniquement la combinaison de touches, en notation Emacs (ex. `C-x C-f`).",
    ].join("\n"),
    objectives: "- Utiliser les commandes de base d'Emacs sans aide",
    tasks: [
      { title: "Créer le dossier de réponses", points: 1, files: "README.md", body: "Crée le dossier `emacs/` dans ton dépôt avec un `README.md`.", check: answerDir() },
      { title: "Ouvrir", points: 1, files: "1-open", body: "Combinaison pour ouvrir un fichier.", check: answer("1-open", ["C-x C-f"]) },
      { title: "Sauvegarder", points: 1, files: "2-save", body: "Combinaison pour enregistrer le fichier courant.", check: answer("2-save", ["C-x C-s"]) },
      { title: "Couper", points: 1, files: "3-cut", body: "Combinaison pour couper de la position du curseur jusqu'à la fin de la ligne.", check: answer("3-cut", ["C-k"]) },
      { title: "Coller", points: 1, files: "4-paste", body: "Combinaison pour coller le dernier texte coupé.", check: answer("4-paste", ["C-y"]) },
      { title: "Chercher", points: 1, files: "5-search", body: "Combinaison pour chercher vers l'avant.", check: answer("5-search", ["C-s"]) },
      { title: "Annuler", points: 1, files: "6-undo", body: "Combinaison pour annuler la dernière action.", check: answer("6-undo", ["C-_", "C-/", "C-x u"]) },
      { title: "Quitter", points: 1, files: "7-quit", body: "Combinaison pour quitter Emacs.", check: answer("7-quit", ["C-x C-c"]) },
    ],
  },
  {
    externalId: 2438,
    slug: "vi",
    title: "vi",
    repoDir: "vi",
    description: [
      "Découvrir l'éditeur vi : modes, insertion, couper, coller, annuler, se déplacer et quitter.",
      "Chaque réponse est un fichier du dossier `vi/` qui contient uniquement la commande à taper en mode normal.",
    ].join("\n"),
    objectives: "- Utiliser les commandes de base de vi sans aide",
    tasks: [
      { title: "Créer le dossier de réponses", points: 1, files: "README.md", body: "Crée le dossier `vi/` dans ton dépôt avec un `README.md`.", check: answerDir() },
      { title: "Insérer", points: 1, files: "1-insert", body: "Commande pour passer en mode insertion avant le curseur.", check: answer("1-insert", ["i"]) },
      { title: "Couper", points: 1, files: "2-cut", body: "Commande pour couper la ligne courante.", check: answer("2-cut", ["dd"]) },
      { title: "Coller", points: 1, files: "3-paste", body: "Commande pour coller sous la ligne courante.", check: answer("3-paste", ["p"]) },
      { title: "Annuler", points: 1, files: "4-undo", body: "Commande pour annuler la dernière modification.", check: answer("4-undo", ["u"]) },
      { title: "Quitter", points: 1, files: "5-quit", body: "Commande pour quitter sans enregistrer.", check: answer("5-quit", [":q!"]) },
      { title: "Début de ligne", points: 1, files: "6-line_start", body: "Commande pour aller au tout début de la ligne.", check: answer("6-line_start", ["0"]) },
      { title: "Fin de ligne", points: 1, files: "7-line_end", body: "Commande pour aller à la fin de la ligne.", check: answer("7-line_end", ["$"]) },
    ],
  },
  {
    externalId: 3607,
    slug: "open-vscode",
    title: "Open Visual Studio Code",
    description: [
      "Prendre en main VS Code : ouvrir un dossier, utiliser le terminal intégré, installer un paquet et apprendre les raccourcis essentiels.",
      "Ces tâches se font dans ton éditeur : tu les valides toi-même quand c'est fait.",
    ].join("\n"),
    objectives: "- Travailler dans VS Code avec son terminal intégré",
    tasks: [
      { title: "Lancer l'environnement", points: 1, body: "Ouvre VS Code (en local, ou dans un environnement Ubuntu / WSL).", check: manual },
      { title: "Écran d'accueil", points: 1, body: "Configure l'écran d'accueil de VS Code (thème, affichage au démarrage).", check: manual },
      { title: "Ouvrir un dossier", points: 1, body: "Ouvre ton dossier de travail avec « File → Open Folder ».", check: manual },
      { title: "Ouvrir un nouveau terminal", points: 1, body: "Ouvre le terminal intégré (`Ctrl + ù` sur un clavier AZERTY).", check: manual },
      { title: "Utiliser le terminal intégré", points: 1, body: "Exécute `pwd`, `ls` et `git status` depuis le terminal de VS Code.", check: manual },
      { title: "Installer une extension", points: 1, body: "Installe une extension utile (ex. ShellCheck) depuis le panneau Extensions.", check: manual },
      { title: "Raccourcis essentiels", points: 1, body: "Teste la palette de commandes (`Ctrl + Shift + P`), l'ouverture rapide (`Ctrl + P`) et le commentaire de ligne (`Ctrl + :`).", check: manual },
    ],
  },
];

async function main() {
  let n = 0;
  for (const p of basics) {
    const data = {
      title: p.title,
      level: p.level ?? "Novice",
      description: p.description,
      objectives: p.objectives,
      repoDir: p.repoDir ?? null,
      curated: true,
      locked: false,
    };
    const project = await db.project.findUnique({ where: { slug: p.slug } });
    if (!project) {
      console.warn(`Projet introuvable : ${p.slug} (lance d'abord npm run seed:formations)`);
      continue;
    }
    await db.project.update({ where: { id: project.id }, data });
    await db.task.deleteMany({ where: { projectId: project.id, number: { gte: p.tasks.length } } });
    for (const [num, t] of p.tasks.entries()) {
      const fields = {
        title: t.title,
        body: t.body,
        points: t.points,
        files: t.files ?? "",
        checkType: t.check.type,
        checkSpec: "spec" in t.check ? JSON.stringify(t.check.spec) : "[]",
      };
      await db.task.upsert({
        where: { projectId_number: { projectId: project.id, number: num } },
        create: { projectId: project.id, number: num, ...fields },
        update: fields,
      });
    }
    n++;
  }
  console.log(`Projets de base : ${n} projets avec consignes et tests.`);
}

main().finally(() => db.$disconnect());
