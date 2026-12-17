from _harness import *
F = "2-size_me_please.py"
shebang(F)
f = load(F).matrix_shape
ok(f([[1, 2], [3, 4]]) == [2, 2], "matrix_shape 2D")
ok(f([[[1, 2, 3, 4, 5], [6, 7, 8, 9, 10], [11, 12, 13, 14, 15]], [[16, 17, 18, 19, 20], [21, 22, 23, 24, 25], [26, 27, 28, 29, 30]]]) == [2, 3, 5], "matrix_shape 3D")
ok(f([1, 2, 3]) == [3], "matrix_shape 1D")
ok("numpy" not in open(F).read(), "Pas de numpy")
done()