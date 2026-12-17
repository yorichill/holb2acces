from _harness import *
import os
F = "4-hello_derivatives"
if ok(os.path.isfile(F), "Le fichier " + F + " existe"):
    ok(answer(F).replace(" ", "") in ("1",), "Bonne réponse")
done()