// API utility for frontend
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
const MASTERDATA_API_URL = `${API_URL}/api/masterdata`;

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
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(json.message || json.error || 'Failed to fetch profile');
    error.status = res.status;
    error.code = json.code;
    throw error;
  }
  return json;
}

export async function getNextQuotationNumber(token, type) {
  const res = await fetch(`${API_URL}/api/quotation-numbers/next`, {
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

async function getMasterdata(resource, query, errorMessage) {
  const trimmed = String(query || "").trim();
  if (!trimmed) return [];
  const res = await fetch(
    `${MASTERDATA_API_URL}/${resource}/${encodeURIComponent(trimmed)}`,
  );
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.error || errorMessage);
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

export async function updateQuotationWinStatus(token, type, id, winStatus) {
  const res = await fetch(`${API_URL}/api/quotations/${type}/${id}/win-status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ winStatus }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || json.error || "Failed to update win status");
  }
  return json;
}

export async function getWinningReportQuotations(token) {
  const res = await fetch(`${API_URL}/api/reports/quotations`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || json.error || "Failed to fetch reports");
  }
  return json;
}

export async function completeReportQuotationTask(token, type, id) {
  const res = await fetch(`${API_URL}/api/reports/quotations/${type}/${id}/complete`, {
    method: "PATCH",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || json.error || "Failed to complete report task");
  }
  return json;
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
  return getMasterdata("airports", code, "Failed to fetch airport data");
}

export async function getSeaportByCode(code) {
  return getMasterdata("seaports", code, "Failed to fetch seaport data");
}

export async function getChargeCodes(query) {
  return getMasterdata("chargecodes", query, "Failed to fetch charge code data");
}

export async function getLocations(query) {
  return getMasterdata("locations", query, "Failed to fetch location data");
}
