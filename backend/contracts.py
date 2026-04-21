from dataclasses import asdict, dataclass
from typing import Any, Optional


@dataclass(frozen=True)
class CareerHistoryEntry:
    startYear: int
    endYear: Optional[int]
    team: str
    league: str


@dataclass(frozen=True)
class PlayerSummary:
    name: str
    team: str
    profile: str
    age: int
    league: str
    nation: str
    position: str
    height: Optional[int] = None
    weight: Optional[int] = None
    foot: Optional[str] = None
    jerseyNumber: Optional[int] = None
    caps: Optional[int] = None
    marketValue: Optional[float] = None
    contractYears: Optional[int] = None
    photoUrl: Optional[str] = None
    clubLogoUrl: Optional[str] = None
    careerHistory: Optional[list[CareerHistoryEntry]] = None

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)
