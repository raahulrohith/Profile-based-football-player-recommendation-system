import type { AppBootstrap, BenchmarkResult, CriteriaResult } from "../types/app";

const API_BASE_URL = "http://127.0.0.1:8000/api";

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export function loadAppBootstrap(): Promise<AppBootstrap> {
  return fetchJson<AppBootstrap>("/bootstrap");
}

export function searchBenchmarkPlayer(playerName: string): Promise<BenchmarkResult> {
  return fetchJson<BenchmarkResult>(`/benchmark?player=${encodeURIComponent(playerName)}`);
}

export function searchByCriteria(profile: string, age: number, teams: string[]): Promise<CriteriaResult> {
  const params = new URLSearchParams({ profile, age: String(age) });
  teams.forEach((team) => params.append("team", team));
  return fetchJson<CriteriaResult>(`/criteria?${params.toString()}`);
}
