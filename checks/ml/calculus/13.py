from _harness import *
import os
F = "13-definite"
if ok(os.path.isfile(F), "Le fichier " + F + " existe"):
    ok(answer(F).replace(" ", "") in ("8",), "Bonne réponse")
done()