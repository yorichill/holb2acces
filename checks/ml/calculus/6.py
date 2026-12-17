from _harness import *
import os
F = "6-voltaire"
if ok(os.path.isfile(F), "Le fichier " + F + " existe"):
    ok(answer(F).replace(" ", "") in ("3",), "Bonne réponse")
done()