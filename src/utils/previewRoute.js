export function buildPreviewWindowUrl(route) {
  const normalizedRoute = String(route || "").trim();
  if (!normalizedRoute.startsWith("/") || normalizedRoute.startsWith("//")) {
    return "/";
  }

  const url = new URL(window.location.origin);
  url.searchParams.set("route", normalizedRoute);
  return url.toString();
}

export function restorePreviewRouteFromQuery() {
  if (typeof window === "undefined") return;

  const currentUrl = new URL(window.location.href);
  const route = currentUrl.searchParams.get("route");
  const isRootRequest =
    currentUrl.pathname === "/" || currentUrl.pathname.endsWith("/index.html");

  if (!isRootRequest) return;
  if (!route || !route.startsWith("/") || route.startsWith("//")) return;

  currentUrl.searchParams.delete("route");
  const remainingSearch = currentUrl.searchParams.toString();
  const nextUrl = `${route}${remainingSearch ? `?${remainingSearch}` : ""}${currentUrl.hash}`;
  window.history.replaceState(null, "", nextUrl);
}
