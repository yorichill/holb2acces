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
F = "5-all_in_one.py"
shebang(F)
fig = draw(F, "all_in_one")
axes = fig.axes
ok(len(axes) == 5, "5 graphiques")
ok(fig._suptitle is not None and fig._suptitle.get_text() == "Tout en un", "Titre général « Tout en un »")
if len(axes) == 5:
    w = [a.get_position().width for a in axes]
    ok(w[4] > 1.8 * w[0], "Le dernier graphique occupe toute la largeur")
    ok(all(a.title.get_fontsize() <= 10 for a in axes), "Titres des sous-graphiques en x-small/small")
done()