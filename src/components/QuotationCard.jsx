import React, { useState } from "react";
import { Modal } from "antd";
import { CopyOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { getToken } from "../auth";
import { updateQuotationWinStatus } from "../api";
import { downloadWithAuth } from "../utils/download";
import { buildPreviewWindowUrl } from "../utils/previewRoute";

const TYPE_META = {
  SeaExport: {
    label: "Sea Export",
    pill: "bg-blue-100 text-blue-800",
    createPath: () => "/sea-export",
    previewPath: (id) => `/sea-export-quotations/${id}`,
    editPath: (id) => `/sea-export/${id}/edit`,
    downloadType: "export",
    filePrefix: "SeaExport",
  },
  SeaImport: {
    label: "Sea Import",
    pill: "bg-emerald-100 text-emerald-800",
    createPath: () => "/sea-import",
    previewPath: (id) => `/sea-import-quotations/${id}`,
    editPath: (id) => `/sea-import/${id}/edit`,
    downloadType: "import",
    filePrefix: "SeaImport",
  },
  SeaTriangle: {
    label: "Sea Triangle",
    pill: "bg-amber-100 text-amber-800",
    createPath: () => "/sea-triangle",
    previewPath: (id) => `/sea-triangle-quotation/${id}`,
    editPath: (id) => `/sea-triangle/${id}/edit`,
    downloadType: "triangle",
    filePrefix: "SeaTriangle",
  },
  AirExport: {
    label: "Air Export",
    pill: "bg-indigo-100 text-indigo-800",
    createPath: () => "/air-export",
    previewPath: (id) => `/air-export-quotations/${id}`,
    editPath: (id) => `/air-export/${id}/edit`,
    downloadType: "air-export",
    filePrefix: "AirExport",
  },
  AirImport: {
    label: "Air Import",
    pill: "bg-cyan-100 text-cyan-800",
    createPath: () => "/air-import",
    previewPath: (id) => `/air-import-quotations/${id}`,
    editPath: (id) => `/air-import/${id}/edit`,
    downloadType: "air-import",
    filePrefix: "AirImport",
  },
  AirTriangle: {
    label: "Air Triangle",
    pill: "bg-fuchsia-100 text-fuchsia-800",
    createPath: () => "/air-triangle",
    previewPath: (id) => `/air-triangle-quotations/${id}`,
    editPath: (id) => `/air-triangle/${id}/edit`,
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

function normalizeWinStatus(winStatus) {
  const normalized = String(winStatus || "").trim().toLowerCase();
  if (normalized === "win") return "Win";
  if (normalized === "loss") return "Loss";
  return "";
}

function getWinStatusClass(winStatus) {
  if (winStatus === "Win") return "font-bold text-emerald-600";
  if (winStatus === "Loss") return "font-bold text-rose-600";
  return "font-medium text-slate-500";
}

function getOwnerId(owner) {
  if (!owner) return "";
  if (typeof owner === "object") return owner._id || owner.id || "";
  return owner;
}

const MANAGER_ROLES = [
  "SalesManager",
  "MarketingManager",
  "SeniorManager",
  "GeneralManager",
  "SuperAdmin",
];

export default function QuotationCard({
  quotation,
  userRole,
  userId,
  onWinStatusUpdated,
}) {
  const {
    id,
    _id,
    type,
    quotationNo,
    subQuotationNo,
    status,
    winStatus,
    rejectionReason,
    customerName,
    shipmentType,
    effectiveDate,
    validDate,
    owner,
  } = quotation;

  const resolvedId = id || _id;
  const navigate = useNavigate();
  const [isUpdatingWinStatus, setIsUpdatingWinStatus] = useState(false);
  const [pendingWinStatus, setPendingWinStatus] = useState("");

  const normalizedType = normalizeType(type);
  const meta = TYPE_META[normalizedType];
  const normalizedWinStatus = normalizeWinStatus(winStatus);
  const normalizedStatus = String(status || "").trim().toLowerCase();
  const ownerId = getOwnerId(owner);
  const isCreator = ownerId && userId && String(ownerId) === String(userId);
  const hasFinalWinStatus =
    normalizedWinStatus === "Win" || normalizedWinStatus === "Loss";
  const isPending = normalizedStatus === "pending";
  const isRejected = normalizedStatus === "revision required";
  const isApproved = normalizedStatus === "approved";
  const isSalesLike = ["Sales", "Marketing"].includes(userRole);
  const isManagerLike = MANAGER_ROLES.includes(userRole);
  const canEdit =
    (isSalesLike || (isManagerLike && (isPending || isRejected || isApproved))) &&
    isCreator &&
    !hasFinalWinStatus;
  const canDuplicate = Boolean(resolvedId && isCreator);
  const canManageWinStatus = isCreator && status === "Approved";
  const canDownload = status === "Approved";
  const statusClass =
    status === "Pending"
      ? "font-bold text-red-600"
      : status === "Approved"
        ? "font-bold text-green-600"
        : status === "Revision Required"
          ? "font-bold text-yellow-600"
          : "font-semibold text-slate-900";

  return (
    <div className="bg-white rounded-2xl shadow-[0_10px_30px_rgba(2,6,23,0.08)] p-5 border border-slate-200 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs text-slate-500 tracking-wide uppercase">Quotation No.</div>
          <div className="text-lg font-bold text-slate-900">{quotationNo || "-"}</div>
          <div className="text-xs text-slate-500 mt-1">Revision: {subQuotationNo || "-"}</div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${meta.pill}`}>
          {meta.label}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm text-slate-700">
        <div>
          <div className="text-xs uppercase text-slate-400">Status</div>
          <div className={statusClass}>{status || "-"}</div>
        </div>
        <div>
          <div className="text-xs uppercase text-slate-400">Win Status</div>
          <div className={getWinStatusClass(normalizedWinStatus)}>
            {normalizedWinStatus || "Not set"}
          </div>
        </div>
        <div>
          <div className="text-xs uppercase text-slate-400">Shipment</div>
          <div className="font-semibold text-slate-900">{shipmentType || "-"}</div>
        </div>
        <div className="col-span-2">
          <div className="text-xs uppercase text-slate-400">Customer</div>
          <div className="font-semibold text-slate-900 truncate">{customerName || "-"}</div>
        </div>
        <div>
          <div className="text-xs uppercase text-slate-400">Effective</div>
          <div className="font-medium">{formatDate(effectiveDate)}</div>
        </div>
        <div>
          <div className="text-xs uppercase text-slate-400">Valid</div>
          <div className="font-medium">{formatDate(validDate)}</div>
        </div>
      </div>

      {rejectionReason && status === "Revision Required" && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          <span className="font-semibold">Revision Reason:</span> {rejectionReason}
        </div>
      )}

      {canManageWinStatus && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
          <div className="text-xs uppercase text-slate-500">Update Win Status</div>
          <div className="mt-2 flex gap-2">
            {["Win", "Loss"].map((option) => {
              const isActive = normalizedWinStatus === option;
              const activeClass =
                option === "Win"
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-rose-600 bg-rose-600 text-white";
              const idleClass =
                option === "Win"
                  ? "border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50"
                  : "border-rose-200 bg-white text-rose-700 hover:bg-rose-50";

              return (
                <button
                  key={option}
                  type="button"
                  disabled={isUpdatingWinStatus || isActive}
                  onClick={async () => {
                    const token = getToken();
                    if (!token) {
                      alert("Please log in again.");
                      return;
                    }
                    try {
                      setIsUpdatingWinStatus(true);
                      setPendingWinStatus(option);
                      const response = await updateQuotationWinStatus(
                        token,
                        meta.downloadType,
                        resolvedId,
                        option,
                      );
                      const nextWinStatus = response?.quotation?.winStatus || option;
                      onWinStatusUpdated?.(
                        response?.quotation?.id || resolvedId,
                        response?.quotation?.type || normalizedType,
                        nextWinStatus,
                      );
                    } catch (err) {
                      alert(err.message || "Failed to update win status");
                    } finally {
                      setIsUpdatingWinStatus(false);
                      setPendingWinStatus("");
                    }
                  }}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    isActive ? activeClass : idleClass
                  }`}
                >
                  {isUpdatingWinStatus && pendingWinStatus === option ? "Updating..." : option}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex gap-2 pt-2">
        <button
          onClick={() =>
            window.open(buildPreviewWindowUrl(meta.previewPath(resolvedId)), "_blank", "noopener,noreferrer")
          }
          className="flex-1 py-2 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 transition"
        >
          View
        </button>
        {canDownload && (
          <button
            onClick={async () => {
              const token = getToken();
              const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
              try {
                const baseUrl = `${API_URL}/api/quotations/${meta.downloadType}/${resolvedId}/download`;
                const baseName = `${meta.filePrefix}_${quotationNo || resolvedId}`;
                Modal.confirm({
                  title: "Download quotation",
                  content: "Choose a format to download.",
                  okText: "PDF",
                  cancelText: "Excel",
                  centered: true,
                  maskClosable: false,
                  closable: false,
                  okButtonProps: {
                    style: {
                      backgroundColor: "#005BAC",
                      borderColor: "#005BAC",
                      color: "#fff",
                    },
                  },
                  onOk: async () => {
                    try {
                      await downloadWithAuth({
                        url: `${baseUrl}?format=pdf`,
                        token,
                        filename: `${baseName}.pdf`,
                      });
                    } catch (downloadErr) {
                      alert(downloadErr.message || "Download failed");
                    }
                  },
                  onCancel: async () => {
                    try {
                      await downloadWithAuth({
                        url: baseUrl,
                        token,
                        filename: `${baseName}.xlsx`,
                      });
                    } catch (downloadErr) {
                      alert(downloadErr.message || "Download failed");
                    }
                  },
                });
              } catch (err) {
                alert(err.message || "Download failed");
              }
            }}
            className="flex-1 py-2 rounded-lg bg-slate-100 text-slate-900 font-semibold hover:bg-slate-200 transition"
          >
            Download
          </button>
        )}
        {canEdit && (
          <button
            onClick={() => navigate(meta.editPath(resolvedId))}
            className="flex-1 py-2 rounded-lg bg-amber-500 text-white font-semibold hover:bg-amber-600 transition"
          >
            Edit
          </button>
        )}
        {canDuplicate && (
          <button
            type="button"
            title="Duplicate quotation"
            aria-label="Duplicate quotation"
            onClick={() =>
              navigate(meta.createPath(), {
                state: {
                  duplicateFromId: resolvedId,
                },
              })
            }
            className="w-11 shrink-0 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition flex items-center justify-center"
          >
            <CopyOutlined style={{ fontSize: 16 }} />
          </button>
        )}
      </div>
    </div>
  );
}
