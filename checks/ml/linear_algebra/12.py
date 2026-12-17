from _harness import *
import numpy as np
F = "12-bracin_the_elements.py"
shebang(F)
f = load(F).np_elementwise
a, b = np.array([[11, 22, 33], [44, 55, 66]]), np.array([[1, 2, 3], [4, 5, 6]])
r = f(a, b)
ok(isinstance(r, tuple) and len(r) == 4, "Renvoie un tuple de 4 éléments")
ok(all(np.array_equal(x, y) for x, y in zip(r, (a + b, a - b, a * b, a / b))), "Somme, différence, produit, quotient élément par élément")
r2 = f(a, 2)
ok(np.array_equal(r2[0], a + 2), "Fonctionne aussi avec un nombre")
src = open(F).read()
ok(not any(k in src for k in ("for ", "while ", "if ")), "Sans boucle ni condition")
done()