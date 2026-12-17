from _harness import *
import numpy as np
F = "14-saddle_up.py"
shebang(F)
f = load(F).np_matmul
a, b = np.arange(6).reshape(2, 3), np.arange(12).reshape(3, 4)
ok(np.array_equal(f(a, b), a @ b), "Produit matriciel")
src = open(F).read()
ok(not any(k in src for k in ("for ", "while ", "if ")), "Sans boucle ni condition")
done()