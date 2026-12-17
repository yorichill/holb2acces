# holb2acces

Ma plateforme d'apprentissage : deux formations (Kickstart, Machine Learning), projets, planning personnel, correction automatique et QCM.

## Lancer en local

```powershell
npm install
npx prisma migrate dev
npm run db:setup   # construit tout le contenu (voir ci-dessous)
npm run dev
```

`npm run db:setup` enchaîne :

| Étape | Rôle |
|---|---|
| `seed:formations` | crée les deux formations, **Kickstart** et **Machine Learning** (temps plein), depuis `prisma/data/formations.json` |
| `seed` | projets de base de Kickstart (Git, shell, éditeurs) : consignes réécrites + tests |
| `seed:ml` | Machine Learning : consignes réécrites + tests (Linear Algebra, Calculus, Plotting, Keras) |
| `seed:quiz` | QCM : questions (`prisma/data/questions.ts`), entraînements, une évaluation par semaine |

La plateforme démarre vide : aucun compte, aucune progression, aucune donnée de promo.
`formations.json` ne contient que le programme : titres, modules, tâches et points, jour de départ **relatif**
au début de la formation et durée. Chaque personne choisit ensuite sa date de début.

Les projets Kickstart renvoient vers leur fiche du dépôt public
[kickstart-holberton-projects](https://github.com/EvaGLN/kickstart-holberton-projects) (« Fiche source ») ;
seuls les titres et les tâches en sont repris. Le parcours RNCP 5 (Développeur Web et Web Mobile) en fait partie.

La structure des projets Machine Learning (numéro de tâche + fichier attendu) vient de dépôts publics
d'anciens étudiants, via `node prisma/tools/extract-ml.mjs prisma/data/formations.json` : on n'en reprend
que les noms de fichiers, jamais les consignes ni les solutions. Les consignes réécrites et la correction
automatique n'existent que pour 4 projets (Linear Algebra, Plotting, Calculus, Keras) ; les autres renvoient
à leur « Fiche source ». Deux projets récents (prétraitement des données, cycle de vie ML) restent marqués
« pas encore ouverts » faute de source publique.

Tests Python/ML (`checks/ml/...`) : avec Docker, construire l'image une fois avec `npm run checker:build`.
Sans Docker, `CHECKER_ALLOW_LOCAL=1` (dans `.env`) les lance avec ton Python local, **sans isolation** :
à réserver à tes propres dépôts. `CHECKER_PYTHON` permet de choisir l'interpréteur (il faut numpy, matplotlib, tensorflow).

Puis ouvrir http://localhost:3000.

- Tant que GitHub n'est pas configuré, le bouton « Continuer en mode local » permet d'entrer.

## Activer la connexion GitHub

1. Aller sur https://github.com/settings/developers → **New OAuth App**.
2. Homepage URL : `http://localhost:3000`
3. Authorization callback URL : `http://localhost:3000/api/auth/github/callback`
4. Copier le **Client ID** et générer un **Client secret** dans `.env` :
   ```
   GITHUB_CLIENT_ID="..."
   GITHUB_CLIENT_SECRET="..."
   ```
5. Relancer `npm run dev`.

## Structure

| Dossier | Contenu |
|---|---|
| `prisma/schema.prisma` | Modèle : Track → Project → Task, User, ProjectRepo, TaskResult |
| `prisma/data/formations.json` | Programme des deux formations (sans dates réelles) |
| `prisma/seed*.ts` | Construction de la base : formations, consignes réécrites, QCM |
| `src/app/(app)/` | Pages connectées : tableau de bord, projets, calendrier |
| `src/app/api/auth/` | Connexion GitHub OAuth, mode local, déconnexion |
| `src/lib/` | Base de données, session (JWT en cookie), progression |

## Correcteur

Chaque tâche a un type de correction (`Task.checkType`, spécification JSON dans `Task.checkSpec`, voir `src/lib/checker/types.ts`) :

| Type | Comment | Besoin |
|---|---|---|
| `files` | lit les fichiers du dépôt (archive GitHub) | rien |
| `github` | interroge l'historique : commits, branches, merges, reverts | rien |
| `docker` | exécute le script dans un Ubuntu 22.04 jetable, sans réseau, 256 Mo, dépôt en lecture seule | Docker Desktop lancé |
| `manual` | l'élève valide lui-même | rien |

Les dépôts doivent être **publics** (la connexion GitHub ne demande que `read:user`).
Sans connexion GitHub, l'API GitHub est limitée à 60 requêtes/heure.

## Formations et planning personnel

À la première connexion, chaque compte GitHub choisit ses formations (Kickstart et Machine Learning) et sa date de début.
Toutes les dates (projets, QCM) sont calculées à partir de cette date.
Plusieurs formations s'enchaînent par défaut. Modifiable ensuite via « Mes formations ».

## Feuille de route

- [x] Phase 1 : app, connexion GitHub, tableau de bord, projets, calendrier
- [x] Phase 2 : correcteur (fichiers, historique GitHub, scripts dans Docker)
- [x] Phase 3 : module QCM et planning au rythme du cursus
- [ ] Phase 4 : consignes et tests des projets restants
