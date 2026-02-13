// API utility for frontend
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export async function register(data, token) {
  const res = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function login(data) {
  const res = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) {
    const error = new Error(json.error || 'Login failed');
    error.status = res.status;
    throw error;
  }
  return json;
}

export async function getProfile(token) {
  const res = await fetch(`${API_URL}/profile`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  return res.json();
}

export async function getNextQuotationNumber(token, type) {
  const res = await fetch(`${API_URL}/quotation-numbers/next`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ type }),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.error || "Failed to get quotation number");
  }
  return res.json();
}

export async function listUsers(token, { role, team } = {}) {
  const params = new URLSearchParams();
  if (role) params.set("role", role);
  if (team) params.set("team", team);
  const url = `${API_URL}/api/users${params.toString() ? `?${params.toString()}` : ""}`;
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.message || json.error || "Failed to fetch users");
  }
  return res.json();
}

export async function updatePassword(token, password) {
  const res = await fetch(`${API_URL}/profile/password`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ password }),
  });
  return res.json();
}

export async function getMeta() {
  const res = await fetch(`${API_URL}/meta`);
  return res.json();
}

export async function getRateRunnerCustomers(token) {
  const res = await fetch(`${API_URL}/api/rr/customers`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.message || json.error || "Failed to fetch customers");
  }
  return res.json();
}

export async function getRateRunnerContacts(ctReferId, token) {
  if (!ctReferId) return [];
  const res = await fetch(
    `${API_URL}/api/rr/contacts?ct_refer_id=${encodeURIComponent(ctReferId)}`,
    {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    },
  );
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.message || json.error || "Failed to fetch contacts");
  }
  return res.json();
}

export async function getAirportByCode(code) {
  const trimmed = String(code || "").trim();
  if (!trimmed) return [];
  const base =
    import.meta.env.VITE_MASTERDATA_API_URL ||
    "https://masterdata-api.azurewebsites.net/api/airports";
  const apiKey =
    import.meta.env.VITE_MASTERDATA_API_KEY ||
    "7mK9pL3xR8wQ2vN6fJ4hT1yB5zC0aE8dG7sU9iO6mP3";
  const res = await fetch(`${base}/${encodeURIComponent(trimmed)}`, {
    headers: apiKey ? { "X-Api-Key": apiKey } : {},
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.error || "Failed to fetch airport data");
  }
  return res.json();
}

export async function getSeaportByCode(code) {
  const trimmed = String(code || "").trim();
  if (!trimmed) return [];
  const base =
    import.meta.env.VITE_MASTERDATA_SEAPORT_URL ||
    "https://masterdata-api.azurewebsites.net/api/seaports";
  const apiKey =
    import.meta.env.VITE_MASTERDATA_API_KEY ||
    "7mK9pL3xR8wQ2vN6fJ4hT1yB5zC0aE8dG7sU9iO6mP3";
  const res = await fetch(`${base}/${encodeURIComponent(trimmed)}`, {
    headers: apiKey ? { "X-Api-Key": apiKey } : {},
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.error || "Failed to fetch seaport data");
  }
  return res.json();
}
