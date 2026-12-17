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
F = "3-two.py"
shebang(F)
ax = draw(F, "two").axes[0]
lines = {l.get_label(): l for l in ax.get_lines()}
x = np.linspace(0, 2 * np.pi, 100)
ok(set(lines) == {"sin", "cos"}, "Deux courbes nommées sin et cos")
if "sin" in lines and "cos" in lines:
    s, c = lines["sin"], lines["cos"]
    ok(np.allclose(s.get_ydata(), np.sin(x)) and np.allclose(c.get_ydata(), np.cos(x)), "Données sin(x) et cos(x) sur [0, 2π] (100 points)")
    ok(s.get_linestyle() == "--" and same_color(s.get_color(), "red", "r"), "sin : tirets rouges")
    ok(c.get_linestyle() == "-" and same_color(c.get_color(), "green", "g"), "cos : ligne verte continue")
leg = ax.get_legend()
ok(leg is not None and leg._loc == 1, "Légende en haut à droite")
done()