"""Advanced imputation wrappers using KNN and iterative methods."""
from typing import Optional
import numpy as np
import pandas as pd
from sklearn.impute import KNNImputer

class KNNImputerWrapper:
    """Wrapper around scikit-learn KNNImputer preserving column names."""
    
    def __init__(self, n_neighbors: int = 5):
        self.n_neighbors = n_neighbors
        self.imputer = KNNImputer(n_neighbors=n_neighbors)
        self.columns: Optional[list] = None

    def fit(self, df: pd.DataFrame) -> "KNNImputerWrapper":
        self.columns = df.columns.tolist()
        self.imputer.fit(df)
        return self

    def transform(self, df: pd.DataFrame) -> pd.DataFrame:
        arr = self.imputer.transform(df)
        return pd.DataFrame(arr, columns=self.columns or df.columns, index=df.index)

    def fit_transform(self, df: pd.DataFrame) -> pd.DataFrame:
        self.fit(df)
        return self.transform(df)
