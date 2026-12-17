from _harness import *
F = "6-howdy_partner.py"
shebang(F)
f = load(F).cat_arrays
a, b = [1, 2, 3], [6, 7]
ok(f(a, b) == [1, 2, 3, 6, 7], "Concaténation")
ok(a == [1, 2, 3] and b == [6, 7], "Les listes d'origine ne sont pas modifiées")
ok("numpy" not in open(F).read(), "Pas de numpy")
done()