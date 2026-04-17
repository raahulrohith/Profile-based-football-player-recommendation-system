# Player Profile Match

**Profile-based football player recommendation system with PulseScore™ similarity analysis.**

Find statistically comparable players by position, league, and playing profile. Built for scouts, analysts, and recruitment teams.

---

## Features

- 🎯 **Profile-Based Search** — Filter by position, role, age, and playing style
- 📊 **Benchmark Analysis** — Select a player to find similar matches ranked by compatibility
- 📈 **Visual Comparison** — Radar charts comparing players across 6 key metrics
- ⚡ **Real-Time Search** — Instant autocomplete across 5000+ players
- 🔄 **Similarity Scoring** — PulseScore™ ranking based on statistical profile matching

---

## Quick Start

### Prerequisites
- Node.js 16+ and npm
- Python 3.10+

### Setup (5 minutes)

```bash
# Frontend
cd frontend
npm install
npm run dev  # http://localhost:5173

# Backend (new terminal)
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m backend.server  # http://127.0.0.1:8000
```

Open `http://localhost:5173` in your browser.

---

## Tech Stack

**Frontend:** React 18, TypeScript, Tailwind CSS, Vite  
**Backend:** Python, FastAPI, NumPy/SciPy  
**UI:** Dark mode, custom design system, responsive layout

---

## Project Structure

```
player-profile-match/
├── frontend/          # React TypeScript app
├── backend/           # Python FastAPI server
├── Testing/           # Player data & matching engine
├── docs/              # Documentation
└── README.md
```

---

## API Endpoints

| Endpoint | Purpose |
|----------|---------|
| `GET /api/bootstrap` | Load players and position profiles |
| `GET /api/benchmark?player={name}` | Get recommendations for a player |
| `GET /api/criteria?profile={profile}&age={age}` | Search by criteria |

---

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, testing, and contribution guidelines.

---

## Known Limitations

- Player photos use initials (no image CDN integrated yet)
- Some filters (playing style, contract status) are UI-only
- See [docs/MISSING_DATA.md](docs/MISSING_DATA.md) for full roadmap

---

## License

MIT — See [LICENSE](LICENSE)

---

**Questions?** Open an issue or reach out.

**Built by** Raahul Rohith
