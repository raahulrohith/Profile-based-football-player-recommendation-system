export type AppView = "benchmark" | "criteria";

export interface CareerHistoryEntry {
  startYear: number;
  endYear: number | null;
  team: string;
  league: string;
}

export interface PlayerSummary {
  name: string;
  team: string;
  profile: string;
  age: number;
  league: string;
  nation: string;
  position: string;
  height?: number;
  weight?: number;
  foot?: "Right" | "Left" | "Both";
  jerseyNumber?: number;
  caps?: number;
  marketValue?: number;
  contractYears?: number;
  photoUrl?: string;
  clubLogoUrl?: string;
  careerHistory?: CareerHistoryEntry[];
}

export interface ComparisonMetric {
  label: string;
  reference: number;
  comparison: number;
  positionAverage?: number;
  referenceVsAverage?: number;
  comparisonVsAverage?: number;
  min: number;
  max: number;
}

export interface SoloMetric {
  label: string;
  value: number;
  positionAverage?: number;
  vsAverage?: number;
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
  similarityScore?: number;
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
    leagues: string[];
    playingStyles: string[];
    contractStatus: string[];
  };
  results: CriteriaRecommendation[];
}

export interface AppBootstrap {
  players: string[];
  teams: string[];
  leagues?: string[];
  positionProfiles: Record<string, string[]>;
}
