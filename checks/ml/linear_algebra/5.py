from _harness import *
F = "5-across_the_planes.py"
shebang(F)
f = load(F).add_matrices2D
ok(f([[1, 2], [3, 4]], [[5, 6], [7, 8]]) == [[6, 8], [10, 12]], "Somme de deux matrices 2x2")
ok(f([[1, 2, 3]], [[1, 2], [3, 4]]) is None, "None si formes différentes")
ok(f([[1, 2], [3, 4]], [[1, 2, 3], [4, 5, 6]]) is None, "None si nombre de colonnes différent")
ok("numpy" not in open(F).read(), "Pas de numpy")
done()