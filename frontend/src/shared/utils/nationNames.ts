const NATION_MAP: Record<string, string> = {
  ALB: "Albania", ALG: "Algeria", ANG: "Angola", ARG: "Argentina",
  ARM: "Armenia", AUS: "Australia", AUT: "Austria", BDI: "Burundi",
  BEL: "Belgium", BEN: "Benin", BFA: "Burkina Faso", BIH: "Bosnia",
  BRA: "Brazil", BUL: "Bulgaria", CAN: "Canada", CGO: "Congo",
  CHI: "Chile", CIV: "Ivory Coast", CMR: "Cameroon", COD: "DR Congo",
  COL: "Colombia", COM: "Comoros", CPV: "Cape Verde", CRC: "Costa Rica",
  CRO: "Croatia", CTA: "Cent. Africa", CUW: "Curaçao", CYP: "Cyprus",
  CZE: "Czech Rep.", DEN: "Denmark", ECU: "Ecuador", EGY: "Egypt",
  ENG: "England", EQG: "Eq. Guinea", ESP: "Spain", FIN: "Finland",
  FRA: "France", GAB: "Gabon", GAM: "Gambia", GEO: "Georgia",
  GER: "Germany", GHA: "Ghana", GLP: "Guadeloupe", GNB: "Guinea-Bissau",
  GRE: "Greece", GRN: "Grenada", GUF: "Fr. Guiana", GUI: "Guinea",
  HAI: "Haiti", HON: "Honduras", HUN: "Hungary", IRL: "Ireland",
  IRN: "Iran", ISL: "Iceland", ISR: "Israel", ITA: "Italy",
  JAM: "Jamaica", JPN: "Japan", KOR: "South Korea", LBY: "Libya",
  LTU: "Lithuania", LUX: "Luxembourg", MAR: "Morocco", MDA: "Moldova",
  MEX: "Mexico", MLI: "Mali", MNE: "Montenegro", MOZ: "Mozambique",
  MTQ: "Martinique", NED: "Netherlands", NGA: "Nigeria", NIR: "N. Ireland",
  NOR: "Norway", NZL: "New Zealand", PAN: "Panama", PAR: "Paraguay",
  PER: "Peru", PHI: "Philippines", PLE: "Palestine", POL: "Poland",
  POR: "Portugal", ROU: "Romania", RSA: "South Africa", RUS: "Russia",
  SCO: "Scotland", SEN: "Senegal", SLE: "Sierra Leone", SRB: "Serbia",
  SUI: "Switzerland", SUR: "Suriname", SVK: "Slovakia", SVN: "Slovenia",
  SWE: "Sweden", TOG: "Togo", TUN: "Tunisia", TUR: "Turkey",
  UKR: "Ukraine", URU: "Uruguay", USA: "United States", UZB: "Uzbekistan",
  VEN: "Venezuela", WAL: "Wales", ZAM: "Zambia", ZIM: "Zimbabwe",
};

export function fullNationName(code: string | undefined): string {
  if (!code) return "";
  return NATION_MAP[code.toUpperCase()] ?? code;
}
