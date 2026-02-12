const SUPERADMIN_TEAMS = new Set([
  "super admin",
  "superadmin",
]);

export function isSuperAdminTeam(team) {
  const normalized = String(team || "").trim().toLowerCase();
  return SUPERADMIN_TEAMS.has(normalized);
}
