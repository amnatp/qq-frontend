
import React, { useEffect, useMemo, useState } from "react";
import QuotationCard from "../components/QuotationCard";
import { getToken } from "../auth";
import { getProfile, listUsers } from "../api";

function normalizeWinStatus(winStatus) {
  const normalized = String(winStatus || "").trim().toLowerCase();
  if (normalized === "win") return "Win";
  if (normalized === "loss") return "Loss";
  return "";
}

function getQuotationCustomerName(quotation = {}) {
  return (
    quotation.customerName ||
    quotation.header?.customerName ||
    quotation.airHeader?.customerName ||
    quotation.exportHeader?.customerName ||
    quotation.importHeader?.customerName ||
    quotation.triangleHeader?.customerName ||
    ""
  );
}

export default function Quotations() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    status: "ALL",
    fromDate: "",
    toDate: "",
    dateField: "created",
    owner: "",
    userTeam: "",
    mode: "ALL",
    winStatus: "ALL",
  });
  const [salesOptions, setSalesOptions] = useState([]);

  const role = profile?.userRole || "";
  const teamManagerRoles = ["SalesManager", "SeniorManager", "GeneralManager"];
  const globalRoles = ["MarketingManager", "SuperAdmin"];
  const isTeamManager = teamManagerRoles.includes(role);
  const isGlobal = globalRoles.includes(role);
  const managerTeam = profile?.userTeam || "";
  const statusOptions = [
    "ALL",
    "Pending",
    "Approved",
    "Revision Required",
    // "Draft",
    // "Sent",
    // "Accepted",
    // "Converted",
    // "Archived",
    "Expired",
    // "Rejected",
  ];
  const teamOptions = useMemo(
    () => [
      "BD",
      "BE-IN",
      "SALES FORCE 1",
      "VICTORY",
      "USA",
      "Oveaseas",
      "Transport",
      "Procurement",
      "Sales-Co",
      "DataAnalysis",
      "MARKETING",
      "OTHER",
      "SUPER ADMIN",
    ],
    []
  );
  const visibleOwnerOptions = useMemo(
    () =>
      salesOptions.filter(
        (user) => String(user?.userRole || "").toLowerCase() !== "superadmin",
      ),
    [salesOptions],
  );
  const filteredQuotations = useMemo(() => {
    const query = String(searchTerm || "").trim().toLowerCase();
    return quotations.filter((quotation) => {
      const normalizedQuotationNo = String(
        quotation?.quotationNo || "",
      ).toLowerCase();
      const normalizedCustomerName = String(
        getQuotationCustomerName(quotation),
      ).toLowerCase();
      const normalizedWinLoss = normalizeWinStatus(quotation?.winStatus);

      const matchesQuery =
        !query ||
        normalizedQuotationNo.includes(query) ||
        normalizedCustomerName.includes(query);
      const matchesWinLoss =
        filters.winStatus === "ALL" ||
        normalizedWinLoss === filters.winStatus ||
        (filters.winStatus === "NOT_SET" && !normalizedWinLoss);

      return matchesQuery && matchesWinLoss;
    });
  }, [filters.winStatus, quotations, searchTerm]);

  useEffect(() => {
    async function fetchQuotations() {
      setLoading(true);
      setError("");
      try {
        const token = getToken();
        if (!profile && token) {
          try {
            const p = await getProfile(token);
            setProfile(p);
          } catch {
            setProfile(null);
          }
        }
        const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
        const params = new URLSearchParams();
        if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
        if (filters.fromDate) params.set("fromDate", filters.fromDate);
        if (filters.toDate) params.set("toDate", filters.toDate);
        if (filters.dateField) params.set("dateField", filters.dateField);
        if (filters.owner) params.set("owner", filters.owner);
        if (isGlobal && filters.userTeam) params.set("userTeam", filters.userTeam);
        if (filters.mode && filters.mode !== "ALL") params.set("type", filters.mode);
        const url = `${API_URL}/api/quotations${params.toString() ? `?${params.toString()}` : ""}`;
        const res = await fetch(url, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error("Failed to fetch quotations");
        const data = await res.json();
        setQuotations(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Failed to fetch quotations");
      } finally {
        setLoading(false);
      }
    }
    fetchQuotations();
  }, [filters, profile, isGlobal]);

  useEffect(() => {
    const fetchSalesOptions = async () => {
      if (!profile) return;
      try {
        const token = getToken();
        if (!token) return;
        if (isTeamManager) {
          if (!managerTeam) {
            setSalesOptions([]);
            return;
          }
          const users = await listUsers(token, { team: managerTeam });
          setSalesOptions(users);
        } else if (isGlobal) {
          const users = await listUsers(token, {
            team: filters.userTeam || undefined,
          });
          setSalesOptions(users);
        } else {
          setSalesOptions([]);
        }
      } catch (err) {
        setSalesOptions([]);
      }
    };
    fetchSalesOptions();
  }, [profile, isTeamManager, isGlobal, filters.userTeam, managerTeam]);

  const clearFilters = () => {
    setSearchTerm("");
    setFilters({
      status: "ALL",
      fromDate: "",
      toDate: "",
      dateField: "created",
      owner: "",
      userTeam: "",
      mode: "ALL",
      winStatus: "ALL",
    });
  };

  const handleWinStatusUpdated = (quotationId, type, winStatus) => {
    setQuotations((prev) =>
      prev.map((quotation) =>
        String(quotation.id || quotation._id) === String(quotationId) && quotation.type === type
          ? { ...quotation, winStatus }
          : quotation,
      ),
    );
  };

  const isEffectiveRange = filters.dateField === "effectiveValid";
  const fromLabel = isEffectiveRange ? "Effective From" : "From Date";
  const toLabel = isEffectiveRange ? "Valid To" : "To Date";

  if (loading) {
    return <div className="p-10 text-center text-slate-600">Loading quotations...</div>;
  }

  if (error) {
    return <div className="p-10 text-center text-red-600">{error}</div>;
  }

  if (!quotations.length) {
    return (
      <div className="p-10 text-center text-slate-600">
        No quotations found for your access level.
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">All Quotations</h2>
          <p className="text-sm text-slate-500">Showing {filteredQuotations.length} quotations</p>
        </div>
      </div>

      <div className="mb-6 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <div>
            <label className="text-xs uppercase text-slate-500">Search Quotation No. / Customer</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="e.g. SE-250001 or ACME"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs uppercase text-slate-500">Mode</label>
            <select
              value={filters.mode}
              onChange={(e) => setFilters((f) => ({ ...f, mode: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="ALL">All</option>
              <option value="SEA">Sea</option>
              <option value="AIR">Air</option>
            </select>
          </div>
          <div>
            <label className="text-xs uppercase text-slate-500">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs uppercase text-slate-500">Win/Loss Status</label>
            <select
              value={filters.winStatus}
              onChange={(e) => setFilters((f) => ({ ...f, winStatus: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="ALL">All</option>
              <option value="Win">Win</option>
              <option value="Loss">Loss</option>
              <option value="NOT_SET">Not Set</option>
            </select>
          </div>
          <div>
            <label className="text-xs uppercase text-slate-500">Date Type</label>
            <select
              value={filters.dateField}
              onChange={(e) => setFilters((f) => ({ ...f, dateField: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="created">Created Date</option>
              <option value="effectiveValid">Effective/Valid Range</option>
            </select>
          </div>
          <div>
            <label className="text-xs uppercase text-slate-500">{fromLabel}</label>
            <input
              type="date"
              value={filters.fromDate}
              onChange={(e) => setFilters((f) => ({ ...f, fromDate: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs uppercase text-slate-500">{toLabel}</label>
            <input
              type="date"
              value={filters.toDate}
              onChange={(e) => setFilters((f) => ({ ...f, toDate: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          {(isTeamManager || isGlobal) && (
            <div>
              <label className="text-xs uppercase text-slate-500">Sales</label>
              <select
                value={filters.owner}
                onChange={(e) => setFilters((f) => ({ ...f, owner: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="">All Users</option>
                {visibleOwnerOptions.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name || u.email}
                  </option>
                ))}
              </select>
            </div>
          )}
          {isGlobal && (
            <div>
              <label className="text-xs uppercase text-slate-500">Team</label>
              <select
                value={filters.userTeam}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, userTeam: e.target.value, owner: "" }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="">All Teams</option>
                {teamOptions.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="mt-4 flex justify-end">
          <button
            onClick={clearFilters}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {filteredQuotations.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredQuotations.map((q) => (
            <QuotationCard
              key={`${q.type}-${q.id || q._id}`}
              quotation={q}
              userRole={profile?.userRole}
              userId={profile?._id}
              onWinStatusUpdated={handleWinStatusUpdated}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center text-slate-500">
          No quotations match the current search and filters.
        </div>
      )}
    </div>
  );
}
