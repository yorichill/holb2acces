from _harness import *
F = "1-trim_me_down.py"
shebang(F)
out = run_script(F).strip()
ok(out == "[[9, 4], [7, 3], [4, 6]]", "Affiche les colonnes du milieu")
src = open(F).read()
ok(src.count("for ") <= 1 and "while" not in src, "Au plus une boucle for, pas de while")
done()