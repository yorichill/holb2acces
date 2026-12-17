from _harness import *
import numpy as np
F = "9-let_the_butcher_slice_it.py"
shebang(F)
m = np.arange(1, 25).reshape(4, 6)
expected = "\n".join(str(x) for x in (m[1:3], m[:, 2:4], m[-3:, -3:]))
ok(run_script(F).strip() == expected, "Affiche lignes du milieu, colonnes du milieu, puis le carré 3x3 en bas à droite")
src = open(F).read()
ok("for " not in src and "while" not in src, "Sans boucle")
done()