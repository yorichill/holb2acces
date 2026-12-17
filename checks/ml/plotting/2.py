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
F = "2-change_scale.py"
shebang(F)
ax = draw(F, "change_scale").axes[0]
lines = ax.get_lines()
x = np.arange(0, 50)
ok(len(lines) == 1 and np.allclose(lines[0].get_ydata(), np.exp(x / 5)), "Courbe y = exp(x / 5)")
ok(ax.get_yscale() == "log", "Axe y en échelle logarithmique")
ok(tuple(ax.get_xlim()) == (0, 49), "Axe x de 0 à 49")
ok(ax.get_title() == "Croissance exponentielle", "Titre « Croissance exponentielle »")
done()