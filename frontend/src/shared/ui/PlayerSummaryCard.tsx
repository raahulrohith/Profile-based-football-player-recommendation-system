import type { PlayerSummary } from "../types/app";

interface PlayerSummaryCardProps {
  player: PlayerSummary;
}

export function PlayerSummaryCard({ player }: PlayerSummaryCardProps) {
  return (
    <section className="summary-card">
      <div className="summary-card__heading">
        <p className="page-kicker">Player profile</p>
        <h3>{player.name}</h3>
      </div>

      <dl className="summary-grid">
        <div>
          <dt>Team</dt>
          <dd>{player.team}</dd>
        </div>
        <div>
          <dt>Profile</dt>
          <dd>{player.profile}</dd>
        </div>
        <div>
          <dt>Age</dt>
          <dd>{player.age}</dd>
        </div>
        <div>
          <dt>League</dt>
          <dd>{player.league}</dd>
        </div>
        <div>
          <dt>Nation</dt>
          <dd>{player.nation}</dd>
        </div>
        <div>
          <dt>Position</dt>
          <dd>{player.position}</dd>
        </div>
      </dl>
    </section>
  );
}
