const SUPERADMIN_TEAMS = new Set([
  "procurement",
  "sales-co",
  "dataanalysis",
]);

export function isSuperAdminTeam(team) {
  const normalized = String(team || "").trim().toLowerCase();
  return SUPERADMIN_TEAMS.has(normalized);
}
