"""Reproducibility helper for seed management."""
import os
import random
import numpy as np

def seed_everything(seed: int = 42) -> None:
    """Sets random seed across standard library, numpy, and environment.
    
    Args:
        seed: Integer seed value.
    """
    random.seed(seed)
    os.environ["PYTHONHASHSEED"] = str(seed)
    np.random.seed(seed)
    try:
        import tensorflow as tf
        tf.random.set_seed(seed)
    except ImportError:
        pass
    try:
        import torch
        torch.manual_seed(seed)
    except ImportError:
        pass
