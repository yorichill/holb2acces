from _harness import *
F = "4-line_up.py"
shebang(F)
f = load(F).add_arrays
ok(f([1, 2, 3, 4], [5, 6, 7, 8]) == [6, 8, 10, 12], "Somme élément par élément")
ok(f([1, 2], [1, 2, 3]) is None, "None si tailles différentes")
ok(f([], []) == [], "Listes vides")
ok("numpy" not in open(F).read(), "Pas de numpy")
done()