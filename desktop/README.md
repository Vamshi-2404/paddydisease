# Desktop experiments

[Back to PaddyLens](../README.md)

The original Tkinter application compares ANN, CNN and ResNet101 models. The web demo can run independently.

## Windows setup

Use a full checkout. If you started with the sparse web checkout, run `git sparse-checkout disable` from the repository root to restore the dataset and checkpoints. This can download a large volume of data.

The following is a suggested Python 3.10 environment for the older Keras code. Install Python with Tcl/Tk support.

```powershell
py -3.10 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r desktop/requirements.txt
.\.venv\Scripts\python.exe desktop/PaddyDisease.py
```

With the environment activated, you can also use [run.bat](run.bat).

## Workflow

1. Choose **Upload Paddy Disease Dataset** and select the repository's `Dataset` directory.
2. Choose **Preprocess Dataset**. The original program reuses cached NumPy arrays under `model` when present. Choosing another directory alone may not refresh those arrays.
3. Run ANN, CNN and ResNet in order before opening the comparison graph. The ResNet step may download ImageNet weights even when a local checkpoint exists.
4. Use **Predict Disease from Test Image** after running ResNet and select a file from `testImages`.

The desktop prediction button uses ResNet. For the browser's CNN, follow the [export guide](../docs/development.md#rebuild-the-cnn-binary). Keep a backup of the original checkpoints before retraining.
