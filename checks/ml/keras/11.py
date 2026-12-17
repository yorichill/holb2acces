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
F = "11-config.py"
m = load(F)
net = small_model()
path = os.path.join(tempfile.mkdtemp(), "net.json")
ok(m.save_config(net, path) is None and os.path.isfile(path), "save_config enregistre la configuration en JSON")
back = m.load_config(path)
ok(isinstance(back, K.Model) and [l.__class__.__name__ for l in back.layers] == [l.__class__.__name__ for l in net.layers], "load_config recrée la même architecture")
ok([w.shape for w in back.get_weights()] == [w.shape for w in net.get_weights()], "Mêmes formes de poids (non entraînés)")
done()