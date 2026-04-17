import pandas as pd

from .config import DATASET_PATH, MIN_PLAYING_MINUTES


def load_raw_data(dataset_path=DATASET_PATH):
    return pd.read_csv(dataset_path)


def load_app_data(dataset_path=DATASET_PATH):
    data = load_raw_data(dataset_path)
    data["Player + Squad"] = data["Player"] + " in " + data["Squad"]
    return data


def load_model_data(dataset_path=DATASET_PATH, min_minutes=MIN_PLAYING_MINUTES):
    data = load_raw_data(dataset_path)
    return data.loc[data["Min_Playing"] >= min_minutes].reset_index(drop=True)
