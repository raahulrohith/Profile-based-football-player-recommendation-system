from __future__ import annotations

from functools import lru_cache

import numpy as np
import pandas as pd

from .data import load_model_data
from .features import add_player_squad_column, scale_stat_columns_per_90


class PlayerMatcherService:
    def __init__(self, dataset_path=None):
        self.dataset_path = dataset_path
        self._stats_data = None
        self._all_data = None

    @property
    def stats_data(self):
        if self._stats_data is None:
            data = load_model_data(self.dataset_path) if self.dataset_path else load_model_data()
            scaled = scale_stat_columns_per_90(data)
            self._stats_data = add_player_squad_column(scaled)
        return self._stats_data

    @property
    def all_data(self):
        if self._all_data is None:
            self._all_data = self.stats_data.copy()
        return self._all_data

    def top_ten(self, player_with_squad):
        player_profile = self.all_data.loc[self.all_data["Player + Squad"] == player_with_squad, "Profile"].iloc[0]
        same_profile = self.all_data[self.all_data["Profile"] == player_profile].reset_index(drop=True)
        numeric_features = same_profile.select_dtypes(include=["number"]).fillna(0)
        player_index = same_profile[same_profile["Player + Squad"] == player_with_squad].index[0]
        reference_vector = numeric_features.iloc[player_index].to_numpy(dtype=float)
        deltas = numeric_features.to_numpy(dtype=float) - reference_vector
        distances = np.linalg.norm(deltas, axis=1)
        closest_indices = distances.argsort()[1:11]
        return same_profile.iloc[closest_indices]["Player + Squad"].tolist()

    def recommend_players_by_criteria(self, profile_type, age_limit, teams=None, num_players=10):
        eligible_players = self.all_data[
            (self.all_data["Profile"] == profile_type) & (self.all_data["Age"] <= age_limit)
        ].copy()

        if teams:
            eligible_players = eligible_players[eligible_players["Squad"].isin(teams)].copy()

        if eligible_players.empty:
            return []

        numeric_columns = eligible_players.select_dtypes(include=["number"]).columns.tolist()
        centroid = eligible_players[numeric_columns].fillna(0).mean().to_numpy(dtype=float)
        feature_matrix = eligible_players[numeric_columns].fillna(0).to_numpy(dtype=float)
        eligible_players["Distance"] = np.linalg.norm(feature_matrix - centroid, axis=1)
        return eligible_players.sort_values(by="Distance").head(num_players)["Player + Squad"].tolist()


@lru_cache(maxsize=1)
def get_default_service():
    return PlayerMatcherService()
