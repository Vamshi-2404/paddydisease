"""Export the original Keras CNN in the order consumed by web/js/model.js."""
from pathlib import Path

import h5py
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "model/cnn_weights.hdf5"
TARGET = ROOT / "web/assets/models/leaf.bin"


def export(source, target):
    chunks = []
    with h5py.File(source, "r") as checkpoint:
        def weights(layer, *names):
            group = checkpoint["model_weights"][layer][layer]
            return [group[name + ":0"][()] for name in names]

        for i in (1, 2, 3):
            chunks.extend(weights(f"conv2d_{i}", "kernel", "bias"))
            if i > 1:
                gamma, beta, mean, variance = weights(
                    f"batch_normalization_{i - 1}",
                    "gamma", "beta", "moving_mean", "moving_variance"
                )
                scale = gamma / np.sqrt(variance + 0.001)
                chunks.extend([scale, beta - mean * scale])

        for i in (1, 2, 3):
            chunks.extend(weights(f"dense_{i}", "kernel", "bias"))

    data = np.concatenate([array.ravel() for array in chunks]).astype("<f4")
    if data.size != 82614 or not np.isfinite(data).all():
        raise ValueError("Unexpected CNN checkpoint layout or values")
    target.write_bytes(data.tobytes())


if __name__ == "__main__":
    export(SOURCE, TARGET)
