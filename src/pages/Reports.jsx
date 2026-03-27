import React, { useEffect, useState } from "react";
import { getToken } from "../auth";
import {
  completeReportQuotationTask,
  getWinningReportQuotations,
} from "../api";
import { buildPreviewWindowUrl } from "../utils/previewRoute";

const TYPE_META = {
  SeaExport: {
    label: "Sea Export",
    pill: "bg-blue-100 text-blue-800",
    previewPath: (id) => `/sea-export-quotations/${id}`,
    apiType: "export",
  },
  SeaImport: {
    label: "Sea Import",
    pill: "bg-emerald-100 text-emerald-800",
    previewPath: (id) => `/sea-import-quotations/${id}`,
    apiType: "import",
  },
  SeaTriangle: {
    label: "Sea Triangle",
    pill: "bg-amber-100 text-amber-800",
    previewPath: (id) => `/sea-triangle-quotations/${id}`,
    apiType: "triangle",
  },
  AirExport: {
    label: "Air Export",
    pill: "bg-indigo-100 text-indigo-800",
    previewPath: (id) => `/air-export-quotations/${id}`,
    apiType: "air-export",
  },
  AirImport: {
    label: "Air Import",
    pill: "bg-cyan-100 text-cyan-800",
    previewPath: (id) => `/air-import-quotations/${id}`,
    apiType: "air-import",
  },
  AirTriangle: {
    label: "Air Triangle",
    pill: "bg-fuchsia-100 text-fuchsia-800",
    previewPath: (id) => `/air-triangle-quotations/${id}`,
    apiType: "air-triangle",
  },
};

const REPORT_DEPARTMENT_META = {
  "sales-co": {
    title: "Sales-Co Department Reports",
    description: "Winning quotations that still need cost input.",
    empty: "No pending cost-input reports.",
    question: "Have you completed inputting the cost?",
  },
  procurement: {
    title: "Procurement Department Reports",
    description: "Winning quotations that still need Sysfreight completion.",
    empty: "No pending Sysfreight reports.",
    question: "Have you completed the quotation in the Sysfreight System?",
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

function normalizeDepartment(department) {
  const normalized = String(department || "").trim().toLowerCase();
  if (normalized === "sales-co" || normalized === "salesco") return "sales-co";
  if (normalized === "procurement") return "procurement";
  return "";
}

function formatDate(date) {
  if (!date) return "-";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? String(date) : parsed.toLocaleDateString();
}

export default function Reports({ user }) {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [reportQuestion, setReportQuestion] = useState("");
  const [updatingKey, setUpdatingKey] = useState("");

  const departmentKey = normalizeDepartment(user?.department);
  const departmentMeta = REPORT_DEPARTMENT_META[departmentKey];
  const hasAccess = Boolean(departmentMeta);

  useEffect(() => {
    async function fetchReports() {
      if (!hasAccess) {
        setLoading(false);
        setQuotations([]);
        setError("");
        return;
      }

      setLoading(true);
      setError("");
      setActionError("");
      try {
        const token = getToken();
        if (!token) throw new Error("Please log in again.");
        const data = await getWinningReportQuotations(token);
        setQuotations(Array.isArray(data?.quotations) ? data.quotations : []);
        setReportQuestion(data?.question || departmentMeta.question);
      } catch (err) {
        setError(err.message || "Failed to fetch reports");
      } finally {
        setLoading(false);
      }
    }

    fetchReports();
  }, [hasAccess, departmentMeta]);

  if (!hasAccess) {
    return (
      <div className="p-10 text-center text-slate-600">
        Reports are only available to the Sales-Co and Procurement departments.
      </div>
    );
  }

  if (loading) {
    return <div className="p-10 text-center text-slate-600">Loading reports...</div>;
  }

  if (error) {
    return <div className="p-10 text-center text-red-600">{error}</div>;
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{departmentMeta.title}</h2>
          <p className="text-sm text-slate-500">
            {departmentMeta.description} Showing {quotations.length} quotations.
          </p>
        </div>
      </div>

      {actionError && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {actionError}
        </div>
      )}

      {quotations.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {quotations.map((quotation) => {
            const resolvedId = quotation.id || quotation._id;
            const normalizedType = normalizeType(quotation.type);
            const meta = TYPE_META[normalizedType];
            const actionKey = `${normalizedType}-${resolvedId}`;

            return (
              <div
                key={actionKey}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-[0_10px_30px_rgba(2,6,23,0.08)] flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 tracking-wide uppercase">
                      Quotation No.
                    </div>
                    <div className="text-lg font-bold text-slate-900">
                      {quotation.quotationNo || "-"}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      Revision: {quotation.subQuotationNo || "-"}
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${meta.pill}`}>
                    {meta.label}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm text-slate-700">
                  <div>
                    <div className="text-xs uppercase text-slate-400">Quotation Status</div>
                    <div className="font-bold text-green-600">{quotation.status || "-"}</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase text-slate-400">Win Status</div>
                    <div className="font-bold text-emerald-600">Win</div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-xs uppercase text-slate-400">Customer</div>
                    <div className="font-semibold text-slate-900 truncate">
                      {quotation.customerName || "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs uppercase text-slate-400">Shipment</div>
                    <div className="font-semibold text-slate-900">
                      {quotation.shipmentType || "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs uppercase text-slate-400">Team</div>
                    <div className="font-medium">{quotation.userTeam || "-"}</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase text-slate-400">Effective</div>
                    <div className="font-medium">{formatDate(quotation.effectiveDate)}</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase text-slate-400">Valid</div>
                    <div className="font-medium">{formatDate(quotation.validDate)}</div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="text-xs uppercase text-slate-500">Question</div>
                  <div className="mt-1 text-sm font-semibold text-slate-900">
                    {reportQuestion || departmentMeta.question}
                  </div>
                  <button
                    type="button"
                    disabled={updatingKey === actionKey}
                    onClick={async () => {
                      const token = getToken();
                      if (!token) {
                        setActionError("Please log in again.");
                        return;
                      }
                      try {
                        setActionError("");
                        setUpdatingKey(actionKey);
                        await completeReportQuotationTask(token, meta.apiType, resolvedId);
                        setQuotations((prev) =>
                          prev.filter(
                            (item) =>
                              !(
                                String(item.id || item._id) === String(resolvedId) &&
                                normalizeType(item.type) === normalizedType
                              ),
                          ),
                        );
                      } catch (err) {
                        setActionError(err.message || "Failed to update report task");
                      } finally {
                        setUpdatingKey("");
                      }
                    }}
                    className="mt-3 w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {updatingKey === actionKey ? "Saving..." : "Yes"}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    window.open(
                      buildPreviewWindowUrl(meta.previewPath(resolvedId)),
                      "_blank",
                      "noopener,noreferrer",
                    )
                  }
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  View
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center text-slate-500">
          {departmentMeta.empty}
        </div>
      )}
    </div>
  );
}
