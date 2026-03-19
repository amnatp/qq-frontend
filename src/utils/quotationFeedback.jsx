import React from "react";

export const AUTO_GENERATED_FIELD_PLACEHOLDER =
  "Generated when quotation is created";

function getText(value) {
  return String(value || "").trim();
}

function getFirstText(...values) {
  return values.map(getText).find(Boolean) || "";
}

export function getProfileDisplayName(profile) {
  return (
    getFirstText(profile?.name, profile?.username, profile?.email) || "User"
  );
}

export function extractQuotationMeta(payload, headerKeys = []) {
  const candidates = [
    payload?.quotation,
    payload?.doc,
    payload?.data,
    payload,
  ].filter(Boolean);
  const keys = [
    ...headerKeys,
    "header",
    "airHeader",
    "importHeader",
    "triangleHeader",
  ].filter(Boolean);
  const uniqueKeys = [...new Set(keys)];

  for (const candidate of candidates) {
    for (const key of uniqueKeys) {
      const header = candidate?.[key];
      if (!header || typeof header !== "object") continue;
      const quotationNo = getFirstText(header.quotationNo, candidate.quotationNo);
      const revisionNo = getFirstText(
        header.subQuotationNo,
        candidate.subQuotationNo,
      );
      if (quotationNo || revisionNo || Object.keys(header).length) {
        return { header, quotationNo, revisionNo, source: candidate };
      }
    }

    const quotationNo = getFirstText(candidate?.quotationNo);
    const revisionNo = getFirstText(candidate?.subQuotationNo);
    if (quotationNo || revisionNo) {
      return {
        header: candidate,
        quotationNo,
        revisionNo,
        source: candidate,
      };
    }
  }

  return { header: {}, quotationNo: "", revisionNo: "", source: null };
}

export function buildQuotationDetailSummary(header = {}, fallbackText = "") {
  const parts = [
    header.customerName,
    header.loadType || header.shipmentType,
    header.shipmentType2,
    header.inquiryType,
  ]
    .map(getText)
    .filter(Boolean);
  return parts.join(" | ") || getText(fallbackText) || "-";
}

export function buildCreateSuccessTitle(formLabel, userName) {
  const label = getText(formLabel) || "Quotation";
  const actor = getText(userName) || "User";
  return `${label} Created by ${actor}`;
}

export function buildCreateSuccessContent({
  details,
  quotationNo,
  revisionNo,
}) {
  return (
    <div style={{ display: "grid", gap: 6, lineHeight: 1.5 }}>
      <div>
        <strong>Quotation Details:</strong> {getText(details) || "-"}
      </div>
      <div>
        <strong>Quotation Number:</strong> {getText(quotationNo) || "-"}
      </div>
      <div>
        <strong>Revision Number:</strong> {getText(revisionNo) || "-"}
      </div>
    </div>
  );
}
