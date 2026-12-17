from _harness import *
import os
F = "8-all-together"
if ok(os.path.isfile(F), "Le fichier " + F + " existe"):
    ok(answer(F).replace(" ", "") in ("1",), "Bonne réponse")
done()