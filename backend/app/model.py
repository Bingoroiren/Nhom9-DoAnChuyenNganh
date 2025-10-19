import os, pickle
from typing import Dict, Tuple
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error

DATA_DIR = os.path.join(os.getcwd(), "data")

def _ensure_dir():
    os.makedirs(DATA_DIR, exist_ok=True)

def _date_features(df: pd.DataFrame, date_col: str = "date") -> pd.DataFrame:
    d = pd.to_datetime(df[date_col], errors="coerce")
    df = df.copy()
    df["year"] = d.dt.year
    df["month"] = d.dt.month
    df["day"] = d.dt.day
    df["dow"] = d.dt.dayofweek
    return df

def _prepare_dataframe(df: pd.DataFrame):
    df = df.rename(columns={c: c.lower().strip() for c in df.columns})
    if "qty" not in df.columns and "quantity" in df.columns:
        df = df.rename(columns={"quantity": "qty"})
    if "qty" not in df.columns and "sales" in df.columns:
        df = df.rename(columns={"sales": "qty"})

    required = ["date", "product", "qty"]
    for col in required:
        if col not in df.columns:
            raise ValueError(f"Thiếu cột bắt buộc: {col}")

    for col, default in [("price", 0.0), ("promo", 0), ("weather", ""), ("holiday", 0)]:
        if col not in df.columns:
            df[col] = default

    df = _date_features(df, "date")
    y = df["qty"].astype(float)

    numeric = ["price", "promo", "holiday", "year", "month", "day", "dow"]
    categorical = ["product", "weather"]

    X = df[numeric + categorical]
    return X, y, numeric, categorical

def _build_pipeline(numeric, categorical):
    pre = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), categorical),
            ("num", "passthrough", numeric),
        ]
    )
    rf = RandomForestRegressor(
        n_estimators=200,
        random_state=42,
        n_jobs=-1,
        max_depth=None
    )
    pipe = Pipeline([("pre", pre), ("rf", rf)])
    return pipe

def train_model_for_user(user_id: str, df: pd.DataFrame):
    _ensure_dir()
    X, y, numeric, categorical = _prepare_dataframe(df)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    pipe = _build_pipeline(numeric, categorical)
    pipe.fit(X_train, y_train)

    y_pred = pipe.predict(X_test)
    from math import sqrt
    mae = mean_absolute_error(y_test, y_pred)
    rmse = sqrt((y_pred - y_test).pow(2).mean())

    model_path = os.path.join(DATA_DIR, f"{user_id}_model.pkl")
    with open(model_path, "wb") as f:
        import pickle
        pickle.dump(pipe, f)

    return {"MAE": float(mae), "RMSE": float(rmse)}

def load_model_for_user(user_id: str):
    model_path = os.path.join(DATA_DIR, f"{user_id}_model.pkl")
    if not os.path.exists(model_path):
        raise FileNotFoundError("Model not found")
    with open(model_path, "rb") as f:
        import pickle
        return pickle.load(f)

def predict_for_user(user_id: str, payload: Dict) -> float:
    mdl = load_model_for_user(user_id)
    import pandas as pd
    df = pd.DataFrame([{
        "date": payload["date"],
        "product": payload["product"],
        "price": payload.get("price", 0.0),
        "promo": payload.get("promo", 0),
        "weather": payload.get("weather", ""),
        "holiday": payload.get("holiday", 0),
        "qty": 0
    }])
    X, _, _, _ = _prepare_dataframe(df)
    yhat = mdl.predict(X)[0]
    return float(yhat)