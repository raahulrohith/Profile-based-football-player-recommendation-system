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

    def top_matches(self, player_with_squad, limit=10):
        player_profile = self.all_data.loc[self.all_data["Player + Squad"] == player_with_squad, "Profile"].iloc[0]
        same_profile = self.all_data[self.all_data["Profile"] == player_profile].reset_index(drop=True)
        numeric_features = same_profile.select_dtypes(include=["number"]).fillna(0)
        player_index = same_profile[same_profile["Player + Squad"] == player_with_squad].index[0]

        feature_matrix = numeric_features.to_numpy(dtype=float)
        reference_vector = feature_matrix[player_index]
        reference_norm = np.linalg.norm(reference_vector)
        feature_norms = np.linalg.norm(feature_matrix, axis=1)
        denominators = feature_norms * reference_norm
        similarities = np.divide(
            feature_matrix @ reference_vector,
            denominators,
            out=np.zeros(len(feature_matrix), dtype=float),
            where=denominators > 0,
        )

        ranked = same_profile.copy()
        ranked["Similarity"] = similarities
        ranked = ranked.drop(index=player_index)
        ranked = ranked.sort_values(by=["Similarity", "Player + Squad"], ascending=[False, True]).head(limit)

        return [
            {
                "player": row["Player + Squad"],
                "similarityScore": int(round(max(0.0, min(1.0, float(row["Similarity"]))) * 100)),
            }
            for _, row in ranked.iterrows()
        ]

    def top_ten(self, player_with_squad):
        return [match["player"] for match in self.top_matches(player_with_squad, limit=10)]

    def recommend_players_by_criteria(
        self,
        profile_type,
        age_limit,
        teams=None,
        leagues=None,
        playing_styles=None,
        contract_statuses=None,
        num_players=10,
    ):
        eligible_players = self.all_data[
            (self.all_data["Profile"] == profile_type) & (self.all_data["Age"] <= age_limit)
        ].copy()

        if teams:
            eligible_players = eligible_players[eligible_players["Squad"].isin(teams)].copy()

        if leagues:
            eligible_players = eligible_players[eligible_players["League"].isin(leagues)].copy()

        if playing_styles:
            eligible_players = eligible_players[
                eligible_players["Profile"].apply(
                    lambda profile: _matches_any_playing_style(str(profile), playing_styles)
                )
            ].copy()

        if contract_statuses:
            contract_years = _get_contract_years_series(eligible_players)
            if contract_years is not None and contract_years.notna().any():
                mask = contract_years.apply(lambda years: _matches_any_contract_status(years, contract_statuses))
                eligible_players = eligible_players.loc[mask].copy()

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


PLAYING_STYLE_KEYWORDS = {
    "Attacking": ("attacking", "goal scoring", "poacher", "creative forward", "wingback"),
    "Defensive": ("defensive", "ball winning", "tackling", "sweeper", "cover"),
    "Balanced": ("balanced", "box to box", "complete"),
    "Creative": ("creative", "ball-playing", "inverted"),
    "Physical": ("aerial", "target", "ball winning", "complete"),
    "Technical": ("dribbler", "creative", "ball-playing", "inverted"),
}


def _matches_any_playing_style(profile: str, playing_styles: list[str]) -> bool:
    profile_lower = profile.strip().lower()
    for playing_style in playing_styles:
        keywords = PLAYING_STYLE_KEYWORDS.get(playing_style)
        if keywords and any(keyword in profile_lower for keyword in keywords):
            return True
    return False


def _get_contract_years_series(dataframe: pd.DataFrame) -> pd.Series | None:
    for column_name in ("Contract Expiry", "contractYears"):
        if column_name in dataframe.columns:
            return pd.to_numeric(dataframe[column_name], errors="coerce")
    return None


def _matches_any_contract_status(years: float, contract_statuses: list[str]) -> bool:
    if pd.isna(years):
        return False

    for contract_status in contract_statuses:
        if contract_status == "Final Year" and years <= 1:
            return True
        if contract_status == "2-3 Years" and 2 <= years <= 3:
            return True
        if contract_status == "4+ Years" and years >= 4:
            return True
    return False
