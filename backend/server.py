from __future__ import annotations

import json
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

from .repository import get_repository


class ApiHandler(BaseHTTPRequestHandler):
    server_version = "PlayerMatcherDraft/0.1"

    def do_GET(self) -> None:  # noqa: N802
        try:
            parsed_url = urlparse(self.path)
            if parsed_url.path == "/api/bootstrap":
                self._respond(
                    {
                        "players": self.repository.list_player_names(),
                        "teams": self.repository.list_teams(),
                        "leagues": self.repository.list_leagues(),
                        "positionProfiles": self.repository.get_position_profiles(),
                    }
                )
                return

            if parsed_url.path == "/api/benchmark":
                player_name = self._required_param(parsed_url.query, "player")
                self._respond(self.repository.get_benchmark_results(player_name))
                return

            if parsed_url.path == "/api/criteria":
                query = parse_qs(parsed_url.query)
                profile = self._required_query_value(query, "profile")
                age_limit = int(self._required_query_value(query, "age"))
                teams = [team for team in query.get("team", []) if team]
                leagues = [league for league in query.get("league", []) if league]
                playing_styles = [style for style in query.get("playingStyle", []) if style]
                contract_statuses = [status for status in query.get("contractStatus", []) if status]
                self._respond(
                    self.repository.get_criteria_results(
                        profile,
                        age_limit,
                        teams or None,
                        leagues or None,
                        playing_styles or None,
                        contract_statuses or None,
                    )
                )
                return

            self._respond({"error": "Route not found"}, HTTPStatus.NOT_FOUND)
        except IndexError:
            self._respond({"error": "Player not found"}, HTTPStatus.NOT_FOUND)
        except ValueError as error:
            self._respond({"error": str(error)}, HTTPStatus.BAD_REQUEST)
        except Exception as error:  # pragma: no cover - defensive path
            self._respond({"error": str(error)}, HTTPStatus.INTERNAL_SERVER_ERROR)

    @property
    def repository(self):
        return get_repository()

    def _required_param(self, query_string: str, key: str) -> str:
        return self._required_query_value(parse_qs(query_string), key)

    def _required_query_value(self, query: dict[str, list[str]], key: str) -> str:
        value = query.get(key, [""])[0]
        if not value:
            raise ValueError(f"Missing required query parameter: {key}")
        return value

    def _respond(self, payload: dict[str, object], status: HTTPStatus = HTTPStatus.OK) -> None:
        response_body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(response_body)))
        self.end_headers()
        self.wfile.write(response_body)


def run(host: str = "127.0.0.1", port: int = 8000) -> None:
    server = ThreadingHTTPServer((host, port), ApiHandler)
    print(f"Player matcher draft API running on http://{host}:{port}")
    server.serve_forever()


if __name__ == "__main__":
    run()
