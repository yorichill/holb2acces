from _harness import *
import os, tempfile
import numpy as np
import tensorflow as tf
import tensorflow.keras as K
tf.random.set_seed(0)
np.random.seed(0)

def data(n=64, nx=8, classes=3):
    X = np.random.randn(n, nx).astype("float32")
    Y = np.eye(classes)[np.random.randint(0, classes, n)].astype("float32")
    return X, Y

def small_model(nx=8, classes=3):
    m = K.Sequential([K.Input(shape=(nx,)), K.layers.Dense(16, activation="relu"), K.layers.Dense(classes, activation="softmax")])
    m.compile(optimizer=K.optimizers.Adam(0.01), loss="categorical_crossentropy", metrics=["accuracy"])
    return m

def check_build(net):
    dense = [l for l in net.layers if isinstance(l, K.layers.Dense)]
    drop = [l for l in net.layers if isinstance(l, K.layers.Dropout)]
    ok([l.units for l in dense] == [256, 256, 10], "3 couches Dense de 256, 256, 10 neurones")
    ok([l.activation.__name__ for l in dense] == ["tanh", "tanh", "softmax"], "Activations tanh, tanh, softmax")
    ok(len(drop) == 2 and all(abs(l.rate - 0.2) < 1e-6 for l in drop), "2 Dropout de taux 1 - keep_prob = 0.2 (pas après la dernière couche)")
    ok(all(l.kernel_regularizer is not None and abs(float(l.kernel_regularizer.l2) - 0.001) < 1e-9 for l in dense), "Régularisation L2 (lambtha) sur chaque Dense")
    ok(net.input_shape == (None, 784), "Entrée de taille nx = 784")
F = "6-train.py"
X, Y = data()
Xv, Yv = data(32)
f = load(F).train_model
# Labels de validation aléatoires : la val_loss remonte vite, l'arrêt doit se déclencher
h = f(small_model(), X, Y, 16, 60, validation_data=(Xv, np.roll(Yv, 1, axis=1)), early_stopping=True, patience=2, verbose=False)
ok(len(h.history["loss"]) < 60, "Arrêt anticipé sur val_loss (patience respectée)")
h2 = f(small_model(), X, Y, 16, 5, validation_data=(Xv, Yv), early_stopping=False, verbose=False)
ok(len(h2.history["loss"]) == 5, "Sans early_stopping, toutes les époques")
h3 = f(small_model(), X, Y, 16, 4, early_stopping=True, patience=1, verbose=False)
ok(len(h3.history["loss"]) == 4, "Pas d'arrêt anticipé sans validation_data")
done()