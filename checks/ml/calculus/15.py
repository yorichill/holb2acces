from _harness import *
import os
F = "15-definite"
if ok(os.path.isfile(F), "Le fichier " + F + " existe"):
    ok(answer(F).replace(" ", "") in ("1.5", "3/2",), "Bonne réponse")
done()