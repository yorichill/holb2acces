from _harness import *
import numpy as np
F = "10-ill_use_my_scale.py"
shebang(F)
f = load(F).np_shape
ok(f(np.zeros((2, 3, 4))) == (2, 3, 4), "Forme 3D")
ok(f(np.array([])) == (0,), "Tableau vide")
src = open(F).read()
ok(not any(k in src for k in ("for ", "while ", "if ")), "Sans boucle ni condition")
done()