from _harness import *
F = "7-gettin_cozy.py"
shebang(F)
f = load(F).cat_matrices2D
m1, m2, m3 = [[1, 2], [3, 4]], [[5, 6]], [[7], [8]]
ok(f(m1, m2) == [[1, 2], [3, 4], [5, 6]], "Concaténation axis=0")
ok(f(m1, m3, axis=1) == [[1, 2, 7], [3, 4, 8]], "Concaténation axis=1")
ok(f(m1, m2, axis=1) is None, "None si les formes ne collent pas")
r = f(m1, m2)
r[0][0] = 99
ok(m1[0][0] == 1, "Renvoie une nouvelle matrice (pas de lien avec l'originale)")
ok("numpy" not in open(F).read(), "Pas de numpy")
done()