from __future__ import annotations

from functools import lru_cache
import json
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

from .contracts import CareerHistoryEntry, PlayerSummary


class PlayerRepository:
    def __init__(self) -> None:
        self._service = PlayerMatcherService()
        self._stats_data = load_app_data()
        self._enrichment = self._load_enrichment()

    def _load_enrichment(self) -> dict:
        path = Path(__file__).resolve().parent / "player_enrichment.json"
        if path.exists():
            try:
                with open(path, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                pass
        return {}

    @property
    def _club_logos(self) -> dict:
        return self._enrichment.get("_clubs", {})

    @property
    def stats_data(self) -> pd.DataFrame:
        return self._stats_data

    def list_player_names(self) -> list[str]:
        return sorted(self.stats_data["Player + Squad"].dropna().unique().tolist())

    def list_teams(self) -> list[str]:
        return sorted(self.stats_data["Squad"].dropna().unique().tolist())

    def list_leagues(self) -> list[str]:
        return sorted(self.stats_data["League"].dropna().unique().tolist())

    def get_position_profiles(self) -> dict[str, list[str]]:
        return POSITION_PROFILES

    def get_player_summary(self, player_name: str) -> PlayerSummary:
        row = self.stats_data.loc[self.stats_data["Player + Squad"] == player_name].iloc[0]

        # Helper to safely get optional fields
        def safe_int(val):
            try:
                return int(val) if val and str(val).strip() != "" else None
            except (ValueError, TypeError):
                return None

        def safe_float(val):
            try:
                return float(val) if val and str(val).strip() != "" else None
            except (ValueError, TypeError):
                return None

        def safe_str(val):
            return str(val).strip() if val and str(val).strip() else None

        enriched = self._enrichment.get(player_name, {})
        photo_url = enriched.get("photoUrl")
        club_logo_url = self._club_logos.get(row["Squad"])
        career_data = enriched.get("careerHistory")
        career_history = None
        if career_data:
            career_history = [
                CareerHistoryEntry(
                    team=entry["team"],
                    startYear=entry["startYear"],
                    endYear=entry["endYear"],
                    league=entry["league"],
                )
                for entry in career_data
            ]

        return PlayerSummary(
            name=player_name,
            team=row["Squad"],
            profile=row["Profile"],
            age=int(row["Age"]),
            league=row["League"],
            nation=row["Nation"],
            position=row["Pos"].split(",")[0],
            height=safe_int(row.get("Height (cm)")),
            weight=safe_int(row.get("Weight (kg)")),
            foot=safe_str(row.get("Foot")),
            jerseyNumber=safe_int(row.get("Jersey Number")),
            caps=safe_int(row.get("Int. Caps")),
            marketValue=safe_float(row.get("Market Value (€M)")),
            contractYears=safe_int(row.get("Contract Expiry")),
            photoUrl=photo_url,
            clubLogoUrl=club_logo_url,
            careerHistory=career_history,
        )

    def get_benchmark_results(self, player_name: str, limit: int = 10) -> dict[str, object]:
        recommendations = []
        for match in self._service.top_matches(player_name, limit):
            match_name = match["player"]
            recommendations.append(
                {
                    "summary": self.get_player_summary(match_name).to_dict(),
                    "chart": get_comparison_stat_axes(self.stats_data, player_name, match_name),
                    "similarityScore": match["similarityScore"],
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
        leagues: list[str] | None = None,
        playing_styles: list[str] | None = None,
        contract_statuses: list[str] | None = None,
        limit: int = 10,
    ) -> dict[str, object]:
        players = self._service.recommend_players_by_criteria(
            profile,
            age_limit,
            teams=teams,
            leagues=leagues,
            playing_styles=playing_styles,
            contract_statuses=contract_statuses,
            num_players=limit,
        )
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
                "leagues": leagues or [],
                "playingStyles": playing_styles or [],
                "contractStatus": contract_statuses or [],
            },
            "results": results,
        }


@lru_cache(maxsize=1)
def get_repository() -> PlayerRepository:
    return PlayerRepository()
