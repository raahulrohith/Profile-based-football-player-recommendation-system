import unittest
from pathlib import Path
import sys

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from player_matcher.features import prepare_plot_features, scale_stat_columns_per_90


class FeatureEngineeringTests(unittest.TestCase):
    def test_scale_stat_columns_per_90_converts_numeric_stats(self):
        dataframe = pd.DataFrame(
            [
                {
                    "Player": "Player A",
                    "Nation": "Country",
                    "Age": 24,
                    "Pos": "MF",
                    "Role": "Role",
                    "Squad": "Club",
                    "League": "League",
                    "Born": 2000,
                    "MP_Playing": 10,
                    "Starts_Playing": 8,
                    "Min_Playing": 900,
                    "Gls": 5,
                    "Ast": 2,
                    "Profile": "Creative Midfielder",
                }
            ]
        )

        scaled = scale_stat_columns_per_90(dataframe)

        self.assertEqual(scaled.loc[0, "Gls"], 0.5)
        self.assertEqual(scaled.loc[0, "Ast"], 0.2)

    def test_prepare_plot_features_adds_complete_passes_percentage(self):
        dataframe = pd.DataFrame(
            [
                {
                    "Player": "Player A",
                    "Squad": "Club",
                    "Gls": 5,
                    "Ast": 2,
                    "KP": 11,
                    "Int": 8,
                    "PrgC_Progression": 20,
                    "PrgP_Progression": 31,
                    "Tkl_Tackles": 12,
                    "npxG_Expected": 4.5,
                    "xAG_Expected": 3.2,
                    "SCA_SCA": 21,
                    "Att_Total": 100,
                    "Cmp_Total": 80,
                    "Recov": 10,
                    "Clr": 5,
                    "Succ_Take": 7,
                    "G+A": 7,
                    "Won_Aerial": 4,
                    "Crs": 6,
                    "PasLonCmp": 9,
                    "xG_Expected": 5.1,
                    "Att Pen_Touches": 14,
                    "PKwon": 1,
                    "G/Sh": 0.2,
                    "PK": 1,
                    "Sh_Blocks": 2,
                    "Pass_Blocks": 3,
                    "Pos": "MF",
                }
            ]
        )

        prepared = prepare_plot_features(dataframe)

        self.assertIn("Complete Passes %", prepared.columns)
        self.assertEqual(prepared.loc[0, "Complete Passes %"], 80)


if __name__ == "__main__":
    unittest.main()
