const FIFA_TO_ISO2: Record<string, string> = {
  ALB: "AL", ALG: "DZ", ANG: "AO", ARG: "AR", ARM: "AM", AUS: "AU", AUT: "AT",
  BDI: "BI", BEL: "BE", BEN: "BJ", BFA: "BF", BIH: "BA", BRA: "BR", BUL: "BG",
  CAN: "CA", CGO: "CG", CHI: "CL", CIV: "CI", CMR: "CM", COD: "CD", COL: "CO",
  COM: "KM", CPV: "CV", CRC: "CR", CRO: "HR", CTA: "CF", CUW: "CW", CYP: "CY",
  CZE: "CZ", DEN: "DK", ECU: "EC", EGY: "EG", ENG: "GB", EQG: "GQ", ESP: "ES",
  FIN: "FI", FRA: "FR", GAB: "GA", GAM: "GM", GEO: "GE", GER: "DE", GHA: "GH",
  GLP: "GP", GNB: "GW", GRE: "GR", GRN: "GD", GUF: "GF", GUI: "GN", HAI: "HT",
  HON: "HN", HUN: "HU", IRL: "IE", IRN: "IR", ISL: "IS", ISR: "IL", ITA: "IT",
  JAM: "JM", JPN: "JP", KOR: "KR", LBY: "LY", LTU: "LT", LUX: "LU", MAR: "MA",
  MDA: "MD", MEX: "MX", MLI: "ML", MNE: "ME", MOZ: "MZ", MTQ: "MQ", NED: "NL",
  NGA: "NG", NIR: "GB", NOR: "NO", NZL: "NZ", PAN: "PA", PAR: "PY", PER: "PE",
  PHI: "PH", PLE: "PS", POL: "PL", POR: "PT", ROU: "RO", RSA: "ZA", RUS: "RU",
  SCO: "GB", SEN: "SN", SLE: "SL", SRB: "RS", SUI: "CH", SUR: "SR", SVK: "SK",
  SVN: "SI", SWE: "SE", TOG: "TG", TUN: "TN", TUR: "TR", UKR: "UA", URU: "UY",
  USA: "US", UZB: "UZ", VEN: "VE", WAL: "GB", ZAM: "ZM", ZIM: "ZW",
};

function iso2ToEmoji(iso2: string): string {
  return [...iso2.toUpperCase()]
    .map((c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65))
    .join("");
}

export function nationFlagEmoji(code: string | undefined): string {
  if (!code) return "";
  const iso2 = FIFA_TO_ISO2[code.toUpperCase()];
  return iso2 ? iso2ToEmoji(iso2) : "";
}
