from _harness import *
F = "0-slice_me_up.py"
shebang(F)
out = run_script(F).strip().splitlines()
ok(out == ["[9, 8]", "[9, 4, 1, 0, 3]", "[8, 2, 3, 9, 4]"], "Affiche les 3 tranches attendues, une par ligne")
src = open(F).read()
ok("arr[" in src, "Utilise le slicing sur arr")
done()