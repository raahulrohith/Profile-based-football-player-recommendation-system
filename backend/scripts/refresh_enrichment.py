"""CLI to refresh player enrichment cache. Run from repo root:
  backend\\venv\\Scripts\\python.exe backend\\scripts\\refresh_enrichment.py [--sample N]
"""
import argparse
import sys
from pathlib import Path

backend_path = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(backend_path))

from enrichment import run_enrichment


def main():
    parser = argparse.ArgumentParser(description="Refresh player enrichment cache")
    parser.add_argument("--sample", type=int, default=0, help="Only enrich N players (0 = all)")
    parser.add_argument("--clubs-only", action="store_true", help="Skip players, only refresh club logos")
    args = parser.parse_args()
    output_path = backend_path / "player_enrichment.json"
    run_enrichment(str(output_path), sample_size=args.sample, clubs_only=args.clubs_only)


if __name__ == "__main__":
    main()
