from .config import POSITION_PROFILES

__all__ = [
    "POSITION_PROFILES",
    "PlayerMatcherService",
    "criteria_plots",
    "get_default_service",
    "player_plots",
    "recommend_players_by_criteria",
    "top_ten",
]


def __getattr__(name):
    if name in {"PlayerMatcherService", "get_default_service"}:
        from .recommender import PlayerMatcherService, get_default_service

        return {"PlayerMatcherService": PlayerMatcherService, "get_default_service": get_default_service}[name]

    if name in {"top_ten", "recommend_players_by_criteria"}:
        from .recommender import get_default_service

        service = get_default_service()
        return {
            "top_ten": service.top_ten,
            "recommend_players_by_criteria": service.recommend_players_by_criteria,
        }[name]

    if name in {"player_plots", "criteria_plots"}:
        from .plots import criteria_plots, player_plots

        return {"player_plots": player_plots, "criteria_plots": criteria_plots}[name]

    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
