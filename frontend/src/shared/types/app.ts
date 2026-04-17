export type AppView = "benchmark" | "criteria";

export interface PlayerSummary {
  name: string;
  team: string;
  profile: string;
  age: number;
  league: string;
  nation: string;
  position: string;
}

export interface ComparisonMetric {
  label: string;
  reference: number;
  comparison: number;
  min: number;
  max: number;
}

export interface SoloMetric {
  label: string;
  value: number;
  min: number;
  max: number;
}

export interface ComparisonChart {
  referencePlayer: string;
  comparisonPlayer: string;
  position: string;
  metrics: ComparisonMetric[];
}

export interface SoloChart {
  player: string;
  position: string;
  metrics: SoloMetric[];
}

export interface BenchmarkRecommendation {
  summary: PlayerSummary;
  chart: ComparisonChart;
}

export interface BenchmarkResult {
  selectedPlayer: PlayerSummary;
  recommendations: BenchmarkRecommendation[];
}

export interface CriteriaRecommendation {
  summary: PlayerSummary;
  chart: SoloChart;
}

export interface CriteriaResult {
  filters: {
    profile: string;
    ageLimit: number;
    teams: string[];
  };
  results: CriteriaRecommendation[];
}

export interface AppBootstrap {
  players: string[];
  teams: string[];
  positionProfiles: Record<string, string[]>;
}
