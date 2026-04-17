# Player Profile Match

**Profile-based football player recommendation system with PulseScore™ similarity analysis.**

Find statistically comparable players by position, league, and playing profile. Built for scouts, analysts, and recruitment teams.

## Features

- 🎯 **Profile-Based Search** — Filter players by position family, specific role, age range, and playing style
- 📊 **Benchmark Analysis** — Select any player to activate PulseScore™ similarity analysis
- 📈 **Radar Comparison** — Visual profile comparison across 6 key performance metrics
- ⚡ **Real-Time Search** — Autocomplete across 1000+ players with instant results
- 🔄 **Similarity Scoring** — Cosine similarity-based player recommendations ranked by match quality
- 💾 **Statistical Insights** — Detailed metric-by-metric comparison with vs. average deltas

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS 4** with `@tailwindcss/vite` plugin
- **Vite** for fast builds
- **Radix UI** components (slider, tooltips)
- **Lucide React** icons

### Backend
- **Python 3.10+**
- **FastAPI** for REST API
- **NumPy/SciPy** for similarity computations
- **Mock data** for demo (replace with real data source)

## Quick Start

### Prerequisites
- Node.js 16+ and npm
- Python 3.10+

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173`

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows
pip install -r requirements.txt
python -m backend.server
```

Runs on `http://127.0.0.1:8000`

**API Endpoints:**
- `GET /api/bootstrap` — Load player list and position profiles
- `GET /api/benchmark?player={name}` — Get recommendations for a player
- `GET /api/criteria?profile={profile}&age={age}&team={team}` — Search by criteria

## Project Structure

```
player-profile-match/
├── frontend/               # React TypeScript app
│   ├── src/
│   │   ├── app/           # Main App component, routing
│   │   ├── features/      # Feature modules (benchmark, criteria)
│   │   ├── shared/        # Reusable components, API, types
│   │   └── styles/        # Global CSS and design tokens
│   ├── vite.config.ts
│   └── package.json
│
├── backend/               # Python FastAPI server
│   ├── backend/
│   │   ├── server.py      # FastAPI app and routes
│   │   └── data/          # Player dataset and metrics
│   ├── requirements.txt
│   └── README.md
│
└── README.md
```

## Design System

The UI uses a dark-mode professional aesthetic with custom CSS variables (`--pp-*`):

- **Base**: `#0A0E14` (darkest)
- **Card**: `#131922`
- **Accent**: `#0FB5D6` (teal)
- **Border**: `#232D3F`
- **Success**: `#4CAF50`
- **Error**: `#FF6B6B`

See `frontend/src/styles/global.css` for the full token system.

## Data & API Integration

### Current State
- **Player data**: ~5000+ player records loaded from backend
- **Metrics**: 6 core defensive/offensive metrics per player
- **Normalization**: Values normalized to 0–100 scale per metric min/max

### Known Limitations (Tracking in MISSING_DATA.md)
- Player photos use initials placeholder (no image CDN integrated)
- Similarity scores are synthetic (backend can return explicit cosine scores)
- Some filters (playing style, contract status) are UI-only, not yet wired to backend
- Career history limited to 2 rows (placeholder)

See `docs/MISSING_DATA.md` for full roadmap.

## Development

### Frontend Commands

```bash
npm run dev          # Dev server with HMR
npm run build        # Production bundle
npm run type-check   # TypeScript validation
npm run lint         # ESLint (if configured)
```

### Backend Commands

```bash
python -m backend.server        # Start dev server
python -m backend.data.loader   # Regenerate mock data
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

(Dark mode, CSS Grid, Flexbox required)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development workflow and standards.

## License

MIT — See LICENSE file

## Contact

Built by Raahul Rohith  
Questions? Open an issue on GitHub.

---

**PulseScore™** is a proprietary similarity metric combining normalized metric deltas and cosine similarity.

# Profile-based-football-player-recommendation-system
Profile-based football player recommendation system with PulseScore similarity analysis. Find comparable players by position, league, and playing profile.
