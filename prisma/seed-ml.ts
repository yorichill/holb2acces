/**
 * Machine Learning : consignes réécrites et tests (checks/ml/...) pour les projets ouverts.
 * Même découpage, mêmes points et mêmes noms de fichiers que sur l'intranet.
 * Les projets identiques du cursus "Spe - Machine Learning 2026" reçoivent le même contenu.
 *
 *   npm run seed:ml     (après npm run import)
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

type T = { title: string; points: number; file: string; body: string };
type P = { slugs: string[]; repoDir: string; description: string; objectives: string; testDir: string; tasks: T[] };

const PY = "Fichier Python 3 exécutable commençant par `#!/usr/bin/env python3`.";
const NOLOOP = "Sans boucle ni condition : uniquement des opérations numpy.";

const projects: P[] = [
  {
    slugs: ["linear-algebra"],
    repoDir: "math/linear_algebra",
    testDir: "ml/linear_algebra",
    description: [
      "Manipuler vecteurs et matrices, d'abord en Python pur (listes), puis avec numpy.",
      "Dépôt conseillé : `holbertonschool-machine_learning`, dossier `math/linear_algebra/`. Tâches 2 à 8 : pas de numpy. Tâches 10 à 14 : `import numpy as np` uniquement, sans boucle ni condition.",
    ].join("\n"),
    objectives: [
      "- Différencier vecteur, matrice et tenseur ; connaître la forme d'un tableau",
      "- Transposer, additionner, concaténer, multiplier des matrices",
      "- Utiliser le slicing Python et numpy",
      "- Exploiter le broadcasting numpy",
    ].join("\n"),
    tasks: [
      { title: "Slice Me Up", points: 7, file: "0-slice_me_up.py", body: "Script qui part de `arr = [9, 8, 2, 3, 9, 4, 1, 0, 3]` et affiche, une par ligne, grâce au slicing : les 2 premiers éléments, les 5 derniers, puis du 2e au 6e élément inclus." },
      { title: "Trim Me Down", points: 7, file: "1-trim_me_down.py", body: "Script qui part de `matrix = [[1, 3, 9, 4, 5, 8], [2, 4, 7, 3, 4, 0], [0, 3, 4, 6, 1, 5]]`, construit `the_middle` (3e et 4e colonnes de chaque ligne) et l'affiche. Une seule boucle `for` au maximum." },
      { title: "Size Me Please", points: 7, file: "2-size_me_please.py", body: "`matrix_shape(matrix)` renvoie la forme d'une matrice (liste de listes régulière) sous forme de liste d'entiers, ex. `[2, 3, 5]`." },
      { title: "Flip Me Over", points: 7, file: "3-flip_me_over.py", body: "`matrix_transpose(matrix)` renvoie une nouvelle matrice 2D, transposée de `matrix`." },
      { title: "Line Up", points: 7, file: "4-line_up.py", body: "`add_arrays(arr1, arr2)` renvoie la somme élément par élément de deux listes de nombres, ou `None` si elles n'ont pas la même taille." },
      { title: "Across The Planes", points: 7, file: "5-across_the_planes.py", body: "`add_matrices2D(mat1, mat2)` renvoie la somme élément par élément de deux matrices 2D, ou `None` si leurs formes diffèrent." },
      { title: "Howdy Partner", points: 7, file: "6-howdy_partner.py", body: "`cat_arrays(arr1, arr2)` renvoie une nouvelle liste, concaténation des deux." },
      { title: "Gettin’ Cozy", points: 7, file: "7-gettin_cozy.py", body: "`cat_matrices2D(mat1, mat2, axis=0)` concatène deux matrices 2D le long de `axis` (0 : lignes, 1 : colonnes) et renvoie une nouvelle matrice, ou `None` si c'est impossible." },
      { title: "Ridin’ Bareback", points: 7, file: "8-ridin_bareback.py", body: "`mat_mul(mat1, mat2)` renvoie le produit matriciel, ou `None` si les dimensions sont incompatibles." },
      { title: "Let The Butcher Slice It", points: 7, file: "9-let_the_butcher_slice_it.py", body: "Script : avec `matrix = np.arange(1, 25).reshape(4, 6)`, affiche successivement (un `print` chacun, sans boucle) les 2 lignes du milieu, les 2 colonnes du milieu, puis le carré 3x3 en bas à droite." },
      { title: "I’ll Use My Scale", points: 6, file: "10-ill_use_my_scale.py", body: `\`np_shape(matrix)\` renvoie la forme d'un \`numpy.ndarray\` (tuple). ${NOLOOP}` },
      { title: "The Western Exchange", points: 8, file: "11-the_western_exchange.py", body: `\`np_transpose(matrix)\` renvoie la transposée d'un \`numpy.ndarray\` de dimension quelconque. ${NOLOOP}` },
      { title: "Bracing The Elements", points: 6, file: "12-bracin_the_elements.py", body: `\`np_elementwise(mat1, mat2)\` renvoie le tuple (somme, différence, produit, quotient) élément par élément. \`mat2\` peut être un nombre. ${NOLOOP}` },
      { title: "Cat's Got Your Tongue", points: 5, file: "13-cats_got_your_tongue.py", body: `\`np_cat(mat1, mat2, axis=0)\` concatène deux \`numpy.ndarray\` le long de \`axis\`. ${NOLOOP}` },
      { title: "Saddle Up", points: 5, file: "14-saddle_up.py", body: `\`np_matmul(mat1, mat2)\` renvoie le produit matriciel. ${NOLOOP}` },
    ],
  },
  {
    slugs: ["calculus"],
    repoDir: "math/calculus",
    testDir: "ml/calculus",
    description: [
      "Sommes, produits, dérivées et intégrales : les outils de calcul derrière l'optimisation des modèles.",
      "Pour les questions (fichiers sans extension), écris uniquement la réponse : un nombre, ou le numéro de l'option choisie.",
    ].join("\n"),
    objectives: [
      "- Lire et calculer une somme Σ et un produit Π",
      "- Dériver (règles usuelles, chaîne, dérivées partielles)",
      "- Intégrer (primitives, intégrales définies et doubles)",
    ].join("\n"),
    tasks: [
      { title: "Sigma is for Sum", points: 5, file: "0-sigma_is_for_sum", body: "Combien vaut Σ_{i=2}^{5} i ? Écris le nombre." },
      { title: "The Greeks pronounce it sEEgma", points: 5, file: "1-seegma", body: "Combien vaut Σ_{k=1}^{4} (2k + 1) ? Écris le nombre." },
      { title: "Pi is for Product", points: 5, file: "2-pi_is_for_product", body: "Combien vaut Π_{i=1}^{5} i ? Écris le nombre." },
      { title: "The Greeks pronounce it pEE", points: 5, file: "3-pee", body: "Combien vaut Π_{i=0}^{10} i ? Écris le nombre." },
      { title: "Hello, derivatives!", points: 5, file: "4-hello_derivatives", body: "d/dx (x⁴ + 3x³ − 5x + 1) = ?\n1) 4x³ + 9x² − 5\n2) 4x³ + 3x² − 5\n3) x³ + 9x² − 5x\n4) 4x³ + 9x² − 5x\nÉcris le numéro de la bonne réponse." },
      { title: "A log on the fire", points: 5, file: "5-log_on_fire", body: "d/dx ln(x²) = ?\n1) 1/x²\n2) 2/x\n3) 2x\n4) 2 ln(x)/x\nÉcris le numéro." },
      { title: "It is difficult to free fools from the chains they revere", points: 5, file: "6-voltaire", body: "d/dx (x · ln(x)) = ?\n1) ln(x)\n2) 1/x\n3) ln(x) + 1\n4) x / ln(x)\nÉcris le numéro." },
      { title: "Partial truths are often more insidious than total falsehoods", points: 5, file: "7-partial_truths", body: "∂/∂y (x²y³ + 2x) = ?\n1) 2xy³\n2) 3x²y²\n3) 3x²y² + 2\n4) x²y³\nÉcris le numéro." },
      { title: "Put it all together and what do you get?", points: 5, file: "8-all-together", body: "∂²/∂x∂y (x²y³) = ?\n1) 6xy²\n2) 2xy³\n3) 3x²y²\n4) 6x²y\nÉcris le numéro." },
      { title: "Our life is the sum total of all the decisions we make every day…", points: 7, file: "9-sum_total.py", body: `\`summation_i_squared(n)\` renvoie Σ_{i=1}^{n} i², sans boucle (formule fermée), ou \`None\` si \`n\` n'est pas un entier ≥ 1. ${PY}` },
      { title: "Derive happiness in oneself from a good day's work", points: 9, file: "10-matisse.py", body: `\`poly_derivative(poly)\` : \`poly\` est la liste des coefficients (l'indice est la puissance de x). Renvoie la liste des coefficients de la dérivée, \`[0]\` si elle est nulle, \`None\` si \`poly\` n'est pas une liste non vide de nombres. ${PY}` },
      { title: "Good grooming is integral and impeccable style is a must", points: 5, file: "11-integral", body: "∫ x³ dx = ?\n1) 3x² + C\n2) x⁴/4 + C\n3) x⁴ + C\n4) x³/3 + C\nÉcris le numéro." },
      { title: "We are all an integral part of the web of life", points: 5, file: "12-integral", body: "∫ e^(2y) dy = ?\n1) e^(2y) + C\n2) 2e^(2y) + C\n3) e^(2y)/2 + C\n4) ln(2y) + C\nÉcris le numéro." },
      { title: "Create a definite plan for carrying out your desire and begin at once", points: 5, file: "13-definite", body: "Combien vaut ∫_0^2 3x² dx ? Écris le nombre." },
      { title: "My talents fall within definite limitations", points: 5, file: "14-definite", body: "Combien vaut ∫_1^e (1/x) dx ? Écris le nombre." },
      { title: "Winners are people with definite purpose in life", points: 5, file: "15-definite", body: "Combien vaut ∫_0^1 (x + 1) dx ? Écris le nombre (décimal ou fraction)." },
      { title: "Double whammy", points: 5, file: "16-double", body: "Combien vaut ∫_0^1 ∫_0^2 x·y dy dx ? Écris le nombre." },
      { title: "Integrate", points: 10, file: "17-integrate.py", body: `\`poly_integral(poly, C=0)\` renvoie les coefficients de la primitive de \`poly\` (même format qu'à la tâche 10), avec \`C\` comme constante. Les coefficients entiers sont des \`int\`, la liste est la plus courte possible. \`None\` si \`poly\` ou \`C\` sont invalides. ${PY}` },
    ],
  },
  {
    slugs: ["plotting"],
    repoDir: "math/plotting",
    testDir: "ml/plotting",
    description: [
      "Visualiser des données avec matplotlib : courbes, nuages de points, échelles, histogrammes, sous-graphiques et barres empilées.",
      "Chaque fichier définit une fonction sans argument qui trace le graphique puis appelle `plt.show()`. Importe `numpy as np` et `matplotlib.pyplot as plt`.",
    ].join("\n"),
    objectives: [
      "- Choisir le bon type de graphique",
      "- Régler couleurs, styles, échelles, libellés et légendes",
      "- Composer plusieurs graphiques dans une figure",
    ].join("\n"),
    tasks: [
      { title: "Line Graph", points: 8, file: "0-line.py", body: "`line()` trace y = x³ pour x = 0…10 (entiers) en ligne rouge continue, axe x limité à [0, 10]." },
      { title: "Scatter", points: 9, file: "1-scatter.py", body: "`scatter()` trace les 21 points (x, 3x + 2) pour x = 0…20 en magenta. Axes « x » et « y », titre « Nuage de points »." },
      { title: "Change of scale", points: 10, file: "2-change_scale.py", body: "`change_scale()` trace y = exp(x / 5) pour x = 0…49, axe y en échelle logarithmique, axe x limité à [0, 49], titre « Croissance exponentielle »." },
      { title: "Two is better than one", points: 13, file: "3-two.py", body: "`two()` trace sur [0, 2π] (100 points, `np.linspace`) sin en tirets rouges (label « sin ») et cos en ligne verte continue (label « cos »), légende en haut à droite." },
      { title: "Frequency", points: 10, file: "4-frequency.py", body: "`frequency()` : avec `np.random.seed(5)` puis `grades = np.random.normal(68, 15, 50)`, trace l'histogramme des notes par tranches de 10 de 0 à 100, barres à bord noir. Axe x « Notes », axe y « Nombre d'étudiants », titre « Projet A »." },
      { title: "All in One", points: 11, file: "5-all_in_one.py", body: "`all_in_one()` réunit les 5 graphiques précédents dans une grille 3×2, le dernier (histogramme) occupant toute la dernière ligne. Titres et libellés en `x-small`, titre général « Tout en un »." },
      { title: "Stacking Bars", points: 12, file: "6-bars.py", body: "`bars()` : avec `np.random.seed(5)` puis `fruit = np.random.randint(0, 20, (4, 3))` (lignes : pommes, bananes, oranges, pêches ; colonnes : Alice, Bob, Chloé), trace des barres empilées de largeur 0.5 aux couleurs rouge, jaune, `#ff8000`, `#ffe5b4`. Axe y « Quantité de fruits » de 0 à 80 (graduations tous les 10), titre « Fruits par personne », légende." },
    ],
  },
  {
    slugs: ["tensorflow-2-keras"],
    repoDir: "supervised_learning/keras",
    testDir: "ml/keras",
    description: [
      "Construire, entraîner, sauvegarder et utiliser des réseaux de neurones avec Keras (TensorFlow 2).",
      "Seul import autorisé : `import tensorflow.keras as K`. Les tâches 4 à 8 font évoluer la même fonction `train_model` : chaque fichier reprend le précédent et ajoute des paramètres.",
    ].join("\n"),
    objectives: [
      "- Modèles Sequential et API fonctionnelle",
      "- Compilation, entraînement, validation, early stopping, décroissance du taux d'apprentissage",
      "- Sauvegarde et chargement (modèle, poids, configuration), évaluation et prédiction",
    ].join("\n"),
    tasks: [
      { title: "Sequential", points: 7, file: "0-sequential.py", body: "`build_model(nx, layers, activations, lambtha, keep_prob)` construit avec `K.Sequential` un réseau : une couche Dense par élément de `layers` (avec l'activation correspondante et une régularisation L2 `lambtha`), suivie d'un Dropout de taux `1 - keep_prob` sauf après la dernière. Entrée de taille `nx`." },
      { title: "Input", points: 7, file: "1-input.py", body: "Même modèle que la tâche 0, mais avec l'API fonctionnelle (`K.Input`, `K.Model`), sans `Sequential`." },
      { title: "Optimize", points: 7, file: "2-optimize.py", body: "`optimize_model(network, alpha, beta1, beta2)` compile le modèle avec Adam, la perte `categorical_crossentropy` et la métrique `accuracy`. Renvoie `None`." },
      { title: "One Hot", points: 7, file: "3-one_hot.py", body: "`one_hot(labels, classes=None)` renvoie la matrice one-hot des étiquettes, avec Keras (`K.utils.to_categorical`)." },
      { title: "Train", points: 7, file: "4-train.py", body: "`train_model(network, data, labels, batch_size, epochs, verbose=True, shuffle=False)` entraîne le modèle (mini-batch) et renvoie l'objet `History`." },
      { title: "Validate", points: 7, file: "5-train.py", body: "Ajoute `validation_data=None` à `train_model` : si fourni, le modèle est validé à chaque époque." },
      { title: "Early Stopping", points: 7, file: "6-train.py", body: "Ajoute `early_stopping=False, patience=0` : arrêt anticipé sur `val_loss`, seulement si `validation_data` est fourni." },
      { title: "Learning Rate Decay", points: 7, file: "7-train.py", body: "Ajoute `learning_rate_decay=False, alpha=0.1, decay_rate=1` : si activé (et avec validation), taux d'apprentissage `alpha / (1 + decay_rate * epoch)` à chaque époque, via `K.callbacks.LearningRateScheduler` (verbose=1)." },
      { title: "Save Only the Best", points: 7, file: "8-train.py", body: "Ajoute `save_best=False, filepath=None` : enregistre dans `filepath` le modèle ayant la meilleure `val_loss`." },
      { title: "Save and Load Model", points: 8, file: "9-model.py", body: "`save_model(network, filename)` enregistre le modèle complet (fichier `.keras`) et renvoie `None` ; `load_model(filename)` le recharge et le renvoie." },
      { title: "Save and Load Weights", points: 8, file: "10-weights.py", body: "`save_weights(network, filename)` enregistre les poids (fichier `.weights.h5`) ; `load_weights(network, filename)` les charge dans `network`. Les deux renvoient `None`." },
      { title: "Save and Load Configuration", points: 13, file: "11-config.py", body: "`save_config(network, filename)` enregistre la configuration du modèle en JSON et renvoie `None` ; `load_config(filename)` recrée un modèle (non entraîné) à partir de ce fichier." },
      { title: "Test", points: 7, file: "12-test.py", body: "`test_model(network, data, labels, verbose=True)` renvoie la perte et la précision du modèle sur ces données." },
      { title: "Predict", points: 7, file: "13-predict.py", body: "`predict(network, data, verbose=False)` renvoie les prédictions du modèle." },
    ],
  },
];

async function main() {
  let n = 0;
  for (const p of projects) {
    for (const slug of p.slugs) {
      const project = await db.project.findUnique({ where: { slug } });
      if (!project) {
        console.warn(`Projet introuvable : ${slug} (lance d'abord npm run seed:formations)`);
        continue;
      }
      await db.project.update({
        where: { slug },
        data: { curated: true, locked: false, repoDir: p.repoDir, repoName: "holbertonschool-machine_learning", description: p.description, objectives: p.objectives },
      });
      await db.task.deleteMany({ where: { projectId: project.id, number: { gte: p.tasks.length } } });
      for (const [i, t] of p.tasks.entries()) {
        const fields = {
          title: t.title,
          points: t.points,
          body: t.body,
          files: t.file,
          mandatory: true,
          checkType: "python",
          checkSpec: JSON.stringify({ files: [t.file], test: `${p.testDir}/${i}.py` }),
        };
        await db.task.upsert({
          where: { projectId_number: { projectId: project.id, number: i } },
          create: { projectId: project.id, number: i, ...fields },
          update: fields,
        });
      }
      n++;
    }
  }
  console.log(`ML : ${n} projets avec consignes et tests.`);
}

main().finally(() => db.$disconnect());
