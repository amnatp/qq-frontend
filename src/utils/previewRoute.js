export function buildPreviewWindowUrl(route) {
  const normalizedRoute = String(route || "").trim();
  if (!normalizedRoute.startsWith("/") || normalizedRoute.startsWith("//")) {
    return "/";
  }

  const url = new URL(window.location.href);
  url.search = "";
  url.hash = normalizedRoute;
  return url.toString();
}

export function restorePreviewRouteFromQuery() {
  if (typeof window === "undefined") return;

  const currentUrl = new URL(window.location.href);
  const route = currentUrl.searchParams.get("route");
  if (!route || !route.startsWith("/") || route.startsWith("//")) return;

  currentUrl.searchParams.delete("route");
  const remainingSearch = currentUrl.searchParams.toString();
  currentUrl.search = "";
  currentUrl.hash = `${route}${remainingSearch ? `?${remainingSearch}` : ""}`;
  window.history.replaceState(null, "", `${currentUrl.pathname}${currentUrl.hash}`);
}
