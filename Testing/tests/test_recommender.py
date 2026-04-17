import unittest
from pathlib import Path
import sys

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from player_matcher.recommender import PlayerMatcherService


class StubPlayerMatcherService(PlayerMatcherService):
    def __init__(self, all_data):
        super().__init__()
        self._all_data = all_data
        self._stats_data = pd.DataFrame()


class RecommenderTests(unittest.TestCase):
    def setUp(self):
        self.all_data = pd.DataFrame(
            [
                {
                    "Player": "Player A",
                    "Nation": "Country",
                    "Pos": "MF",
                    "Age": 22,
                    "Born": 2002,
                    "Squad": "Club A",
                    "Profile": "Creative Midfielder",
                    "Role": "Role",
                    "League": "League",
                    "x1": 0.0,
                    "x2": 0.0,
                    "FW": 0,
                    "MF": 3,
                    "DF": 0,
                    "Player + Squad": "Player A in Club A",
                    "Cluster": 0,
                },
                {
                    "Player": "Player B",
                    "Nation": "Country",
                    "Pos": "MF",
                    "Age": 24,
                    "Born": 2000,
                    "Squad": "Club B",
                    "Profile": "Creative Midfielder",
                    "Role": "Role",
                    "League": "League",
                    "x1": 0.1,
                    "x2": 0.1,
                    "FW": 0,
                    "MF": 3,
                    "DF": 0,
                    "Player + Squad": "Player B in Club B",
                    "Cluster": 0,
                },
                {
                    "Player": "Player C",
                    "Nation": "Country",
                    "Pos": "MF",
                    "Age": 29,
                    "Born": 1995,
                    "Squad": "Club C",
                    "Profile": "Creative Midfielder",
                    "Role": "Role",
                    "League": "League",
                    "x1": 1.5,
                    "x2": 1.5,
                    "FW": 0,
                    "MF": 3,
                    "DF": 0,
                    "Player + Squad": "Player C in Club C",
                    "Cluster": 1,
                },
            ]
        )
        self.service = StubPlayerMatcherService(self.all_data)

    def test_top_ten_returns_closest_players_in_same_profile(self):
        results = self.service.top_ten("Player A in Club A")
        self.assertEqual(results[0], "Player B in Club B")

    def test_recommend_players_by_criteria_respects_age_and_team_filters(self):
        results = self.service.recommend_players_by_criteria(
            "Creative Midfielder", age_limit=25, teams=["Club B"], num_players=5
        )
        self.assertEqual(results, ["Player B in Club B"])


if __name__ == "__main__":
    unittest.main()
