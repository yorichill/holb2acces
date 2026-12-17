from _harness import *
import numpy as np
F = "11-the_western_exchange.py"
shebang(F)
f = load(F).np_transpose
m = np.arange(24).reshape(2, 3, 4)
ok(np.array_equal(f(m), m.T), "Transposée d'un tableau 3D")
ok(np.array_equal(f(np.array([1, 2])), np.array([1, 2])), "Tableau 1D inchangé")
src = open(F).read()
ok(not any(k in src for k in ("for ", "while ", "if ")), "Sans boucle ni condition")
done()