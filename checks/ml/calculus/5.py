from _harness import *
import os
F = "5-log_on_fire"
if ok(os.path.isfile(F), "Le fichier " + F + " existe"):
    ok(answer(F).replace(" ", "") in ("2",), "Bonne réponse")
done()