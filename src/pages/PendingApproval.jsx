import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Modal, Input } from "antd";
import { useNavigate } from "react-router-dom";
import { getToken } from "../auth";
import { getProfile } from "../api";
import { downloadWithAuth } from "../utils/download";
import { buildPreviewWindowUrl } from "../utils/previewRoute";

const TYPE_META = {
  SeaExport: {
    label: "Sea Export",
    pill: "bg-blue-100 text-blue-800",
    previewPath: (id) => `/sea-export-quotations/${id}`,
    editPath: (id) => `/sea-export/${id}/edit`,
    apiType: "export",
    downloadType: "export",
    filePrefix: "SeaExport",
  },
  SeaImport: {
    label: "Sea Import",
    pill: "bg-emerald-100 text-emerald-800",
    previewPath: (id) => `/sea-import-quotations/${id}`,
    editPath: (id) => `/sea-import/${id}/edit`,
    apiType: "import",
    downloadType: "import",
    filePrefix: "SeaImport",
  },
  SeaTriangle: {
    label: "Sea Triangle",
    pill: "bg-amber-100 text-amber-800",
    previewPath: (id) => `/sea-triangle-quotation/${id}`,
    editPath: (id) => `/sea-triangle/${id}/edit`,
    apiType: "triangle",
    downloadType: "triangle",
    filePrefix: "SeaTriangle",
  },
  AirExport: {
    label: "Air Export",
    pill: "bg-indigo-100 text-indigo-800",
    previewPath: (id) => `/air-export-quotations/${id}`,
    editPath: (id) => `/air-export/${id}/edit`,
    apiType: "air-export",
    downloadType: "air-export",
    filePrefix: "AirExport",
  },
  AirImport: {
    label: "Air Import",
    pill: "bg-cyan-100 text-cyan-800",
    previewPath: (id) => `/air-import-quotations/${id}`,
    editPath: (id) => `/air-import/${id}/edit`,
    apiType: "air-import",
    downloadType: "air-import",
    filePrefix: "AirImport",
  },
  AirTriangle: {
    label: "Air Triangle",
    pill: "bg-fuchsia-100 text-fuchsia-800",
    previewPath: (id) => `/air-triangle-quotations/${id}`,
    editPath: (id) => `/air-triangle/${id}/edit`,
    apiType: "air-triangle",
    downloadType: "air-triangle",
    filePrefix: "AirTriangle",
  },
};

function normalizeType(type) {
  if (!type) return "SeaExport";
  if (TYPE_META[type]) return type;
  const upper = String(type).toUpperCase();
  if (upper === "SEA_EXPORT" || upper === "EXPORT") return "SeaExport";
  if (upper === "SEA_IMPORT" || upper === "IMPORT") return "SeaImport";
  if (upper === "SEA_TRIANGLE" || upper === "TRIANGLE") return "SeaTriangle";
  if (upper === "AIR_EXPORT") return "AirExport";
  if (upper === "AIR_IMPORT") return "AirImport";
  if (upper === "AIR_TRIANGLE") return "AirTriangle";
  return "SeaExport";
}

function formatDate(date) {
  if (!date) return "-";
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? String(date) : d.toLocaleDateString();
}

function getOwnerId(owner) {
  if (!owner) return "";
  if (typeof owner === "object") return owner._id || owner.id || "";
  return owner;
}

export default function PendingApproval() {
  const navigate = useNavigate();
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState(null);
  const [role, setRole] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [downloadingKeys, setDownloadingKeys] = useState({});
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectTarget, setRejectTarget] = useState(null);

  const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

  const canAccess = useMemo(() => {
    const allowed = [
      "salesmanager",
      "marketingmanager",
      "seniormanager",
      "generalmanager",
      "superadmin",
    ];
    return allowed.includes(String(role || "").trim().toLowerCase());
  }, [role]);

  const fetchPending = useCallback(async ({ showLoading = false } = {}) => {
    if (showLoading) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }
    setError("");
    try {
      const token = getToken();
      const res = await fetch(`${API_URL}/api/quotations/pending-approval`, {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) {
        const text = await res.text();
        let message = "Failed to fetch pending approvals";
        try {
          const json = JSON.parse(text);
          message = json.message || json.error || message;
        } catch {
          if (text) message = text;
        }
        throw new Error(`(${res.status}) ${message}`);
      }
      const data = await res.json();
      setQuotations(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to fetch pending approvals");
    } finally {
      if (showLoading) {
        setLoading(false);
      } else {
        setRefreshing(false);
      }
    }
  }, [API_URL]);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        const token = getToken();
        if (token) {
          const profile = await getProfile(token);
          if (mounted) {
            setProfile(profile || null);
            setRole(profile?.userRole || "");
          }
        }
      } catch {
        if (mounted) {
          setProfile(null);
          setRole("");
        }
      }
      if (mounted) fetchPending({ showLoading: true });
    };
    init();
    return () => {
      mounted = false;
    };
  }, [fetchPending]);

  useEffect(() => {
    if (!canAccess) return undefined;
    const refreshVisiblePending = () => {
      if (document.visibilityState === "visible") {
        fetchPending();
      }
    };
    window.addEventListener("focus", refreshVisiblePending);
    document.addEventListener("visibilitychange", refreshVisiblePending);
    const intervalId = window.setInterval(refreshVisiblePending, 30000);
    return () => {
      window.removeEventListener("focus", refreshVisiblePending);
      document.removeEventListener("visibilitychange", refreshVisiblePending);
      window.clearInterval(intervalId);
    };
  }, [canAccess, fetchPending]);

  const handleApprove = async (q) => {
    try {
      const token = getToken();
      const meta = TYPE_META[normalizeType(q.type)];
      const res = await fetch(
        `${API_URL}/api/quotations/${meta.apiType}/${q.id}/approve`,
        {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        },
      );
      if (!res.ok) throw new Error("Approve failed");
      await fetchPending();
    } catch (err) {
      setError(err.message || "Approve failed");
    }
  };

  const openReject = (q) => {
    setRejectTarget(q);
    setRejectReason("");
    setRejectOpen(true);
  };

  const setDownloadState = (quotationKey, isDownloading) => {
    setDownloadingKeys((current) => {
      if (isDownloading) {
        return { ...current, [quotationKey]: true };
      }
      const next = { ...current };
      delete next[quotationKey];
      return next;
    });
  };

  const handleDownloadPdf = async (q) => {
    const quotationKey = `${q.type}-${q.id}`;
    if (downloadingKeys[quotationKey]) return;
    const token = getToken();
    const meta = TYPE_META[normalizeType(q.type)];
    setError("");
    setDownloadState(quotationKey, true);
    try {
      await downloadWithAuth({
        url: `${API_URL}/api/quotations/${meta.downloadType}/${q.id}/download?format=pdf`,
        token,
        filename: `${meta.filePrefix}_${q.quotationNo || q.id}.pdf`,
      });
    } catch (err) {
      setError(err.message || "Download failed");
    } finally {
      setDownloadState(quotationKey, false);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    if (!rejectReason.trim()) {
      setError("Rejection reason is required");
      return;
    }
    try {
      const token = getToken();
      const meta = TYPE_META[normalizeType(rejectTarget.type)];
      const res = await fetch(
        `${API_URL}/api/quotations/${meta.apiType}/${rejectTarget.id}/reject`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ reason: rejectReason.trim() }),
        },
      );
      if (!res.ok) throw new Error("Reject failed");
      setRejectOpen(false);
      setRejectTarget(null);
      setRejectReason("");
      await fetchPending();
    } catch (err) {
      setError(err.message || "Reject failed");
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-600">
        Loading pending approvals...
      </div>
    );
  }

  if (!canAccess) {
    return (
      <div className="p-10 text-center text-slate-600">
        Access restricted. Pending approvals are available for managers only.
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-10 text-center">
        <div className="text-red-600">{error}</div>
        <button
          type="button"
          onClick={() => fetchPending()}
          disabled={refreshing}
          className={`mt-4 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            refreshing
              ? "bg-slate-100 text-slate-400 cursor-not-allowed"
              : "bg-slate-900 text-white hover:bg-slate-800"
          }`}
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>
    );
  }

  if (!quotations.length) {
    return (
      <div className="p-10 text-center text-slate-600">
        <div>No pending quotations for your team.</div>
        <button
          type="button"
          onClick={() => fetchPending()}
          disabled={refreshing}
          className={`mt-4 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            refreshing
              ? "bg-slate-100 text-slate-400 cursor-not-allowed"
              : "bg-slate-900 text-white hover:bg-slate-800"
          }`}
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Pending Approvals
          </h2>
          <p className="text-sm text-slate-500">
            Showing {quotations.length} pending quotations
          </p>
        </div>
        <button
          type="button"
          onClick={() => fetchPending()}
          disabled={refreshing}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            refreshing
              ? "bg-slate-100 text-slate-400 cursor-not-allowed"
              : "bg-slate-900 text-white hover:bg-slate-800"
          }`}
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {quotations.map((q) => {
          const meta = TYPE_META[normalizeType(q.type)];
          const quotationKey = `${q.type}-${q.id}`;
          const isDownloading = Boolean(downloadingKeys[quotationKey]);
          const ownerId = getOwnerId(q.owner);
          const isCreator =
            ownerId && profile?._id && String(ownerId) === String(profile._id);
          return (
            <div
              key={quotationKey}
              className="bg-white rounded-2xl shadow-[0_10px_30px_rgba(2,6,23,0.08)] p-5 border border-slate-200 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500 tracking-wide uppercase">
                    Quotation No.
                  </div>
                  <div className="text-lg font-bold text-slate-900">
                    {q.quotationNo || "-"}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Revision: {q.subQuotationNo || "-"}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${meta.pill}`}
                >
                  {meta.label}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm text-slate-700">
                <div>
                  <div className="text-xs uppercase text-slate-400">Status</div>
                  <div className="font-semibold text-amber-700">
                    {q.status || "Pending"}
                  </div>
                </div>
                <div>
                  <div className="text-xs uppercase text-slate-400">
                    Shipment
                  </div>
                  <div className="font-semibold text-slate-900">
                    {q.shipmentType || "-"}
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-xs uppercase text-slate-400">
                    Customer
                  </div>
                  <div className="font-semibold text-slate-900 truncate">
                    {q.customerName || "-"}
                  </div>
                </div>
                <div>
                  <div className="text-xs uppercase text-slate-400">
                    Effective
                  </div>
                  <div className="font-medium">
                    {formatDate(q.effectiveDate)}
                  </div>
                </div>
                <div>
                  <div className="text-xs uppercase text-slate-400">Valid</div>
                  <div className="font-medium">{formatDate(q.validDate)}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() =>
                    window.open(buildPreviewWindowUrl(meta.previewPath(q.id)), "_blank", "noopener,noreferrer")
                  }
                  className="py-2 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 transition"
                >
                  View
                </button>
                {isCreator && (
                  <button
                    onClick={() => navigate(meta.editPath(q.id))}
                    className="py-2 rounded-lg bg-amber-500 text-white font-semibold hover:bg-amber-600 transition"
                  >
                    Edit
                  </button>
                )}
                <button
                  onClick={() => handleDownloadPdf(q)}
                  disabled={isDownloading}
                  className={`py-2 rounded-lg font-semibold transition flex items-center justify-center gap-2 ${
                    isDownloading
                      ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                      : "bg-slate-100 text-slate-900 hover:bg-slate-200"
                  }`}
                >
                  {isDownloading ? (
                    <>
                      <span
                        className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-slate-700"
                        aria-hidden="true"
                      />
                      Downloading...
                    </>
                  ) : (
                    "Download PDF"
                  )}
                </button>
                <button
                  onClick={() => handleApprove(q)}
                  className="py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition"
                >
                  Approve
                </button>
                <button
                  onClick={() => openReject(q)}
                  className="py-2 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-700 transition"
                >
                  Reject
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        title="Reject Quotation"
        open={rejectOpen}
        okText="Reject"
        okButtonProps={{
          style: {
            backgroundColor: "#dc2626", // red-600
            borderColor: "#dc2626",
            color: "#fff",
          },
        }}
        onCancel={() => setRejectOpen(false)}
        onOk={handleReject}
      >
        <p className="text-sm text-slate-600 mb-2">
          Please enter the reason for rejection.
        </p>
        <Input.TextArea
          rows={4}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Reason for rejection"
        />
      </Modal>
    </div>
  );
}
