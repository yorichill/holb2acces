from _harness import *
import os
F = "2-pi_is_for_product"
if ok(os.path.isfile(F), "Le fichier " + F + " existe"):
    ok(answer(F).replace(" ", "") in ("120",), "Bonne réponse")
done()