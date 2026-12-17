from _harness import *
import os
F = "12-integral"
if ok(os.path.isfile(F), "Le fichier " + F + " existe"):
    ok(answer(F).replace(" ", "") in ("3",), "Bonne réponse")
done()