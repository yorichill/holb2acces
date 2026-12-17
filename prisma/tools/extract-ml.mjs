/**
 * Lit la STRUCTURE publique du curriculum ML Holberton (dépôt public d'un ancien étudiant de la
 * même promo) et remplit les projets ML verrouillés de formations.json : numéro de tâche + nom de
 * fichier attendu, titre déduit du nom de fichier. Aucune consigne ni solution n'est copiée.
 *
 *   node extract-ml.mjs <chemin/vers/formations.json>
 */
import fs from "node:fs";
import https from "node:https";

const REPO = "loicleguen/holbertonschool-machine_learning";
const SOURCE = `https://github.com/${REPO}`;

// slug du projet (holb2acces)  ->  dossier dans le dépôt public
const MAP = {
  "probability": "math/probability",
  "convolutions-and-pooling": "math/convolutions_and_pooling",
  "advanced-linear-algebra": "math/advanced_linear_algebra",
  "multivariate-probability": "math/multivariate_prob",
  "bayesian-probability": "math/bayesian_prob",
  "classification-using-neural-networks": "supervised_learning/classification",
  "decision-tree-random-forest": "supervised_learning/decision_tree",
  "optimization": "supervised_learning/optimization",
  "error-analysis": "supervised_learning/error_analysis",
  "regularization": "supervised_learning/regularization",
  "convolutional-neural-networks": "supervised_learning/cnn",
  "deep-convolutional-architectures": "supervised_learning/deep_cnns",
  "transfer-learning": "supervised_learning/transfer_learning",
  "object-detection": "supervised_learning/object_detection",
  "neural-style-transfer": "supervised_learning/neural_style_transfer",
  "rnns": "supervised_learning/RNNs",
  "time-series-forecasting": "supervised_learning/time_series",
  "natural-language-processing-word-embeddings": "supervised_learning/word_embeddings",
  "natural-language-processing-evaluation-metrics": "supervised_learning/nlp_metrics",
  "attention": "supervised_learning/attention",
  "transformer-applications": "supervised_learning/transformer_apps",
  "qa-bot": "supervised_learning/qa_bot",
  "dimensionality-reduction": "unsupervised_learning/dimensionality_reduction",
  "clustering": "unsupervised_learning/clustering",
  "hyperparameter-tuning": "unsupervised_learning/hyperparameter_tuning",
  "autoencoders": "unsupervised_learning/autoencoders",
  "gans": "unsupervised_learning/gan",
  "q-learning": "reinforcement_learning/q_learning",
  "deep-q-learning": "reinforcement_learning/deep_q_learning",
  "temporal-difference": "reinforcement_learning/temporal_difference",
  "policy-gradients": "reinforcement_learning/policy_gradients",
  "pandas": "pipeline/pandas",
  "data-collection-apis": "pipeline/apis",
  "databases": "pipeline/databases",
  "data-augmentation": "pipeline/data_augmentation",
};
// projets non numérotés chez Holberton (fichiers nommés par concept) : chaque fichier = une tâche
const CONCEPT = new Set(["probability", "time-series-forecasting", "deep-q-learning", "policy-gradients"]);

// courte description par domaine (le dossier de tête), pour remplacer l'ancien texte générique
const DOMAIN = {
  math: "Fondations mathématiques du machine learning : algèbre linéaire, probabilités et statistiques.",
  supervised_learning: "Apprentissage supervisé : réseaux de neurones, vision par ordinateur et traitement du langage.",
  unsupervised_learning: "Apprentissage non supervisé : réduction de dimension, clustering et modèles génératifs.",
  reinforcement_learning: "Apprentissage par renforcement : un agent apprend par essais et récompenses.",
  pipeline: "Chaîne de données : collecte, stockage, nettoyage et préparation des données pour un modèle.",
};

const EXT = /\.(py|sql|js)$/;
const get = (url) =>
  new Promise((resolve, reject) => {
    https.get(url, { headers: { "User-Agent": "holb2acces-structure" } }, (r) => {
      if (r.statusCode === 301 || r.statusCode === 302) return resolve(get(r.headers.location));
      let d = "";
      r.on("data", (c) => (d += c));
      r.on("end", () => resolve(d));
    }).on("error", reject);
  });

const title = (file) => {
  const s = file.replace(/^\d+-/, "").replace(EXT, "").replace(/[_-]+/g, " ").trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : file;
};

let tree = JSON.parse(await get(`https://api.github.com/repos/${REPO}/git/trees/main?recursive=1`)).tree;
if (!tree) tree = JSON.parse(await get(`https://api.github.com/repos/${REPO}/git/trees/master?recursive=1`)).tree;

function tasksFor(slug, dir) {
  // fichiers livrables directement dans le dossier (pas dans un sous-dossier de données)
  const files = tree
    .filter((t) => t.path.startsWith(dir + "/") && !t.path.slice(dir.length + 1).includes("/") && EXT.test(t.path))
    .map((t) => t.path.slice(dir.length + 1))
    .filter((f) => !/-main\./.test(f) && !/^main\./.test(f)); // on écarte les fichiers de test fournis
  if (CONCEPT.has(slug)) {
    return [...new Set(files)].sort().map((file, i) => ({ number: i, title: title(file), file }));
  }
  const byNum = new Map();
  for (const f of files) {
    const m = f.match(/^(\d+)-/);
    if (m && !byNum.has(Number(m[1]))) byNum.set(Number(m[1]), f);
  }
  return [...byNum.entries()].sort((a, b) => a[0] - b[0]).map(([number, file]) => ({ number, title: title(file), file }));
}

const formationsPath = process.argv[2];
const data = JSON.parse(fs.readFileSync(formationsPath, "utf8"));
const ml = data.tracks.find((t) => t.slug === "machine-learning");
let filled = 0;
let totalTasks = 0;
for (const p of ml.projects) {
  const dir = MAP[p.slug];
  if (!dir) continue;
  const tasks = tasksFor(p.slug, dir);
  if (!tasks.length) continue;
  p.tasks = tasks.map((t) => `${t.number}. ${t.title}|1|${t.file}`); // "numéro. titre|points|fichier"
  p.sourceUrl = `${SOURCE}/tree/HEAD/${dir}`;
  p.description = DOMAIN[dir.split("/")[0]] ?? "";
  delete p.locked;
  filled++;
  totalTasks += tasks.length;
}
fs.writeFileSync(formationsPath, JSON.stringify(data, null, 1) + "\n");
const still = ml.projects.filter((p) => p.locked).map((p) => p.slug);
console.log(`${filled} projets remplis, ${totalTasks} tâches. Source : ${REPO}`);
console.log(`encore verrouillés (${still.length}) :`, still.join(", ") || "—");
