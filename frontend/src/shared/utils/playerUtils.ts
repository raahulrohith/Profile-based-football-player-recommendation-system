export function displayName(raw: string): string {
  return raw.replace(/ in .*$/, "").trim();
}

const POSITION_MAP: Record<string, string> = {
  FW: "Forward", MF: "Midfielder", DF: "Defender", GK: "Goalkeeper",
  AM: "Attacking Mid", DM: "Defensive Mid", CB: "Centre-Back",
  LB: "Left Back", RB: "Right Back", WB: "Wing-Back",
};

export function fullPosition(code: string): string {
  return POSITION_MAP[code?.toUpperCase()] ?? code;
}
