from __future__ import annotations

from functools import lru_cache
from pathlib import Path
import sys

import pandas as pd


TESTING_DIR = Path(__file__).resolve().parents[1] / "Testing"
if str(TESTING_DIR) not in sys.path:
    sys.path.insert(0, str(TESTING_DIR))

from player_matcher.chart_data import get_comparison_stat_axes, get_player_stat_axes
from player_matcher.config import POSITION_PROFILES
from player_matcher.data import load_app_data
from player_matcher.recommender import PlayerMatcherService

from .contracts import PlayerSummary


class PlayerRepository:
    def __init__(self) -> None:
        self._service = PlayerMatcherService()
        self._stats_data = load_app_data()

    @property
    def stats_data(self) -> pd.DataFrame:
        return self._stats_data

    def list_player_names(self) -> list[str]:
        return sorted(self.stats_data["Player + Squad"].dropna().unique().tolist())

    def list_teams(self) -> list[str]:
        return sorted(self.stats_data["Squad"].dropna().unique().tolist())

    def get_position_profiles(self) -> dict[str, list[str]]:
        return POSITION_PROFILES

    def get_player_summary(self, player_name: str) -> PlayerSummary:
        row = self.stats_data.loc[self.stats_data["Player + Squad"] == player_name].iloc[0]
        return PlayerSummary(
            name=player_name,
            team=row["Squad"],
            profile=row["Profile"],
            age=int(row["Age"]),
            league=row["League"],
            nation=row["Nation"],
            position=row["Pos"].split(",")[0],
        )

    def get_benchmark_results(self, player_name: str, limit: int = 10) -> dict[str, object]:
        recommendations = []
        for match_name in self._service.top_ten(player_name)[:limit]:
            recommendations.append(
                {
                    "summary": self.get_player_summary(match_name).to_dict(),
                    "chart": get_comparison_stat_axes(self.stats_data, player_name, match_name),
                }
            )

        return {
            "selectedPlayer": self.get_player_summary(player_name).to_dict(),
            "recommendations": recommendations,
        }

    def get_criteria_results(
        self,
        profile: str,
        age_limit: int,
        teams: list[str] | None = None,
        limit: int = 10,
    ) -> dict[str, object]:
        players = self._service.recommend_players_by_criteria(profile, age_limit, teams, limit)
        results = []
        for player_name in players:
            results.append(
                {
                    "summary": self.get_player_summary(player_name).to_dict(),
                    "chart": get_player_stat_axes(self.stats_data, player_name),
                }
            )

        return {
            "filters": {
                "profile": profile,
                "ageLimit": age_limit,
                "teams": teams or [],
            },
            "results": results,
        }


@lru_cache(maxsize=1)
def get_repository() -> PlayerRepository:
    return PlayerRepository()
