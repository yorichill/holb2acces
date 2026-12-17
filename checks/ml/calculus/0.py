from _harness import *
import os
F = "0-sigma_is_for_sum"
if ok(os.path.isfile(F), "Le fichier " + F + " existe"):
    ok(answer(F).replace(" ", "") in ("14",), "Bonne réponse")
done()