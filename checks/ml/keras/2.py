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
F = "2-optimize.py"
net = K.Sequential([K.Input(shape=(4,)), K.layers.Dense(3, activation="softmax")])
r = load(F).optimize_model(net, 0.01, 0.99, 0.9)
ok(r is None, "Renvoie None")
opt = net.optimizer
ok(isinstance(opt, K.optimizers.Adam), "Optimiseur Adam")
ok(abs(float(opt.learning_rate) - 0.01) < 1e-7 and abs(float(opt.beta_1) - 0.99) < 1e-7 and abs(float(opt.beta_2) - 0.9) < 1e-7, "alpha, beta1, beta2 transmis")
X, Y = data(16, 4)
hist = net.fit(X, Y, epochs=1, verbose=0)
ok("accuracy" in hist.history and np.isfinite(hist.history["loss"][0]), "Perte categorical_crossentropy et métrique accuracy")
done()