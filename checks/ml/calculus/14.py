from _harness import *
import os
F = "14-definite"
if ok(os.path.isfile(F), "Le fichier " + F + " existe"):
    ok(answer(F).replace(" ", "") in ("1",), "Bonne réponse")
done()