import numpy as np
import pandas as pd

from .config import DETAIL_COLUMNS, NON_STAT_COLUMNS


def add_player_squad_column(dataframe):
    frame = dataframe.copy()
    frame["Player + Squad"] = frame["Player"] + " in " + frame["Squad"]
    return frame


def scale_stat_columns_per_90(dataframe):
    frame = dataframe.copy()
    statistics = list(frame.columns)[11:-1]
    statistics_to_scale = [col for col in statistics if col not in ["Pos", "Squad", "Profile", "Role"]]

    frame[statistics_to_scale] = (
        frame[statistics_to_scale]
        .astype(float)
        .div(frame["Min_Playing"].astype(float), axis=0)
        .mul(90.0)
        .round(3)
    )
    return frame


def build_pca_feature_frame(dataframe):
    frame = dataframe.copy().fillna(0)
    return frame.drop(columns=NON_STAT_COLUMNS)


def build_embedding_frame(dataframe, transformed_features):
    frame = dataframe[DETAIL_COLUMNS].copy()

    for index in range(transformed_features.shape[1]):
        frame[f"x{index + 1}"] = transformed_features[:, index]

    frame["FW"] = 0
    frame["MF"] = 0
    frame["DF"] = 0

    for row_index in range(len(frame)):
        positions = frame.loc[row_index, "Pos"].split(",")
        if len(positions) == 1:
            frame.loc[row_index, positions[0]] = 3
            continue

        for position_index, position in enumerate(positions):
            frame.loc[row_index, position] = 3 - position_index - 1

    frame["Player + Squad"] = frame["Player"] + " in " + frame["Squad"]
    return frame


def prepare_plot_features(dataframe):
    frame = add_player_squad_column(dataframe)
    frame["Non-PK Goals"] = frame["Gls"] - frame["PK"]
    frame["npxG+xAG"] = frame["npxG_Expected"] + frame["xAG_Expected"]
    frame["Pass Completion %"] = np.where(
        frame["Att_Total"].fillna(0) > 0,
        100 * frame["Cmp_Total"].fillna(0) / frame["Att_Total"],
        0,
    )
    frame["Blk"] = frame["Sh_Blocks"] + frame["Pass_Blocks"]
    frame.rename(
        columns={
            "Gls": "Goals",
            "Ast": "Assists",
            "KP": "Key Passes",
            "Int": "Interceptions",
            "PrgC_Progression": "Progressive Carries",
            "PrgP_Progression": "Progressive Passes",
            "Tkl_Tackles": "Tackles",
            "npxG_Expected": "npxG",
            "xAG_Expected": "xAG",
            "SCA_SCA": "Shot Creating Actions",
            "Att_Total": "Passes Attempted",
            "Recov": "Recoveries",
            "Clr": "Clearances",
            "Succ_Take": "Successful Take-ons",
            "G+A": "Goals & Assists",
            "Won_Aerial": "Aerial Duals Won",
            "Crs": "Crosses",
            "PasLonCmp": "Long Passes",
            "Pass Completion %": "Complete Passes %",
            "xG_Expected": "Expected Goals",
            "Att Pen_Touches": "Attempts in Penalty Area",
            "PKwon": "Penalties Won",
            "G/Sh": "Goals per Shot",
        },
        inplace=True,
    )
    return frame
