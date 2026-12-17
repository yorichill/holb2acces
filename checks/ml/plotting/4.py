from _harness import *
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import to_rgba
plt.show = lambda *a, **k: None

def same_color(c, *names):
    return any(np.allclose(to_rgba(c), to_rgba(n), atol=0.01) for n in names)

def draw(filename, func):
    plt.close("all")
    getattr(load(filename), func)()
    return plt.gcf()
F = "4-frequency.py"
shebang(F)
ax = draw(F, "frequency").axes[0]
bars = ax.patches
np.random.seed(5)
grades = np.random.normal(68, 15, 50)
counts, _ = np.histogram(grades, bins=range(0, 101, 10))
ok(len(bars) == 10, "10 barres (tranches de 10 points de 0 à 100)")
ok([round(b.get_height()) for b in bars] == list(counts), "Effectifs corrects (graine 5, normale(68, 15), 50 notes)")
ok(bars and all(same_color(b.get_edgecolor(), "black", "k") for b in bars), "Bords noirs")
ok(ax.get_xlabel() == "Notes" and ax.get_ylabel() == "Nombre d'étudiants" and ax.get_title() == "Projet A", "Libellés et titre")
done()