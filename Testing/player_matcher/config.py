import os


BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")
ASSETS_DIR = os.path.join(BASE_DIR, "assets")

DATASET_PATH = os.path.join(DATA_DIR, "All_Positions_Profiled.csv")
PLAYER_STATS_PATH = os.path.join(DATA_DIR, "player_stats.csv")
FONT_PATH = os.path.join(ASSETS_DIR, "fonts", "Lexend-VariableFont_wght.ttf")
STYLE_PATH = os.path.join(ASSETS_DIR, "style.css")
PCA_PIPELINE_PATH = os.path.join(ARTIFACTS_DIR, "pca_pipeline.joblib")
SOM_PATH = os.path.join(ARTIFACTS_DIR, "trained_som.joblib")

MIN_PLAYING_MINUTES = 450
PCA_VARIANCE_RATIO = 0.98
PCA_RANDOM_STATE = 40
SOM_GRID_SIZE = (3, 4)
SOM_RANDOM_SEED = 10
SOM_ITERATIONS = 500
SOM_SIGMA_VALUES = [0.5, 1.0, 1.5, 2.0]
SOM_LEARNING_RATE_VALUES = [0.1, 0.5, 0.7, 1.0]

NON_STAT_COLUMNS = [
    "Player",
    "Nation",
    "Pos",
    "Age",
    "Born",
    "Squad",
    "MP_Playing",
    "Profile",
    "Role",
    "League",
]

DETAIL_COLUMNS = [
    "Player",
    "Nation",
    "Pos",
    "Age",
    "Born",
    "Squad",
    "Profile",
    "Role",
    "League",
]

POSITION_PROFILES = {
    "Striker": ["Complete Striker", "Creative Forward", "Poacher", "Target Man"],
    "Winger": ["Creative Winger", "Dribbler Winger", "Goal Scoring Winger", "Width Holder Winger"],
    "Midfielder": [
        "Attacking Midfielder",
        "Ball Winning Midfielder",
        "Box to Box Midfielder",
        "Creative Midfielder",
        "Defensive Midfielder",
    ],
    "Centerback": ["Aerial Dominator", "Ball-Playing Defender", "Sweeper/Cover Defender", "Tackling Expert"],
    "Fullback": ["Attacking Fullback", "Balanced Fullback", "Defensive Fullback", "Inverted Fullback", "Wingback"],
}
