from _harness import *
import os
F = "3-pee"
if ok(os.path.isfile(F), "Le fichier " + F + " existe"):
    ok(answer(F).replace(" ", "") in ("0",), "Bonne réponse")
done()