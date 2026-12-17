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
F = "6-bars.py"
shebang(F)
ax = draw(F, "bars").axes[0]
np.random.seed(5)
fruit = np.random.randint(0, 20, (4, 3))
bars = ax.patches
ok(len(bars) == 12, "12 segments (4 fruits x 3 personnes)")
if len(bars) == 12:
    h = np.array([b.get_height() for b in bars]).reshape(4, 3)
    ok(np.allclose(h, fruit), "Quantités de la matrice fruit (graine 5)")
    bottoms = np.array([b.get_y() for b in bars]).reshape(4, 3)
    ok(np.allclose(bottoms, np.vstack([np.zeros(3), np.cumsum(fruit, axis=0)[:-1]])), "Barres empilées")
    ok(all(abs(b.get_width() - 0.5) < 1e-9 for b in bars), "Largeur 0.5")
    cols = [to_rgba(bars[i * 3].get_facecolor()) for i in range(4)]
    ok(cols == [to_rgba(c) for c in ("red", "yellow", "#ff8000", "#ffe5b4")], "Couleurs : rouge, jaune, orange, pêche")
ok([t.get_text() for t in ax.get_xticklabels()] == ["Alice", "Bob", "Chloé"], "Personnes en abscisse")
ok(tuple(ax.get_ylim()) == (0, 80) and ax.get_ylabel() == "Quantité de fruits" and ax.get_title() == "Fruits par personne", "Axe y 0-80, libellé et titre")
ok(ax.get_legend() is not None, "Légende présente")
done()