from __future__ import annotations

import json
import time
from pathlib import Path
from typing import Optional

import pandas as pd
import requests


# Known mappings from CSV squad names → Wikipedia article titles for club crests
SQUAD_WIKI_MAP: dict[str, str] = {
    "Barcelona": "FC Barcelona",
    "Paris S-G": "Paris Saint-Germain FC",
    "Man Utd": "Manchester United F.C.",
    "Man City": "Manchester City F.C.",
    "Wolves": "Wolverhampton Wanderers F.C.",
    "Nott'ham Forest": "Nottingham Forest F.C.",
    "West Ham": "West Ham United F.C.",
    "Atl Madrid": "Atlético Madrid",
    "Atlético": "Atlético Madrid",
    "Betis": "Real Betis",
    "Celta Vigo": "Celta de Vigo",
    "Sociedad": "Real Sociedad",
    "Leverkusen": "Bayer 04 Leverkusen",
    "Dortmund": "Borussia Dortmund",
    "M'Gladbach": "Borussia Mönchengladbach",
    "Hertha BSC": "Hertha BSC",
    "Eint Frankfurt": "Eintracht Frankfurt",
    "Köln": "1. FC Köln",
    "Mainz 05": "1. FSV Mainz 05",
    "Augsburg": "FC Augsburg",
    "Stuttgart": "VfB Stuttgart",
    "Hoffenheim": "TSG 1899 Hoffenheim",
    "Arminia": "DSC Arminia Bielefeld",
    "Sporting CP": "Sporting CP",
    "Braga": "S.C. Braga",
    "Marseille": "Olympique de Marseille",
    "Lyon": "Olympique Lyonnais",
    "Monaco": "AS Monaco FC",
    "St Etienne": "AS Saint-Étienne",
    "Strasbourg": "RC Strasbourg Alsace",
    "Clermont Foot": "Clermont Foot 63",
    "Angers": "SCO Angers",
    "Inter": "Inter Milan",
    "Milan": "AC Milan",
    "Verona": "Hellas Verona F.C.",
    "SPAL": "S.P.A.L.",
    "Spezia": "Spezia Calcio",
    "Cagliari": "Cagliari Calcio",
    "Genoa": "Genoa C.F.C.",
    "Torino": "Torino F.C.",
    "Venezia": "Venezia F.C.",
    "Ajax": "AFC Ajax",
    "PSV": "PSV Eindhoven",
    "AZ": "AZ Alkmaar",
    "Feyenoord": "Feyenoord",
    "Utrecht": "FC Utrecht",
    "Groningen": "FC Groningen",
    "Celtic": "Celtic F.C.",
    "Rangers": "Rangers F.C.",
    "Shakhtar": "FC Shakhtar Donetsk",
    "Dynamo Kyiv": "FC Dynamo Kyiv",
    "Galatasaray": "Galatasaray S.K.",
    "Fenerbahçe": "Fenerbahçe S.K.",
    "Beşiktaş": "Beşiktaş J.K.",
    "Trabzonspor": "Trabzonspor",
    "Basel": "FC Basel",
    "Young Boys": "BSC Young Boys",
    "Benfica": "S.L. Benfica",
}


def fetch_wikipedia_photo(player_name: str) -> Optional[str]:
    """Fetch photo URL from Wikipedia REST API for a player or page title."""
    try:
        url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{player_name.replace(' ', '_')}"
        response = requests.get(url, timeout=5, headers={"User-Agent": "PlayerPulse/1.0"})
        if response.status_code == 200:
            data = response.json()
            if "thumbnail" in data and "source" in data["thumbnail"]:
                return data["thumbnail"]["source"]
    except Exception:
        pass
    return None


def fetch_club_logo(squad_name: str) -> Optional[str]:
    """Fetch club crest from Wikipedia, using football-specific search terms."""
    # 1. Try explicit mapping first
    wiki_title = SQUAD_WIKI_MAP.get(squad_name, squad_name)
    result = fetch_wikipedia_photo(wiki_title)
    if result:
        return result

    # 2. If no result and title was from map, give up (mapping was our best guess)
    if wiki_title != squad_name:
        return None

    # 3. Try appending "F.C." for bare city/name entries
    result = fetch_wikipedia_photo(squad_name + " F.C.")
    if result:
        return result

    # 4. Try "FC " prefix
    result = fetch_wikipedia_photo("FC " + squad_name)
    if result:
        return result

    return None


def fetch_wikidata_career(player_name: str) -> list[dict]:
    """Fetch player career history from Wikidata SPARQL."""
    try:
        sparql_query = f"""
        SELECT ?teamLabel ?startTime ?endTime
        WHERE {{
          ?player rdfs:label "{player_name}"@en;
                  p:P54 ?teamStmt.
          ?teamStmt ps:P54 ?team.
          OPTIONAL {{ ?teamStmt pq:P580 ?startTime. }}
          OPTIONAL {{ ?teamStmt pq:P582 ?endTime. }}
          ?team rdfs:label ?teamLabel.
          FILTER (LANG(?teamLabel) = "en")
        }}
        ORDER BY DESC(?startTime)
        """
        response = requests.get(
            "https://query.wikidata.org/sparql",
            params={"query": sparql_query, "format": "json"},
            timeout=15,
            headers={"User-Agent": "PlayerPulse/1.0"},
        )
        if response.status_code == 200:
            results = response.json().get("results", {}).get("bindings", [])
            career = []
            seen = set()
            for row in results:
                try:
                    team = row.get("teamLabel", {}).get("value", "")
                    start_str = row.get("startTime", {}).get("value", "")
                    end_str = row.get("endTime", {}).get("value", "")
                    start_year = int(start_str[:4]) if start_str else None
                    end_year = int(end_str[:4]) if end_str else None
                    key = (team, start_year)
                    if team and start_year and key not in seen:
                        seen.add(key)
                        career.append({"team": team, "startYear": start_year, "endYear": end_year, "league": None})
                except (ValueError, IndexError, TypeError):
                    continue
            return career
    except Exception:
        pass
    return []


def run_enrichment(output_path: str, sample_size: int = 0, clubs_only: bool = False) -> None:
    """Load CSV, fetch enrichments per player + club logos, write JSON cache."""
    csv_path = Path(__file__).resolve().parents[1] / "Testing" / "data" / "All_Positions_Profiled.csv"
    df = pd.read_csv(csv_path)
    df["Player + Squad"] = df["Player"] + " in " + df["Squad"]

    if sample_size > 0:
        df = df.sample(n=min(sample_size, len(df)), random_state=42)

    # Load existing cache to allow resuming
    out = Path(output_path)
    enrichment_data: dict = {}
    if out.exists():
        try:
            with open(out, "r", encoding="utf-8") as f:
                enrichment_data = json.load(f)
        except Exception:
            pass

    # ── Player enrichment ────────────────────────────────────────────────────
    if clubs_only:
        print("Skipping player enrichment (--clubs-only mode)")
    else:
      total = len(df)
      new_count = 0

    for idx, (_, row) in enumerate(df.iterrows() if not clubs_only else [], 1):
        player_key = row["Player + Squad"]
        player_name = row["Player"]

        if player_key in enrichment_data:
            print(f"[{idx}/{total}] Skipping {player_name} (cached)")
            continue

        print(f"[{idx}/{total}] Enriching {player_name}...", end=" ", flush=True)
        photo_url = fetch_wikipedia_photo(player_name)
        career = fetch_wikidata_career(player_name)
        enrichment_data[player_key] = {
            "photoUrl": photo_url,
            "careerHistory": career if career else None,
        }
        new_count += 1
        print(f"photo={'ok' if photo_url else '--'}, career={len(career)} clubs")

        if new_count % 50 == 0:
            out.parent.mkdir(parents=True, exist_ok=True)
            with open(out, "w", encoding="utf-8") as f:
                json.dump(enrichment_data, f, indent=2, ensure_ascii=False)

        time.sleep(0.5)

    # ── Club logo enrichment ─────────────────────────────────────────────────
    # Always re-fetch clubs that are in the mapping (they may have been wrong before)
    club_logos: dict = enrichment_data.get("_clubs", {})
    all_squads = sorted(df["Squad"].dropna().unique().tolist())
    remapped = {c for c in all_squads if c in SQUAD_WIKI_MAP}
    missing_clubs = [c for c in all_squads if c not in club_logos or c in remapped]

    if missing_clubs:
        print(f"\nFetching logos for {len(missing_clubs)} clubs...")
        for idx, club in enumerate(missing_clubs, 1):
            print(f"  [{idx}/{len(missing_clubs)}] {club}...", end=" ", flush=True)
            logo_url = fetch_club_logo(club)
            club_logos[club] = logo_url
            print("ok" if logo_url else "--")
            time.sleep(0.3)
        enrichment_data["_clubs"] = club_logos
    else:
        print("\nAll club logos already cached.")

    out.parent.mkdir(parents=True, exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(enrichment_data, f, indent=2, ensure_ascii=False)

    print(f"\nDone. {len(enrichment_data) - 1} players + {len(club_logos)} clubs cached -> {output_path}")
