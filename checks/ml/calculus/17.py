from _harness import *
F = "17-integrate.py"
shebang(F)
f = load(F).poly_integral
r = f([5, 3, 0, 1])
ok(r == [0, 5, 1.5, 0, 0.25], "5 + 3x + x^3 -> [0, 5, 1.5, 0, 0.25]")
ok(isinstance(r[1], int), "Les coefficients entiers restent des int")
ok(f([5, 3, 0, 1], C=2)[0] == 2, "Constante d'intégration C")
ok(f([0]) == [0], "Polynôme nul -> [C]")
ok(f([1, 2], C=1) == [1, 1, 1], "1 + 2x, C=1 -> [1, 1, 1]")
ok(f([]) is None and f([1], C="a") is None and f("x") is None, "None si arguments invalides")
done()