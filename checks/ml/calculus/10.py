from _harness import *
F = "10-matisse.py"
shebang(F)
f = load(F).poly_derivative
ok(f([5, 3, 0, 1]) == [3, 0, 3], "5 + 3x + x^3 -> 3 + 3x^2")
ok(f([5]) == [0], "Constante -> [0]")
ok(f([0, 4]) == [4], "4x -> [4]")
ok(f([]) is None and f("abc") is None and f([1, "a"]) is None, "None si poly n'est pas une liste de nombres")
done()