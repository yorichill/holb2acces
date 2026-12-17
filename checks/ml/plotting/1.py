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
F = "1-scatter.py"
shebang(F)
ax = draw(F, "scatter").axes[0]
cols = ax.collections
ok(len(cols) == 1, "Un nuage de points")
if cols:
    pts = cols[0].get_offsets()
    x = np.arange(0, 21)
    ok(len(pts) == 21 and np.allclose(pts[:, 0], x) and np.allclose(pts[:, 1], 3 * x + 2), "21 points (x, 3x + 2)")
    ok(same_color(cols[0].get_facecolor()[0], "magenta", "m"), "Points magenta")
ok(ax.get_xlabel() == "x" and ax.get_ylabel() == "y", "Axes nommés x et y")
ok(ax.get_title() == "Nuage de points", "Titre « Nuage de points »")
done()