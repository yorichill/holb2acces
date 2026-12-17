from _harness import *
import os
F = "1-seegma"
if ok(os.path.isfile(F), "Le fichier " + F + " existe"):
    ok(answer(F).replace(" ", "") in ("24",), "Bonne réponse")
done()