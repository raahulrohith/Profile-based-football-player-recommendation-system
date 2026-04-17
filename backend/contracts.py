from dataclasses import asdict, dataclass
from typing import Any


@dataclass(frozen=True)
class PlayerSummary:
    name: str
    team: str
    profile: str
    age: int
    league: str
    nation: str
    position: str

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)
