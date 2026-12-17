from _harness import *
F = "3-flip_me_over.py"
shebang(F)
f = load(F).matrix_transpose
m = [[1, 2, 3], [4, 5, 6]]
ok(f(m) == [[1, 4], [2, 5], [3, 6]], "Transposée d'une matrice 2x3")
ok(m == [[1, 2, 3], [4, 5, 6]], "La matrice d'origine n'est pas modifiée")
ok(f([[7]]) == [[7]], "Matrice 1x1")
ok("numpy" not in open(F).read(), "Pas de numpy")
done()