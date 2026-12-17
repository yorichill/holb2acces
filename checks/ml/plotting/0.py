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
F = "0-line.py"
shebang(F)
ax = draw(F, "line").axes[0]
lines = ax.get_lines()
ok(len(lines) == 1, "Une seule courbe")
if lines:
    l = lines[0]
    ok(np.allclose(l.get_ydata(), np.arange(0, 11) ** 3), "y = x^3 pour x de 0 à 10")
    ok(same_color(l.get_color(), "red", "r") and l.get_linestyle() == "-", "Ligne rouge continue")
ok(tuple(ax.get_xlim()) == (0, 10), "Axe x de 0 à 10")
done()