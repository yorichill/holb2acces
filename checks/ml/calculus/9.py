from _harness import *
F = "9-sum_total.py"
shebang(F)
f = load(F).summation_i_squared
ok(f(5) == 55, "n=5 -> 55")
ok(f(1) == 1, "n=1 -> 1")
ok(f(1000) == 333833500, "n=1000 -> 333833500")
ok(f(0) is None and f(-3) is None and f("5") is None and f(2.5) is None, "None si n n'est pas un entier >= 1")
src = open(F).read()
ok("for " not in src and "while " not in src, "Sans boucle (formule fermée)")
done()