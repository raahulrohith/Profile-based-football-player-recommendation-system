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


def get_player_stat_axes(dataframe, player_name):
    frame = prepare_plot_features(dataframe)
    player_row = frame.loc[frame["Player + Squad"] == player_name].iloc[0]
    position = player_row["Pos"].split(",")[0]
    stats = POSITION_STATS[position]
    position_frame = frame[frame["Pos"].str.split(",").str[0] == position]

    metrics = []
    for stat_name in stats:
        stat_values = position_frame[stat_name].fillna(0)
        minimum = round(float(stat_values.quantile(0.05)), 2)
        maximum = round(float(stat_values.quantile(0.95)), 2)
        if maximum <= minimum:
            maximum = round(float(stat_values.max()), 2) + 0.01
        position_average = round(float(stat_values.mean()), 2)
        player_value = round(float(player_row[stat_name]), 2)

        metrics.append(
            {
                "label": stat_name,
                "value": player_value,
                "positionAverage": position_average,
                "vsAverage": round(player_value - position_average, 2),
                "min": minimum,
                "max": maximum,
            }
        )

    return {
        "player": player_name,
        "position": position,
        "metrics": metrics,
    }


def get_comparison_stat_axes(dataframe, reference_player, comparison_player):
    reference_chart = get_player_stat_axes(dataframe, reference_player)
    comparison_chart = get_player_stat_axes(dataframe, comparison_player)
    comparison_metrics = {metric["label"]: metric for metric in comparison_chart["metrics"]}

    metrics = []
    for metric in reference_chart["metrics"]:
        comparison_metric = comparison_metrics[metric["label"]]
        metrics.append(
            {
                "label": metric["label"],
                "reference": metric["value"],
                "comparison": comparison_metric["value"],
                "positionAverage": metric["positionAverage"],
                "referenceVsAverage": metric["vsAverage"],
                "comparisonVsAverage": comparison_metric["vsAverage"],
                "min": metric["min"],
                "max": metric["max"],
            }
        )

    return {
        "referencePlayer": reference_player,
        "comparisonPlayer": comparison_player,
        "position": reference_chart["position"],
        "metrics": metrics,
    }
