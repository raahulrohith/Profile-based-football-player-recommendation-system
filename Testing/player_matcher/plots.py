import os

import matplotlib.font_manager as font_manager
import matplotlib.pyplot as plt
from matplotlib.gridspec import GridSpec
from mplsoccer import PyPizza, Radar

from .config import FONT_PATH
from .features import prepare_plot_features


DEFENDER_STATS = [
    "Goals & Assists",
    "Clearances",
    "Interceptions",
    "Tackles",
    "Recoveries",
    "Aerial Duals Won",
    "Long Passes",
    "Progressive Passes",
    "Progressive Carries",
    "Complete Passes %",
    "Key Passes",
    "Successful Take-ons",
    "Crosses",
]
MIDFIELDER_STATS = [
    "Shot Creating Actions",
    "Passes Attempted",
    "Progressive Passes",
    "Goals & Assists",
    "Progressive Carries",
    "Complete Passes %",
    "Successful Take-ons",
    "Interceptions",
    "Tackles",
    "Expected Goals",
    "Recoveries",
    "Key Passes",
]
FORWARD_STATS = [
    "Goals & Assists",
    "Crosses",
    "Expected Goals",
    "Goals per Shot",
    "Shot Creating Actions",
    "Successful Take-ons",
    "Attempts in Penalty Area",
    "Aerial Duals Won",
    "Key Passes",
    "Progressive Carries",
    "Penalties Won",
]

POSITION_STATS = {
    "DF": DEFENDER_STATS,
    "MF": MIDFIELDER_STATS,
    "FW": FORWARD_STATS,
}

lexend_font_prop = font_manager.FontProperties(fname=FONT_PATH) if os.path.exists(FONT_PATH) else None


def player_plots(df, reference_player, players):
    playerdata = prepare_plot_features(df)
    reference_position = playerdata.loc[playerdata["Player + Squad"] == reference_player, "Pos"].values[0].split(",")[0]
    params = POSITION_STATS[reference_position]
    position_frame = playerdata[playerdata["Pos"].str.split(",").str[0] == reference_position]

    low, high = [], []
    for parameter in params:
        metric_values = position_frame[parameter].fillna(0)
        low.append(round(metric_values.quantile(0.05), 2))
        upper = round(metric_values.quantile(0.95), 2)
        high.append(upper if upper > low[-1] else round(metric_values.max(), 2) + 0.01)

    radar = Radar(params, low, high, round_int=[False] * len(params))
    figures = []

    for player_name in players:
        reference_values = list(playerdata.loc[playerdata["Player + Squad"] == reference_player, params].values[0])
        comparison_values = list(playerdata.loc[playerdata["Player + Squad"] == player_name, params].values[0])

        figure = plt.figure(figsize=(10, 8), facecolor="white")
        grid = GridSpec(2, 1, figure=figure, height_ratios=[1, 9], hspace=0.05)
        title_axis = figure.add_subplot(grid[0])
        radar_axis = figure.add_subplot(grid[1])
        radar_axis.set_facecolor("white")
        title_axis.axis("off")

        title_axis.text(
            0.01,
            0.5,
            reference_player,
            fontsize=12,
            color="#2E8B57",
            fontproperties=lexend_font_prop,
            transform=title_axis.transAxes,
        )
        title_axis.text(
            0.99,
            0.5,
            player_name,
            fontsize=12,
            color="#4169E1",
            ha="right",
            fontproperties=lexend_font_prop,
            transform=title_axis.transAxes,
        )

        radar.setup_axis(ax=radar_axis)
        radar.draw_circles(ax=radar_axis, facecolor="#f5f7fb", edgecolor="#d9e1ec", alpha=0.8)
        radar.draw_radar_compare(
            reference_values,
            comparison_values,
            ax=radar_axis,
            kwargs_radar={"facecolor": "#2E8B57", "alpha": 0.45, "edgecolor": "#2E8B57", "linewidth": 2},
            kwargs_compare={"facecolor": "#4169E1", "alpha": 0.45, "edgecolor": "#4169E1", "linewidth": 2},
        )
        radar.draw_range_labels(ax=radar_axis, fontsize=9, fontproperties=lexend_font_prop, color="#657289")
        radar.draw_param_labels(ax=radar_axis, fontsize=10, fontproperties=lexend_font_prop, color="#1f2937")
        figures.append(figure)

    return figures


def criteria_plots(df, players):
    playerdata = prepare_plot_features(df)
    figures = []

    for player_name in players:
        player_data = playerdata.loc[playerdata["Player + Squad"] == player_name].iloc[0]
        player_position = player_data["Pos"].split(",")[0]
        params = POSITION_STATS[player_position]
        values = [player_data[param] for param in params]

        pizza = PyPizza(
            params=params,
            background_color="#ffffff",
            straight_line_color="#d9e1ec",
            straight_line_lw=1,
            last_circle_lw=1,
            other_circle_lw=1,
            other_circle_ls="-.",
        )
        figure, _ = pizza.make_pizza(
            values,
            figsize=(8, 8),
            color_blank_space="same",
            blank_alpha=0.25,
            slice_colors=["#4169E1"] * len(params),
            value_colors=["#111827"] * len(params),
            value_bck_colors=["#edf2ff"] * len(params),
            kwargs_slices=dict(edgecolor="#ffffff", linewidth=2),
            kwargs_params=dict(color="#1f2937", fontsize=10, fontproperties=lexend_font_prop),
            kwargs_values=dict(
                color="#111827",
                fontsize=9,
                fontproperties=lexend_font_prop,
                bbox=dict(facecolor="#edf2ff", edgecolor="none", boxstyle="round,pad=0.2"),
            ),
        )
        figure.patch.set_facecolor("white")
        figure.text(0.5, 0.97, player_name, ha="center", fontsize=14, fontproperties=lexend_font_prop, color="#111827")
        figures.append(figure)

    return figures
