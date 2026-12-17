from _harness import *
import numpy as np
F = "13-cats_got_your_tongue.py"
shebang(F)
f = load(F).np_cat
a, b, c = np.array([[1, 2], [3, 4]]), np.array([[5, 6]]), np.array([[7], [8]])
ok(np.array_equal(f(a, b), np.concatenate((a, b))), "Concaténation par défaut (axis=0)")
ok(np.array_equal(f(a, c, axis=1), np.concatenate((a, c), axis=1)), "Concaténation axis=1")
src = open(F).read()
ok(not any(k in src for k in ("for ", "while ", "if ")), "Sans boucle ni condition")
done()