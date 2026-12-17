from _harness import *
F = "8-ridin_bareback.py"
shebang(F)
f = load(F).mat_mul
ok(f([[1, 2], [3, 4], [5, 6]], [[1, 2, 3, 4], [5, 6, 7, 8]]) == [[11, 14, 17, 20], [23, 30, 37, 44], [35, 46, 57, 68]], "Produit 3x2 par 2x4")
ok(f([[1, 2]], [[1, 2]]) is None, "None si dimensions incompatibles")
ok("numpy" not in open(F).read(), "Pas de numpy")
done()