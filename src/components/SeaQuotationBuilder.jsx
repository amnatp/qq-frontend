import React, { useEffect, useMemo, useRef, useState } from "react";
import { Modal } from "antd";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import carrierData from "../data/carrier.json";
import {
  ActionButton as SharedActionButton,
  buildBaseInputStyle,
  buildPreviewTitle as sharedBuildPreviewTitle,
  FieldControl as SharedFieldControl,
  FieldLabel as SharedFieldLabel,
  FieldShell as SharedFieldShell,
  getTableCellStyle,
  getTableHeaderCellStyle,
  QuotationPageShell,
  SectionCard as SharedSectionCard,
  Spinner as SharedSpinner,
  SubsectionCard as SharedSubsectionCard,
  SummaryBox as SharedSummaryBox,
} from "./quotationFormUi";
import ScheduleFrequencyField from "./ScheduleFrequencyField";
import SearchableUnitSelect from "./SearchableUnitSelect";
import {
  getChargeCodes,
  getLocations,
  getProfile,
  getRateRunnerContacts,
  getRateRunnerCustomers,
  getSeaportByCode,
} from "../api";
import { getToken } from "../auth";
import {
  CONTAINER_TYPE_OPTIONS,
  CURRENCIES,
  DEFAULT_SURCHARGE_REMARK,
  DEFAULT_TRANSPORT_NOTE,
  HAZMAT_CLASS_OPTIONS,
  INQUIRY_TYPE_OPTIONS,
  LCL_UNIT_OPTIONS,
  LOAD_TYPE_OPTIONS,
  ORIGIN_DESCRIPTION,
  STACKABLE_OPTIONS,
  calculateChargeRowTotal,
  calculateDimensionVolume,
  calculateOceanRowTotal,
  calculateTransportRowTotal,
  createEmptyChargeRow,
  createEmptyDimensionRow,
  createEmptyOceanRow,
  createEmptyTransportRow,
  filterFilledRows,
  formatCurrencyTotals,
  formatNumber,
  getContainerQuantities,
  getDimensionOptions,
  getDimensionString,
  getTotalVolume,
  groupTotalsByCurrency,
  isValidUNNumber,
  mergeCurrencyTotals,
  sanitizeDecimalInput,
  sanitizeIntegerInput,
  sanitizeUNNumber,
  toNumber,
} from "../utils/seaExportCalculations";
import {
  AUTO_GENERATED_FIELD_PLACEHOLDER,
  buildCreateSuccessContent,
  buildCreateSuccessTitle,
  buildQuotationDetailSummary,
  extractQuotationMeta,
  getProfileDisplayName,
} from "../utils/quotationFeedback";
import {
  buildFormDraftKey,
  useLocalFormDraft,
} from "../hooks/useLocalFormDraft";
import { ATTENTION_TITLE_OPTIONS } from "../constants/attentionTitleOptions";
import { normalizeScheduleFrequencyValue } from "../utils/scheduleFrequency";
import { preventSubmitOnEnter } from "../utils/formSubmitGuards";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
const SEAPORT_DATALIST_ID = "sea-export-seaport-options";
const SHIPPING_LINE_DATALIST_ID = "sea-export-shippingline-options";
const LOCATION_DATALIST_ID = "sea-export-location-options";
const CHARGE_CODE_DATALIST_ID = "sea-export-charge-code-options";
const RR_HEADER_CUSTOMER_DATALIST_ID = "sea-export-header-customer-options";
const RR_CONSIGNED_CUSTOMER_DATALIST_ID =
  "sea-export-consigned-customer-options";
const RR_ACTUAL_CUSTOMER_DATALIST_ID = "sea-export-actual-customer-options";
const RR_CONTACT_DATALIST_ID = "sea-export-contact-options";
const PROPOSED_COMPANY = "WICE Logistics Public Company Limited";
const DEFAULT_LOCAL_REMARK = "***Subject to VAT 7%***";
const MODE_INTRO_TEXT = {
  export:
    "Firstly, we really appreciate you so much for your inquiry. We would like to offer you our export rate as per the following details:",
  import:
    "Firstly, we really appreciate you so much for your inquiry. We would like to offer you our import rate as per the following details:",
  triangle:
    "Firstly, we really appreciate you so much for your inquiry. We would like to offer you our triangle rate as per the following details:",
};
const SEA_FORM_CONFIG = {
  export: {
    mode: "export",
    quotationType: "SeaExport",
    headerKey: "header",
    previewType: "export",
    nextQuotationType: "SeaExport",
    createEndpoint: () => `${API_URL}/api/quotations`,
    updateEndpoint: (id) => `${API_URL}/api/quotations/export/${id}`,
    shellTitle: "SEA Export Form",
    headingTitle: "Export Sea Freight's Quotation",
    modalTitle: "SEA Export Quotation",
    legacy: {
      ocean: "oceanFreight",
      local: "localCharge",
      customs: "customsClearance",
      transport: "transportCharge",
      others: "othersCharge",
    },
  },
  import: {
    mode: "import",
    quotationType: "SeaImport",
    headerKey: "importHeader",
    previewType: "import",
    nextQuotationType: "SeaImport",
    createEndpoint: () => `${API_URL}/api/quotations/import`,
    updateEndpoint: (id) => `${API_URL}/api/quotations/import/${id}`,
    shellTitle: "SEA Import Form",
    headingTitle: "Import Sea Freight's Quotation",
    modalTitle: "SEA Import Quotation",
    legacy: {
      ocean: "oceanFreight",
      local: "localCharge",
      customs: "customsClearance",
      transport: "transportCharge",
      others: "othersCharge",
    },
  },
  triangle: {
    mode: "triangle",
    quotationType: "SeaTriangle",
    headerKey: "triangleHeader",
    previewType: "triangle",
    nextQuotationType: "SeaTriangle",
    createEndpoint: () => `${API_URL}/api/sea-triangle-quotations`,
    updateEndpoint: (id) => `${API_URL}/api/quotations/triangle/${id}`,
    shellTitle: "SEA Triangle Form",
    headingTitle: "Triangle Sea Freight's Quotation",
    modalTitle: "SEA Triangle Quotation",
    legacy: {
      ocean: "triangleOceanFreight",
      local: "triangleLocalCharge",
      customs: "triangleCustomsClearance",
      transport: "triangleTransportCharge",
      others: "triangleOthersCharge",
    },
  },
};

const WICE_COLORS = {
  primary: "#005BAC",
  primaryDark: "#003B70",
  secondary: "#00ADEF",
  accent: "#F9B233",
  background: "#F4F8FB",
  border: "#D8E2EE",
  surface: "#FFFFFF",
  surfaceAlt: "#EEF5FB",
  surfaceStrong: "#E4F1FB",
  ring: "rgba(0, 91, 172, 0.14)",
  text: "#1F2A37",
  muted: "#667085",
  error: "#D92D20",
  success: "#039855",
};

const DEFAULT_FOOTER_REMARK =
  "Hope the above offer is of interest to you and should you have any inquiry, please feel free to contact us. Look forward to serving you soon.";

const STATUS_OPTIONS = [
  "Pending",
  "Postponed",
  "Cancelled",
  "Won",
  "Lost",
];

const INCOTERMS = [
  "DDP",
  "EXW",
  "FCA",
  "FAS",
  "FOB",
  "CFR",
  "CIF",
  "CPT",
  "CIP",
  "DAT",
  "DAP",
];

const SEA_SHIPMENT_TYPE_OPTIONS = ["FH", "RO", "HA"];
const LOAD_TYPE_VALUES = new Set(LOAD_TYPE_OPTIONS);
const SEA_SHIPMENT_TYPE_VALUES = new Set(SEA_SHIPMENT_TYPE_OPTIONS);
const TRANSPORT_RATE_FIELDS = [
  { rateField: "wheels4", quantityField: "wheels4Quantity", label: "4 Wheels" },
  { rateField: "wheels6", quantityField: "wheels6Quantity", label: "6 Wheels" },
  { rateField: "wheels10", quantityField: "wheels10Quantity", label: "10 Wheels" },
  { rateField: "trailer20", quantityField: "trailer20Quantity", label: "Trailer 20'" },
  { rateField: "trailer40", quantityField: "trailer40Quantity", label: "Trailer 40'" },
];

function normalizeOptionValue(value, allowedValues) {
  const normalized = String(value || "").trim().toUpperCase();
  return allowedValues.has(normalized) ? normalized : "";
}

function getNormalizedLoadType(value) {
  return normalizeOptionValue(value, LOAD_TYPE_VALUES);
}

function getNormalizedLegacyShipmentType(value) {
  return normalizeOptionValue(value, SEA_SHIPMENT_TYPE_VALUES);
}

function getCurrentTimeString() {
  const now = new Date();
  let hours = now.getHours();
  const minutes = now.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "pm" : "am";
  hours = hours % 12;
  hours = hours || 12;
  return `${hours.toString().padStart(2, "0")}.${minutes} ${ampm}`;
}

function getCurrentDateString() {
  return new Date().toISOString().slice(0, 10);
}

function normalizeDateInput(value) {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? String(value)
    : parsed.toISOString().slice(0, 10);
}

function buildAttentionDisplayName(header) {
  const title = String(header?.attentionTitle || "").trim();
  const surname = String(header?.attentionSurname || "").trim();
  const name = String(header?.attentionName || "").trim();
  const nickname = String(header?.attentionNickname || "").trim();
  const main = [title, surname, name].filter(Boolean).join(" ").trim();
  const nicknamePart = nickname
    ? [title, nickname].filter(Boolean).join(" ").trim()
    : "";
  if (nicknamePart && main) return `${main} (${nicknamePart})`;
  return main || nicknamePart;
}

function normalizeCustomerName(value) {
  return String(value || "").trim().toLowerCase();
}

function findCustomerByName(list, name) {
  const target = normalizeCustomerName(name);
  if (!target) return null;
  return (
    list.find(
      (customer) => normalizeCustomerName(customer?.cus_name) === target,
    ) || null
  );
}

function getMatchingCustomers(list, query) {
  const target = normalizeCustomerName(query);
  if (target.length < 2) return [];
  return list
    .filter(
      (customer) => normalizeCustomerName(customer?.cus_name).includes(target),
    )
    .slice(0, 50);
}

function normalizeContactName(value) {
  return String(value || "").trim().toLowerCase();
}

function findContactByName(list, name) {
  const target = normalizeContactName(name);
  if (!target) return null;
  return (
    list.find(
      (contact) => normalizeContactName(contact?.ct_name) === target,
    ) || null
  );
}

function emptyHeaderState() {
  return {
    dateOfIssue: "",
    timeOfIssue: "",
    quotationNo: "",
    subQuotationNo: "",
    quotationStatus: "Pending",
    rejectionReason: "",
    incoterm: "",
    quotationEffective: "",
    quotationValid: "",
    shipmentType: "",
    shipmentType2: "",
    inquiryType: "",
    inquiryNo: "",
    loadType: "FCL",
    customerName: "",
    consignedShipmentBy: "",
    consignedShipmentById: "",
    actualCustomer: "",
    actualCustomerId: "",
    verticalCustomer: "",
    verticalConsigned: "",
    verticalActual: "",
    attentionTitle: "",
    attentionName: "",
    attentionSurname: "",
    attentionNickname: "",
    phoneNumber: "",
    officeNumber: "",
    ext: "",
  };
}

function emptyCargoInformation() {
  return {
    goodsDescription: "",
    quantities: {
      quantity20: "",
      quantity40: "",
      quantity45: "",
    },
    lclQuantity: "",
    lclUnit: "",
    dimensions: [createEmptyDimensionRow()],
    weightKg: "",
    specialConditions: {
      temperatureRange: "",
      hazmatClass: "",
      unNumber: "",
      stackable: "",
    },
  };
}

function normalizeStoredNumericText(value, { allowDecimal = false } = {}) {
  if (value === null || value === undefined || value === "") return "";
  const numericValue = Number(String(value).replace(/,/g, ""));
  if (Number.isFinite(numericValue)) {
    return allowDecimal
      ? sanitizeDecimalInput(String(numericValue))
      : String(Math.round(numericValue));
  }
  return allowDecimal ? sanitizeDecimalInput(value) : sanitizeIntegerInput(value);
}

function extractShippingLineCode(value) {
  return String(value || "").split("-")[0].trim().toUpperCase();
}

function normalizeCargoInformation(cargo = {}) {
  const quantities = cargo.quantities || {};
  const specialConditions = cargo.specialConditions || {};
  return {
    ...emptyCargoInformation(),
    ...cargo,
    quantities: {
      quantity20: normalizeStoredNumericText(
        quantities.quantity20 ?? quantities["20"],
      ),
      quantity40: normalizeStoredNumericText(
        quantities.quantity40 ?? quantities["40"],
      ),
      quantity45: normalizeStoredNumericText(
        quantities.quantity45 ?? quantities["45"],
      ),
    },
    lclQuantity: normalizeStoredNumericText(cargo.lclQuantity),
    lclUnit: cargo.lclUnit ?? "",
    dimensions:
      Array.isArray(cargo.dimensions) && cargo.dimensions.length
        ? cargo.dimensions.map(normalizeDimensionRow)
        : [createEmptyDimensionRow()],
    weightKg: normalizeStoredNumericText(cargo.weightKg),
    specialConditions: {
      temperatureRange: normalizeStoredNumericText(
        specialConditions.temperatureRange,
      ),
      hazmatClass: specialConditions.hazmatClass ?? "",
      unNumber: specialConditions.unNumber ?? "",
      stackable: specialConditions.stackable ?? "",
    },
  };
}

function getSeaFormConfig(mode) {
  return SEA_FORM_CONFIG[mode] || SEA_FORM_CONFIG.export;
}

function getDocumentHeader(doc, headerKey) {
  return (
    doc?.[headerKey] ||
    doc?.header ||
    doc?.importHeader ||
    doc?.triangleHeader ||
    {}
  );
}

function normalizeChargeRow(row = {}, currency = "THB") {
  return {
    ...createEmptyChargeRow(currency),
    ...row,
    rate20: normalizeStoredNumericText(row.rate20 ?? row.rates?.["20"], {
      allowDecimal: true,
    }),
    quantity20:
      normalizeStoredNumericText(
        row.quantity20 ?? row.quantities?.quantity20 ?? row.quantities?.["20"],
      ),
    rate40: normalizeStoredNumericText(row.rate40 ?? row.rates?.["40"], {
      allowDecimal: true,
    }),
    quantity40:
      normalizeStoredNumericText(
        row.quantity40 ?? row.quantities?.quantity40 ?? row.quantities?.["40"],
      ),
    rate45: normalizeStoredNumericText(row.rate45 ?? row.rates?.["45"], {
      allowDecimal: true,
    }),
    quantity45:
      normalizeStoredNumericText(
        row.quantity45 ?? row.quantities?.quantity45 ?? row.quantities?.["45"],
      ),
    rateLCL: normalizeStoredNumericText(row.rateLCL ?? row.rates?.LCL, {
      allowDecimal: true,
    }),
    itemChargeCode: row.itemChargeCode ?? row.code ?? "",
    itemChargeName: row.itemChargeName ?? row.name ?? "",
    remark: row.remark ?? row.remarks ?? "",
    inquiryNo: row.inquiryNo ?? "",
    total: "",
  };
}

function normalizeTransportRow(row = {}, currency = "THB") {
  return {
    ...createEmptyTransportRow(currency),
    ...row,
    itemChargeCode: row.itemChargeCode ?? row.code ?? "",
    itemChargeName: row.itemChargeName ?? row.name ?? "",
    fromCity: row.fromCity ?? row.originCity ?? "",
    fromAddress: row.fromAddress ?? row.pickupAddress ?? "",
    toCity: row.toCity ?? row.destinationCity ?? "",
    toAddress: row.toAddress ?? row.deliveryAddress ?? "",
    wheels4: normalizeStoredNumericText(row.wheels4),
    wheels4Quantity: normalizeStoredNumericText(
      row.wheels4Quantity ?? row.quantities?.wheels4,
    ),
    wheels6: normalizeStoredNumericText(row.wheels6),
    wheels6Quantity: normalizeStoredNumericText(
      row.wheels6Quantity ?? row.quantities?.wheels6,
    ),
    wheels10: normalizeStoredNumericText(row.wheels10),
    wheels10Quantity: normalizeStoredNumericText(
      row.wheels10Quantity ?? row.quantities?.wheels10,
    ),
    trailer20: normalizeStoredNumericText(row.trailer20),
    trailer20Quantity: normalizeStoredNumericText(
      row.trailer20Quantity ?? row.quantities?.trailer20,
    ),
    trailer40: normalizeStoredNumericText(row.trailer40),
    trailer40Quantity: normalizeStoredNumericText(
      row.trailer40Quantity ?? row.quantities?.trailer40,
    ),
    remark: row.remark ?? row.remarks ?? "",
    total: "",
  };
}

function normalizeOceanRow(row = {}, currency = "USD") {
  return {
    ...createEmptyOceanRow(currency),
    ...row,
    placeOfReceiptCode: row.placeOfReceiptCode ?? row.originPortCode ?? "",
    placeOfReceiptName: row.placeOfReceiptName ?? row.placeOfReceive ?? "",
    portOfLoadingCode: row.portOfLoadingCode ?? row.originPortCode ?? "",
    portOfLoadingName: row.portOfLoadingName ?? row.originPortName ?? "",
    portOfDischargeCode:
      row.portOfDischargeCode ?? row.destinationPortCode ?? "",
    portOfDischargeName:
      row.portOfDischargeName ?? row.destinationPortName ?? "",
    placeOfDeliveryCode: row.placeOfDeliveryCode ?? "",
    placeOfDeliveryName: row.placeOfDeliveryName ?? "",
    rate20: normalizeStoredNumericText(row.rate20 ?? row.rates?.["20"]),
    rate40: normalizeStoredNumericText(row.rate40 ?? row.rates?.["40"]),
    rate45: normalizeStoredNumericText(row.rate45 ?? row.rates?.["45"]),
    rateLCL: normalizeStoredNumericText(row.rateLCL ?? row.rates?.LCL, {
      allowDecimal: true,
    }),
    dimensionId: row.dimensionId ?? "",
    dimension: row.dimension ?? "",
    volumeCBM: normalizeStoredNumericText(row.volumeCBM, {
      allowDecimal: true,
    }),
    shippingLine: extractShippingLineCode(
      row.shippingLineCode ?? row.shippingLine,
    ),
    etd: normalizeScheduleFrequencyValue(
      row.etd ?? row.effectiveRate ?? normalizeDateInput(row.effectiveRateDate),
    ),
    cls: normalizeScheduleFrequencyValue(
      row.cls ?? row.validityRate ?? normalizeDateInput(row.validityRateDate),
      { includeTime: true },
    ),
    freetimeDay: row.freetimeDay ?? "",
    remark: row.remark ?? row.remarks ?? "",
    inquiryNo: row.inquiryNo ?? "",
    total: "",
  };
}

function normalizeDimensionRow(row = {}) {
  return {
    ...createEmptyDimensionRow(),
    ...row,
    width: normalizeStoredNumericText(row.width),
    length: normalizeStoredNumericText(row.length),
    height: normalizeStoredNumericText(row.height),
  };
}

function toOptionalNumber(value) {
  return value === "" || value === null || value === undefined
    ? undefined
    : toNumber(value);
}

function toOptionalText(value) {
  const text = String(value ?? "").trim();
  return text === "" ? undefined : text;
}

function getOceanRateValue(row = {}, key) {
  if (row?.[key] !== undefined && row?.[key] !== null && row?.[key] !== "") {
    return toOptionalNumber(row[key]);
  }
  return toOptionalNumber(row?.rates?.[key.replace("rate", "")] ?? row?.rates?.[key]);
}

function createPayloadChargeRows(rows, cargoInformation, loadType) {
  return filterFilledRows(rows).map((row) => ({
    itemChargeCode: row.itemChargeCode,
    itemChargeName: row.itemChargeName,
    code: row.itemChargeCode,
    name: row.itemChargeName,
    currency: row.currency,
    rate20: toOptionalNumber(row.rate20),
    quantity20: toOptionalNumber(row.quantity20),
    rate40: toOptionalNumber(row.rate40),
    quantity40: toOptionalNumber(row.quantity40),
    rate45: toOptionalNumber(row.rate45),
    quantity45: toOptionalNumber(row.quantity45),
    rateLCL: toOptionalNumber(row.rateLCL),
    rates: {
      20: toOptionalNumber(row.rate20),
      40: toOptionalNumber(row.rate40),
      45: toOptionalNumber(row.rate45),
      LCL: toOptionalNumber(row.rateLCL),
    },
    quantities: {
      20: toOptionalNumber(row.quantity20),
      40: toOptionalNumber(row.quantity40),
      45: toOptionalNumber(row.quantity45),
    },
    containerType: row.containerType,
    unit: row.unit,
    remark: row.remark,
    remarks: row.remark,
    inquiryNo: row.inquiryNo,
    total: calculateChargeRowTotal(row, cargoInformation, loadType),
  }));
}

function createPayloadTransportRows(rows, cargoInformation) {
  return filterFilledRows(rows).map((row) => ({
    itemChargeCode: row.itemChargeCode,
    itemChargeName: row.itemChargeName,
    code: row.itemChargeCode,
    name: row.itemChargeName,
    fromCity: row.fromCity,
    fromAddress: row.fromAddress,
    toCity: row.toCity,
    toAddress: row.toAddress,
    originCity: row.fromCity,
    pickupAddress: row.fromAddress,
    destinationCity: row.toCity,
    deliveryAddress: row.toAddress,
    currency: row.currency,
    wheels4: toOptionalNumber(row.wheels4),
    wheels4Quantity: toOptionalNumber(row.wheels4Quantity),
    wheels6: toOptionalNumber(row.wheels6),
    wheels6Quantity: toOptionalNumber(row.wheels6Quantity),
    wheels10: toOptionalNumber(row.wheels10),
    wheels10Quantity: toOptionalNumber(row.wheels10Quantity),
    trailer20: toOptionalNumber(row.trailer20),
    trailer20Quantity: toOptionalNumber(row.trailer20Quantity),
    trailer40: toOptionalNumber(row.trailer40),
    trailer40Quantity: toOptionalNumber(row.trailer40Quantity),
    containerType: row.containerType,
    unit: row.unit,
    remark: row.remark,
    remarks: row.remark,
    total: calculateTransportRowTotal(row, cargoInformation),
  }));
}

function createPayloadOceanRows(rows, cargoInformation, loadType) {
  return filterFilledRows(rows).map((row) => ({
    placeOfReceiptCode: row.placeOfReceiptCode,
    placeOfReceiptName: row.placeOfReceiptName,
    portOfLoadingCode: row.portOfLoadingCode,
    portOfLoadingName: row.portOfLoadingName,
    portOfDischargeCode: row.portOfDischargeCode,
    portOfDischargeName: row.portOfDischargeName,
    placeOfDeliveryCode: row.placeOfDeliveryCode,
    placeOfDeliveryName: row.placeOfDeliveryName,
    finalDestination: row.finalDestination,
    currency: row.currency,
    rate20: toOptionalNumber(row.rate20),
    rate40: toOptionalNumber(row.rate40),
    rate45: toOptionalNumber(row.rate45),
    rateLCL: toOptionalNumber(row.rateLCL),
    rates: {
      20: toOptionalNumber(row.rate20),
      40: toOptionalNumber(row.rate40),
      45: toOptionalNumber(row.rate45),
      LCL: toOptionalNumber(row.rateLCL),
    },
    containerType: row.containerType,
    dimensionId: row.dimensionId,
    dimension: row.dimension,
    volumeCBM: toOptionalNumber(row.volumeCBM),
    shippingLine: row.shippingLine,
    etd: row.etd || "",
    cls: row.cls || "",
    transitTime: row.transitTime,
    freetimeDEM: toOptionalText(row.freetimeDEM),
    freetimeDET: toOptionalText(row.freetimeDET),
    freetimeDay: toOptionalNumber(row.freetimeDay),
    remark: row.remark,
    remarks: row.remark,
    inquiryNo: row.inquiryNo,
    total: calculateOceanRowTotal(row, cargoInformation, loadType),
    originPortCode: row.portOfLoadingCode,
    originPortName: row.portOfLoadingName,
    destinationPortCode: row.portOfDischargeCode,
    destinationPortName: row.portOfDischargeName,
  }));
}

function normalizeLegacyImportDate(value, fallback = "") {
  const normalizedValue = normalizeDateInput(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(normalizedValue)) return normalizedValue;
  const normalizedFallback = normalizeDateInput(fallback);
  return /^\d{4}-\d{2}-\d{2}$/.test(normalizedFallback) ? normalizedFallback : "";
}

function buildLegacyOceanRows(rows, mode, header = {}) {
  return filterFilledRows(rows).map((row) => ({
    originPortCode:
      row.portOfLoadingCode || row.originPortCode || row.placeOfReceiptCode || "",
    originPortName:
      row.portOfLoadingName || row.originPortName || row.placeOfReceiptName || "",
    destinationPortCode:
      row.portOfDischargeCode || row.destinationPortCode || "",
    destinationPortName:
      row.portOfDischargeName || row.destinationPortName || "",
    via: row.via || "",
    ...(mode === "triangle"
      ? { finalDestination: row.finalDestination || "" }
      : {
          placeOfReceive:
            row.placeOfReceiptName || row.placeOfReceiptCode || "",
        }),
    currency: row.currency,
    rates: {
      20: getOceanRateValue(row, "rate20"),
      40: getOceanRateValue(row, "rate40"),
      45: getOceanRateValue(row, "rate45"),
      LCL: getOceanRateValue(row, "rateLCL"),
    },
    containerType: row.containerType,
    shippingLine: row.shippingLine,
    transitTime: row.transitTime,
    freetimeDEM: row.freetimeDEM,
    freetimeDET: row.freetimeDET,
    freetimeDay: row.freetimeDay,
    ...(mode === "triangle"
      ? {
          effectiveRate: row.etd || "",
          validityRate: row.cls || "",
        }
      : {
          effectiveRateDate: normalizeLegacyImportDate(
            row.effectiveRateDate,
            header.quotationEffective,
          ),
          validityRateDate: normalizeLegacyImportDate(
            row.validityRateDate,
            header.quotationValid,
          ),
        }),
    inquiryNo: row.inquiryNo,
    remarks: row.remark || row.remarks || "",
  }));
}

function buildCompatibilityPayload(
  config,
  {
    nextHeader,
    nextCargoInformation,
    nextOriginCharge,
    nextFreightCharge,
    nextDestinationCharge,
    creditTermDays,
    footerRemark,
    signatureProposed,
    signatureApproved,
    oceanFreightRows,
    oceanSurchargeRemark,
    originLocalRows,
    originCustomsRows,
    originTransportRows,
  },
) {
  const payload = {
    type: config.quotationType,
    [config.headerKey]: nextHeader,
    cargoInformation: nextCargoInformation,
    originCharge: nextOriginCharge,
    freightCharge: nextFreightCharge,
    destinationCharge: nextDestinationCharge,
    creditTermDays: toNumber(creditTermDays) || 0,
    footerRemark,
    signatureProposed,
    signatureApproved,
  };

  if (config.mode === "export") {
    return payload;
  }

  payload[config.legacy.ocean] = {
    rows: buildLegacyOceanRows(
      nextFreightCharge.oceanFreightCharge?.rows || oceanFreightRows,
      config.mode,
      nextHeader,
    ),
    remarks: oceanSurchargeRemark || DEFAULT_SURCHARGE_REMARK,
  };
  payload[config.legacy.local] = {
    rows: nextOriginCharge.localChargeAtOrigin?.rows || [],
    remarks:
      nextOriginCharge.localChargeAtOrigin?.remarks || DEFAULT_LOCAL_REMARK,
  };
  payload[config.legacy.customs] = {
    rows: nextOriginCharge.customsClearanceChargeAtOrigin?.rows || [],
  };
  payload[config.legacy.transport] = {
    rows: nextOriginCharge.domesticTransportChargeAtOrigin?.rows || [],
    notes: nextOriginCharge.domesticTransportChargeAtOrigin?.notes || "",
  };
  payload[config.legacy.others] = {
    rows: nextFreightCharge.oceanFreightSurcharge?.rows || [],
    remarks: nextFreightCharge.oceanFreightSurcharge?.remarks || "",
  };

  if (!payload[config.legacy.local].rows.length) {
    payload[config.legacy.local].rows = createPayloadChargeRows(
      originLocalRows,
      nextCargoInformation,
      nextHeader.loadType,
    );
  }
  if (!payload[config.legacy.customs].rows.length) {
    payload[config.legacy.customs].rows = createPayloadChargeRows(
      originCustomsRows,
      nextCargoInformation,
      nextHeader.loadType,
    );
  }
  if (!payload[config.legacy.transport].rows.length) {
    payload[config.legacy.transport].rows = createPayloadTransportRows(
      originTransportRows,
      nextCargoInformation,
    );
  }

  return payload;
}

function SectionCard(props) {
  return <SharedSectionCard colors={WICE_COLORS} {...props} />;
}

function FieldLabel(props) {
  return <SharedFieldLabel colors={WICE_COLORS} {...props} />;
}

function baseInputStyle(hasError = false, options = {}) {
  return buildBaseInputStyle(WICE_COLORS, hasError, options);
}

function buildPreviewTitle(value, label) {
  return sharedBuildPreviewTitle(value, label);
}

function Spinner(props) {
  return <SharedSpinner colors={WICE_COLORS} {...props} />;
}

function FieldControl(props) {
  return <SharedFieldControl colors={WICE_COLORS} {...props} />;
}

function SubsectionCard(props) {
  return <SharedSubsectionCard colors={WICE_COLORS} {...props} />;
}

function FieldShell(props) {
  return <SharedFieldShell colors={WICE_COLORS} {...props} />;
}

function SummaryBox(props) {
  return (
    <SharedSummaryBox
      colors={WICE_COLORS}
      formatTotals={formatCurrencyTotals}
      {...props}
    />
  );
}

function tableInputStyle(width = 120) {
  return {
    ...baseInputStyle(false, { compact: true }),
    minWidth: width,
  };
}

function tableReadonlyInputStyle(width = 120) {
  return {
    ...tableInputStyle(width),
    background: WICE_COLORS.surfaceAlt,
  };
}

function ActionButton(props) {
  return <SharedActionButton colors={WICE_COLORS} {...props} />;
}

export default function SeaQuotationBuilder({ mode = "export" }) {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const config = getSeaFormConfig(mode);
  const duplicateSourceId =
    !isEdit && location.state?.duplicateFromId
      ? String(location.state.duplicateFromId).trim()
      : "";
  const hasDuplicatePrefill = Boolean(duplicateSourceId);

  const [header, setHeader] = useState(() => ({
    ...emptyHeaderState(),
    dateOfIssue: getCurrentDateString(),
    timeOfIssue: "",
  }));
  const [cargoInformation, setCargoInformation] = useState(emptyCargoInformation);
  const [originLocalRows, setOriginLocalRows] = useState([
    createEmptyChargeRow(),
  ]);
  const [originCustomsRows, setOriginCustomsRows] = useState([
    createEmptyChargeRow(),
  ]);
  const [originTransportRows, setOriginTransportRows] = useState([
    createEmptyTransportRow(),
  ]);
  const [oceanFreightRows, setOceanFreightRows] = useState([
    createEmptyOceanRow(),
  ]);
  const [oceanSurchargeRows, setOceanSurchargeRows] = useState([
    createEmptyChargeRow(),
  ]);
  const [destinationLocalRows, setDestinationLocalRows] = useState([
    createEmptyChargeRow(),
  ]);
  const [destinationCustomsRows, setDestinationCustomsRows] = useState([
    createEmptyChargeRow(),
  ]);
  const [destinationTransportRows, setDestinationTransportRows] = useState([
    createEmptyTransportRow(),
  ]);
  const [oceanSurchargeRemark, setOceanSurchargeRemark] = useState(
    DEFAULT_SURCHARGE_REMARK,
  );
  const [originTransportNotes, setOriginTransportNotes] = useState(
    DEFAULT_TRANSPORT_NOTE,
  );
  const [destinationTransportNotes, setDestinationTransportNotes] = useState(
    DEFAULT_TRANSPORT_NOTE,
  );
  const [creditTermDays, setCreditTermDays] = useState("30");
  const [footerRemark, setFooterRemark] = useState(DEFAULT_FOOTER_REMARK);
  const [draftReady, setDraftReady] = useState(!isEdit && !hasDuplicatePrefill);
  const [signatureProposed, setSignatureProposed] = useState({
    name: "",
    company: "",
    phoneNo: "",
    officeNo: "",
    ext: "",
  });
  const [signatureApproved, setSignatureApproved] = useState({
    name: "",
    company: "",
    phoneNo: "",
    officeNo: "",
    ext: "",
  });
  const [errors, setErrors] = useState({});
  const [fail, setFail] = useState("");
  const [loading, setLoading] = useState(false);
  const [rrCustomersLoading, setRrCustomersLoading] = useState(true);
  const [rrContactsLoading, setRrContactsLoading] = useState(false);
  const [rrCustomersError, setRrCustomersError] = useState("");
  const [rrContactsError, setRrContactsError] = useState("");
  const [apiLoadingFields, setApiLoadingFields] = useState({});
  const [rrCustomers, setRrCustomers] = useState([]);
  const [rrContacts, setRrContacts] = useState([]);
  const [shippingLineOptions, setShippingLineOptions] = useState([]);
  const [chargeCodeOptions, setChargeCodeOptions] = useState([]);
  const [locationOptions, setLocationOptions] = useState([]);
  const [seaportOptions, setSeaportOptions] = useState([]);
  const [currentUserName, setCurrentUserName] = useState("");

  const formRef = useRef(null);
  const inquiryPrefillRef = useRef(false);
  const duplicatePrefillRef = useRef(false);
  const proposedTouchedRef = useRef({
    name: false,
    company: false,
    phoneNo: false,
    officeNo: false,
    ext: false,
  });
  const approvedTouchedRef = useRef({
    name: false,
    company: false,
    phoneNo: false,
    officeNo: false,
    ext: false,
  });
  const seaportCacheRef = useRef(new Map());
  const seaportInflightRef = useRef(new Map());
  const seaportQueryRef = useRef("");
  const locationCacheRef = useRef(new Map());
  const locationInflightRef = useRef(new Map());
  const locationQueryRef = useRef("");
  const chargeCodeCacheRef = useRef(new Map());
  const chargeCodeInflightRef = useRef(new Map());
  const chargeCodeQueryRef = useRef("");

  function getRowFieldErrorKey(sectionKey, index, field) {
    return `${sectionKey}.${index}.${field}`;
  }

  function getFieldLabel(field) {
    return {
      itemChargeCode: "Item Charge",
      currency: "Currency",
      containerType: "Container Type",
      unit: "Unit",
      inquiryNo: "Inquiry",
    }[field] || field;
  }

  function scrollToFirstError(nextErrors) {
    const [firstField] = Object.keys(nextErrors || {});
    if (!firstField) return;
    const target =
      formRef.current?.querySelector(`[data-field="${firstField}"]`) ||
      document.querySelector(`[data-field="${firstField}"]`);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    if (typeof target.focus === "function") {
      try {
        target.focus({ preventScroll: true });
      } catch {
        target.focus();
      }
    }
  }

  const draftStorageKey = useMemo(
    () =>
      buildFormDraftKey(
        `sea-${String(config.quotationType || "export").toLowerCase()}`,
        isEdit ? id : "",
      ),
    [config.quotationType, id, isEdit],
  );

  const draftSnapshot = useMemo(
    () => ({
      header,
      cargoInformation,
      originLocalRows,
      originCustomsRows,
      originTransportRows,
      oceanFreightRows,
      oceanSurchargeRows,
      destinationLocalRows,
      destinationCustomsRows,
      destinationTransportRows,
      oceanSurchargeRemark,
      originTransportNotes,
      destinationTransportNotes,
      creditTermDays,
      footerRemark,
      signatureProposed,
      signatureApproved,
    }),
    [
      creditTermDays,
      cargoInformation,
      destinationCustomsRows,
      destinationLocalRows,
      destinationTransportNotes,
      destinationTransportRows,
      footerRemark,
      header,
      oceanFreightRows,
      oceanSurchargeRemark,
      oceanSurchargeRows,
      originCustomsRows,
      originLocalRows,
      originTransportNotes,
      originTransportRows,
      signatureApproved,
      signatureProposed,
    ],
  );

  const { clearDraft } = useLocalFormDraft({
    storageKey: draftStorageKey,
    data: draftSnapshot,
    enabled: true,
    ready: draftReady,
    restoreEnabled: !isEdit && !hasDuplicatePrefill,
    onRestore: (draft) => {
      if (!draft || typeof draft !== "object") return;
      if (draft.header) {
        setHeader((prev) => ({
          ...prev,
          ...draft.header,
          timeOfIssue: isEdit ? draft.header.timeOfIssue || "" : "",
        }));
      }
      if (draft.cargoInformation) {
        setCargoInformation((prev) =>
          normalizeCargoInformation({
            ...prev,
            ...draft.cargoInformation,
            quantities: {
              ...prev.quantities,
              ...(draft.cargoInformation.quantities || {}),
            },
            specialConditions: {
              ...prev.specialConditions,
              ...(draft.cargoInformation.specialConditions || {}),
            },
          }),
        );
      }
      if (Array.isArray(draft.originLocalRows)) {
        setOriginLocalRows(
          draft.originLocalRows.length
            ? draft.originLocalRows.map((row) => normalizeChargeRow(row, "THB"))
            : [createEmptyChargeRow()],
        );
      }
      if (Array.isArray(draft.originCustomsRows)) {
        setOriginCustomsRows(
          draft.originCustomsRows.length
            ? draft.originCustomsRows.map((row) => normalizeChargeRow(row, "THB"))
            : [createEmptyChargeRow()],
        );
      }
      if (Array.isArray(draft.originTransportRows)) {
        setOriginTransportRows(
          draft.originTransportRows.length
            ? draft.originTransportRows.map((row) =>
                normalizeTransportRow(row, "THB"),
              )
            : [createEmptyTransportRow()],
        );
      }
      if (Array.isArray(draft.oceanFreightRows)) {
        setOceanFreightRows(
          draft.oceanFreightRows.length
            ? draft.oceanFreightRows.map((row) => normalizeOceanRow(row, "USD"))
            : [createEmptyOceanRow()],
        );
      }
      if (Array.isArray(draft.oceanSurchargeRows)) {
        setOceanSurchargeRows(
          draft.oceanSurchargeRows.length
            ? draft.oceanSurchargeRows.map((row) => normalizeChargeRow(row, "USD"))
            : [createEmptyChargeRow()],
        );
      }
      if (Array.isArray(draft.destinationLocalRows)) {
        setDestinationLocalRows(
          draft.destinationLocalRows.length
            ? draft.destinationLocalRows.map((row) =>
                normalizeChargeRow(row, "USD"),
              )
            : [createEmptyChargeRow()],
        );
      }
      if (Array.isArray(draft.destinationCustomsRows)) {
        setDestinationCustomsRows(
          draft.destinationCustomsRows.length
            ? draft.destinationCustomsRows.map((row) =>
                normalizeChargeRow(row, "USD"),
              )
            : [createEmptyChargeRow()],
        );
      }
      if (Array.isArray(draft.destinationTransportRows)) {
        setDestinationTransportRows(
          draft.destinationTransportRows.length
            ? draft.destinationTransportRows.map((row) =>
                normalizeTransportRow(row, "USD"),
              )
            : [createEmptyTransportRow()],
        );
      }
      if (draft.oceanSurchargeRemark !== undefined) {
        setOceanSurchargeRemark(draft.oceanSurchargeRemark || "");
      }
      if (draft.originTransportNotes !== undefined) {
        setOriginTransportNotes(draft.originTransportNotes || "");
      }
      if (draft.destinationTransportNotes !== undefined) {
        setDestinationTransportNotes(draft.destinationTransportNotes || "");
      }
      if (draft.creditTermDays !== undefined) {
        setCreditTermDays(draft.creditTermDays);
      }
      if (draft.footerRemark !== undefined) {
        setFooterRemark(draft.footerRemark || "");
      }
      if (draft.signatureProposed) {
        setSignatureProposed((prev) => ({
          ...prev,
          ...draft.signatureProposed,
        }));
      }
      if (draft.signatureApproved) {
        setSignatureApproved((prev) => ({
          ...prev,
          ...draft.signatureApproved,
        }));
      }
    },
  });

  function startApiFieldLoading(fieldKey) {
    if (!fieldKey) return;
    setApiLoadingFields((prev) => ({
      ...prev,
      [fieldKey]: (prev[fieldKey] || 0) + 1,
    }));
  }

  function stopApiFieldLoading(fieldKey) {
    if (!fieldKey) return;
    setApiLoadingFields((prev) => {
      const current = prev[fieldKey] || 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[fieldKey];
        return next;
      }
      return {
        ...prev,
        [fieldKey]: current - 1,
      };
    });
  }

  function isApiFieldLoading(fieldKey) {
    return Boolean(fieldKey && apiLoadingFields[fieldKey]);
  }

  const dimensionOptions = useMemo(
    () => getDimensionOptions(cargoInformation.dimensions),
    [cargoInformation.dimensions],
  );
  const containerQuantities = useMemo(
    () => getContainerQuantities(cargoInformation),
    [cargoInformation],
  );
  const totalVolume = useMemo(
    () => getTotalVolume(cargoInformation),
    [cargoInformation],
  );
  const isLclLoadType = String(header.loadType || "").toUpperCase() === "LCL";

  function setApprovedTouchedFromSignature(signature) {
    approvedTouchedRef.current = {
      name: Boolean(String(signature?.name || "").trim()),
      company: Boolean(String(signature?.company || "").trim()),
      phoneNo: Boolean(String(signature?.phoneNo || "").trim()),
      officeNo: Boolean(String(signature?.officeNo || "").trim()),
      ext: Boolean(String(signature?.ext || "").trim()),
    };
  }

  function applyLoadedQuotationData(data, { duplicate = false } = {}) {
    const loadedHeader = getDocumentHeader(data, config.headerKey);
    const nextLoadType =
      getNormalizedLoadType(loadedHeader.loadType) ||
      getNormalizedLoadType(loadedHeader.shipmentType) ||
      "FCL";
    const nextShipmentType2 =
      getNormalizedLegacyShipmentType(loadedHeader.shipmentType2) ||
      getNormalizedLegacyShipmentType(loadedHeader.shipmentType);
    const originLocal =
      data.originCharge?.localChargeAtOrigin?.rows ||
      data[config.legacy.local]?.rows ||
      [];
    const originCustoms =
      data.originCharge?.customsClearanceChargeAtOrigin?.rows ||
      data[config.legacy.customs]?.rows ||
      [];
    const originTransport =
      data.originCharge?.domesticTransportChargeAtOrigin?.rows ||
      data[config.legacy.transport]?.rows ||
      [];
    const oceanRows =
      data.freightCharge?.oceanFreightCharge?.rows ||
      data[config.legacy.ocean]?.rows ||
      [];
    const surchargeRows =
      data.freightCharge?.oceanFreightSurcharge?.rows ||
      data[config.legacy.others]?.rows ||
      [];
    const destinationLocal =
      data.destinationCharge?.localChargeAtDestination?.rows || [];
    const destinationCustoms =
      data.destinationCharge?.customsClearanceChargeAtDestination?.rows || [];
    const destinationTransport =
      data.destinationCharge?.domesticTransportChargeAtDestination?.rows || [];
    const nextHeader = {
      ...emptyHeaderState(),
      ...loadedHeader,
      dateOfIssue: duplicate
        ? getCurrentDateString()
        : normalizeDateInput(
            loadedHeader.dateOfIssue || getCurrentDateString(),
          ),
      timeOfIssue: duplicate ? "" : loadedHeader.timeOfIssue || "",
      quotationEffective: normalizeDateInput(loadedHeader.quotationEffective),
      quotationValid: normalizeDateInput(loadedHeader.quotationValid),
      quotationNo: duplicate ? "" : loadedHeader.quotationNo || data.quotationNo || "",
      subQuotationNo: duplicate ? "" : loadedHeader.subQuotationNo || "",
      quotationStatus: duplicate
        ? "Pending"
        : loadedHeader.quotationStatus || "Pending",
      rejectionReason: duplicate ? "" : loadedHeader.rejectionReason || "",
      shipmentType: nextLoadType,
      shipmentType2: nextShipmentType2,
      inquiryNo: loadedHeader.inquiryNo || "",
      loadType: nextLoadType,
    };
    setHeader(nextHeader);

    const nextCargo = data.cargoInformation
      ? normalizeCargoInformation(data.cargoInformation)
      : emptyCargoInformation();
    setCargoInformation(nextCargo);

    setOriginLocalRows(
      originLocal.length
        ? originLocal.map((row) => normalizeChargeRow(row, "THB"))
        : [createEmptyChargeRow()],
    );
    setOriginCustomsRows(
      originCustoms.length
        ? originCustoms.map((row) => normalizeChargeRow(row, "THB"))
        : [createEmptyChargeRow()],
    );
    setOriginTransportRows(
      originTransport.length
        ? originTransport.map((row) => normalizeTransportRow(row, "THB"))
        : [createEmptyTransportRow()],
    );
    setOceanFreightRows(
      oceanRows.length
        ? oceanRows.map((row) => normalizeOceanRow(row, "USD"))
        : [createEmptyOceanRow()],
    );
    setOceanSurchargeRows(
      surchargeRows.length
        ? surchargeRows.map((row) => normalizeChargeRow(row, "USD"))
        : [createEmptyChargeRow()],
    );
    setDestinationLocalRows(
      destinationLocal.length
        ? destinationLocal.map((row) => normalizeChargeRow(row, "USD"))
        : [createEmptyChargeRow()],
    );
    setDestinationCustomsRows(
      destinationCustoms.length
        ? destinationCustoms.map((row) => normalizeChargeRow(row, "USD"))
        : [createEmptyChargeRow()],
    );
    setDestinationTransportRows(
      destinationTransport.length
        ? destinationTransport.map((row) => normalizeTransportRow(row, "USD"))
        : [createEmptyTransportRow()],
    );
    setOceanSurchargeRemark(
      data.freightCharge?.oceanFreightSurcharge?.remarks ||
        data[config.legacy.others]?.remarks ||
        data[config.legacy.ocean]?.remarks ||
        DEFAULT_SURCHARGE_REMARK,
    );
    setOriginTransportNotes(
      data.originCharge?.domesticTransportChargeAtOrigin?.notes ||
        data[config.legacy.transport]?.notes ||
        DEFAULT_TRANSPORT_NOTE,
    );
    setDestinationTransportNotes(
      data.destinationCharge?.domesticTransportChargeAtDestination?.notes ||
        DEFAULT_TRANSPORT_NOTE,
    );
    setCreditTermDays(String(data.creditTermDays ?? "30"));
    setFooterRemark(String(data.footerRemark || DEFAULT_FOOTER_REMARK));
    setSignatureProposed(
      data.signatureProposed || {
        name: "",
        company: "",
        phoneNo: "",
        officeNo: "",
        ext: "",
      },
    );
    const nextSignatureApproved = data.signatureApproved || {
      name: "",
      company: "",
      phoneNo: "",
      officeNo: "",
      ext: "",
    };
    if (duplicate) {
      setApprovedTouchedFromSignature(nextSignatureApproved);
    }
    setSignatureApproved(nextSignatureApproved);
  }

  useEffect(() => {
    let cancelled = false;
    const loadCustomers = async () => {
      setRrCustomersLoading(true);
      setRrCustomersError("");
      try {
        const token = getToken();
        const data = await getRateRunnerCustomers(token);
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.customers)
              ? data.customers
              : [];
        if (!cancelled) {
          setRrCustomers(
            list
              .filter(Boolean)
              .slice()
              .sort((a, b) =>
                String(a?.cus_name || "").localeCompare(
                  String(b?.cus_name || ""),
                ),
              ),
          );
        }
      } catch {
        if (!cancelled) {
          setRrCustomers([]);
          setRrCustomersError("Rate Runner customer lookup is unavailable.");
        }
      } finally {
        if (!cancelled) setRrCustomersLoading(false);
      }
    };
    void loadCustomers();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const referId = header.consignedShipmentById;
    if (!referId) {
      setRrContacts([]);
      setRrContactsLoading(false);
      return undefined;
    }
    const loadContacts = async () => {
      setRrContactsLoading(true);
      setRrContactsError("");
      try {
        const token = getToken();
        const data = await getRateRunnerContacts(referId, token);
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.contacts)
              ? data.contacts
              : [];
        if (!cancelled) {
          setRrContacts(
            list
              .filter(Boolean)
              .slice()
              .sort((a, b) =>
                String(a?.ct_name || "").localeCompare(
                  String(b?.ct_name || ""),
                ),
              ),
          );
        }
      } catch {
        if (!cancelled) {
          setRrContacts([]);
          setRrContactsError("Rate Runner contact lookup is unavailable.");
        }
      } finally {
        if (!cancelled) setRrContactsLoading(false);
      }
    };
    void loadContacts();
    return () => {
      cancelled = true;
    };
  }, [header.consignedShipmentById]);

  useEffect(() => {
    if (!rrCustomers.length) return;
    setHeader((prev) => {
      let changed = false;
      const next = { ...prev };
      if (!prev.consignedShipmentById && prev.consignedShipmentBy) {
        const match = findCustomerByName(rrCustomers, prev.consignedShipmentBy);
        if (match) {
          next.consignedShipmentById = String(match.cus_id ?? "");
          next.verticalConsigned =
            next.verticalConsigned || String(match.cus_industry || "");
          next.customerName = next.customerName || String(match.cus_name || "");
          next.verticalCustomer =
            next.verticalCustomer || String(match.cus_industry || "");
          changed = true;
        }
      }
      if (!prev.actualCustomerId && prev.actualCustomer) {
        const match = findCustomerByName(rrCustomers, prev.actualCustomer);
        if (match) {
          next.actualCustomerId = String(match.cus_id ?? "");
          next.verticalActual =
            next.verticalActual || String(match.cus_industry || "");
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [rrCustomers]);

  useEffect(() => {
    if (!rrContacts.length || !header.attentionName) return;
    const match = findContactByName(rrContacts, header.attentionName);
    if (!match) return;
    setHeader((prev) => ({
      ...prev,
      phoneNumber:
        prev.phoneNumber || String(match.ct_mobile || match.ct_phone || ""),
      officeNumber: prev.officeNumber || String(match.ct_phone || ""),
    }));
  }, [header.attentionName, rrContacts]);

  useEffect(() => {
    let cancelled = false;
    const fillProposed = async () => {
      try {
        const token = getToken();
        if (!token) return;
        const profile = await getProfile(token);
        if (cancelled) return;
        setCurrentUserName(getProfileDisplayName(profile));
        setSignatureProposed((prev) => {
          const next = { ...prev };
          let changed = false;
          if (!proposedTouchedRef.current.company && !next.company) {
            next.company = PROPOSED_COMPANY;
            changed = true;
          }
          const name = profile?.name || profile?.username || profile?.email || "";
          if (!proposedTouchedRef.current.name && !next.name && name) {
            next.name = String(name);
            changed = true;
          }
          if (
            !proposedTouchedRef.current.phoneNo &&
            !next.phoneNo &&
            profile?.phoneNo
          ) {
            next.phoneNo = String(profile.phoneNo);
            changed = true;
          }
          if (
            !proposedTouchedRef.current.officeNo &&
            !next.officeNo &&
            profile?.officeNo
          ) {
            next.officeNo = String(profile.officeNo);
            changed = true;
          }
          if (!proposedTouchedRef.current.ext && !next.ext && profile?.ext) {
            next.ext = String(profile.ext);
            changed = true;
          }
          return changed ? next : prev;
        });
      } catch {
        // Ignore profile autofill failures.
      }
    };
    void fillProposed();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const nextName = buildAttentionDisplayName(header);
    setSignatureApproved((prev) => {
      const next = { ...prev };
      let changed = false;
      if (
        !approvedTouchedRef.current.name &&
        nextName &&
        (!isEdit || !next.name?.trim()) &&
        next.name !== nextName
      ) {
        next.name = nextName;
        changed = true;
      }
      if (
        !approvedTouchedRef.current.company &&
        header.consignedShipmentBy &&
        (!isEdit || !next.company?.trim()) &&
        next.company !== header.consignedShipmentBy
      ) {
        next.company = header.consignedShipmentBy;
        changed = true;
      }
      if (
        !approvedTouchedRef.current.phoneNo &&
        header.phoneNumber &&
        (!isEdit || !next.phoneNo?.trim()) &&
        next.phoneNo !== header.phoneNumber
      ) {
        next.phoneNo = header.phoneNumber;
        changed = true;
      }
      if (
        !approvedTouchedRef.current.officeNo &&
        header.officeNumber &&
        (!isEdit || !next.officeNo?.trim()) &&
        next.officeNo !== header.officeNumber
      ) {
        next.officeNo = header.officeNumber;
        changed = true;
      }
      if (
        !approvedTouchedRef.current.ext &&
        header.ext &&
        (!isEdit || !next.ext?.trim()) &&
        next.ext !== header.ext
      ) {
        next.ext = header.ext;
        changed = true;
      }
      return changed ? next : prev;
    });
  }, [header, isEdit]);

  function setHeaderField(field, value) {
    setHeader((prev) => ({ ...prev, [field]: value }));
  }

  function setCargoField(field, value) {
    setCargoInformation((prev) => ({ ...prev, [field]: value }));
  }

  function setSpecialConditionField(field, value) {
    setCargoInformation((prev) => ({
      ...prev,
      specialConditions: {
        ...prev.specialConditions,
        [field]: value,
      },
    }));
  }

  function updateQuantityField(field, value) {
    setCargoInformation((prev) => ({
      ...prev,
      quantities: {
        ...prev.quantities,
        [field]: sanitizeIntegerInput(value),
      },
    }));
  }

function updateDimensionRow(index, field, value) {
  setCargoInformation((prev) => ({
    ...prev,
    dimensions: prev.dimensions.map((row, rowIndex) =>
      rowIndex === index
          ? { ...row, [field]: sanitizeIntegerInput(value) }
          : row,
      ),
    }));
  }

  function addDimensionRow() {
    setCargoInformation((prev) => ({
      ...prev,
      dimensions: [...prev.dimensions, createEmptyDimensionRow()],
    }));
  }

  function removeDimensionRow(index) {
    setCargoInformation((prev) => ({
      ...prev,
      dimensions:
        prev.dimensions.length === 1
          ? [createEmptyDimensionRow()]
          : prev.dimensions.filter((_, rowIndex) => rowIndex !== index),
    }));
  }

  function addChargeRow(setter, currency, defaults = {}) {
    setter((rows) => [...rows, { ...createEmptyChargeRow(currency), ...defaults }]);
  }

  function addTransportRow(setter, currency) {
    setter((rows) => [...rows, createEmptyTransportRow(currency)]);
  }

  function addOceanRow() {
    setOceanFreightRows((rows) => [
      ...rows,
      createEmptyOceanRow(),
    ]);
  }

  function removeRow(setter, index, createRow) {
    setter((rows) =>
      rows.length === 1
        ? [createRow()]
        : rows.filter((_, rowIndex) => rowIndex !== index),
    );
  }

  function getRemoveRowLabel(rows) {
    return rows.length === 1 ? "Clear" : "Remove";
  }

  function updateRow(setter, index, field, value) {
    setter((rows) =>
      rows.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row,
      ),
    );
  }

  function normalizeSeaportQuery(value) {
    return String(value || "").trim().toUpperCase();
  }

  function extractSeaportQuery(value) {
    return String(value || "").split(" - ")[0].trim().toUpperCase();
  }

  function formatSeaportLabel(port) {
    const code = String(port?.portCode || "").trim();
    const name = String(port?.portName || "").trim();
    if (!code) return "";
    return name ? `${code} - (${name})` : code;
  }

  function findSeaportByCode(code, options = seaportOptions) {
    const normalized = normalizeSeaportQuery(code);
    if (!normalized) return null;
    return (
      options.find((port) => {
        const portCode = String(port?.portCode || "").trim().toUpperCase();
        const shortPortCode = String(port?.shortPortCode || "")
          .trim()
          .toUpperCase();
        return portCode === normalized || shortPortCode === normalized;
      }) || null
    );
  }

  async function loadSeaportOptions(value, loadingKey) {
    const query = extractSeaportQuery(value);
    seaportQueryRef.current = query;
    if (!query || query.length < 2) {
      setSeaportOptions([]);
      return [];
    }
    if (seaportCacheRef.current.has(query)) {
      const cached = seaportCacheRef.current.get(query);
      setSeaportOptions(cached);
      return cached;
    }
    if (seaportInflightRef.current.has(query)) {
      startApiFieldLoading(loadingKey);
      try {
        const inflight = seaportInflightRef.current.get(query);
        const list = await inflight;
        if (seaportQueryRef.current === query) setSeaportOptions(list);
        return list;
      } finally {
        stopApiFieldLoading(loadingKey);
      }
    }
    startApiFieldLoading(loadingKey);
    const request = (async () => {
      try {
        const data = await getSeaportByCode(query);
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      } finally {
        seaportInflightRef.current.delete(query);
      }
    })();
    seaportInflightRef.current.set(query, request);
    try {
      const list = await request;
      seaportCacheRef.current.set(query, list);
      if (seaportQueryRef.current === query) setSeaportOptions(list);
      return list;
    } finally {
      stopApiFieldLoading(loadingKey);
    }
  }

  async function handlePortCodeInputChange(
    index,
    codeField,
    nameField,
    value,
    loadingKey,
  ) {
    const normalized = extractSeaportQuery(value);
    updateRow(setOceanFreightRows, index, codeField, normalized);
    if (!normalized) {
      setSeaportOptions([]);
      updateRow(setOceanFreightRows, index, nameField, "");
      return;
    }
    const list = await loadSeaportOptions(normalized, loadingKey);
    const match = findSeaportByCode(normalized, list);
    updateRow(setOceanFreightRows, index, nameField, match?.portName || "");
    if (match?.portCode) {
      updateRow(setOceanFreightRows, index, codeField, match.portCode);
    }
  }

  async function resolveSeaport(code, loadingKey) {
    const normalized = normalizeSeaportQuery(code);
    if (!normalized) return null;
    if (seaportCacheRef.current.has(normalized)) {
      const cached = seaportCacheRef.current.get(normalized);
      return findSeaportByCode(normalized, cached);
    }
    const list = await loadSeaportOptions(normalized, loadingKey);
    return findSeaportByCode(normalized, list);
  }

  async function handlePortCodeBlur(index, codeField, nameField, value, loadingKey) {
    const normalized = extractSeaportQuery(value);
    if (!normalized) {
      updateRow(setOceanFreightRows, index, codeField, "");
      updateRow(setOceanFreightRows, index, nameField, "");
      return;
    }
    const port = await resolveSeaport(normalized, loadingKey);
    if (!port) {
      updateRow(setOceanFreightRows, index, nameField, "");
      return;
    }
    updateRow(setOceanFreightRows, index, codeField, port.portCode || normalized);
    updateRow(setOceanFreightRows, index, nameField, port.portName || "");
  }

  function normalizeLocationQuery(value) {
    return String(value || "").trim();
  }

  function extractLocationQuery(value) {
    const raw = normalizeLocationQuery(value);
    if (!raw) return "";
    return raw.split(",")[0].split("(")[0].trim();
  }

  function formatLocationLabel(location) {
    return String(location?.name || location?.nameWoDiacritics || "").trim();
  }

  function formatLocationOptionLabel(location) {
    const name = formatLocationLabel(location);
    const country = String(location?.countryCode || "").trim();
    if (!name) return "";
    return country ? `${name}, ${country}` : name;
  }

  async function loadLocationOptions(value, loadingKey) {
    const query = extractLocationQuery(value).toLowerCase();
    locationQueryRef.current = query;
    if (!query || query.length < 2) {
      setLocationOptions([]);
      return [];
    }
    if (locationCacheRef.current.has(query)) {
      const cached = locationCacheRef.current.get(query);
      setLocationOptions(cached);
      return cached;
    }
    if (locationInflightRef.current.has(query)) {
      startApiFieldLoading(loadingKey);
      try {
        const inflight = locationInflightRef.current.get(query);
        const list = await inflight;
        if (locationQueryRef.current === query) setLocationOptions(list);
        return list;
      } finally {
        stopApiFieldLoading(loadingKey);
      }
    }
    startApiFieldLoading(loadingKey);
    const request = (async () => {
      try {
        const data = await getLocations(query);
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      } finally {
        locationInflightRef.current.delete(query);
      }
    })();
    locationInflightRef.current.set(query, request);
    try {
      const list = await request;
      locationCacheRef.current.set(query, list);
      if (locationQueryRef.current === query) setLocationOptions(list);
      return list;
    } finally {
      stopApiFieldLoading(loadingKey);
    }
  }

  function findLocationByName(value, options = locationOptions) {
    const normalized = extractLocationQuery(value).toLowerCase();
    if (!normalized) return null;
    return (
      options.find((location) => {
        const name = String(location?.name || "").toLowerCase();
        const alt = String(location?.nameWoDiacritics || "").toLowerCase();
        return name === normalized || alt === normalized;
      }) || null
    );
  }

  function handleLocationInputChange(setter, index, field, value, loadingKey) {
    updateRow(setter, index, field, value);
    void loadLocationOptions(value, loadingKey);
  }

  function handleLocationBlur(setter, index, field, value) {
    const match = findLocationByName(value);
    if (!match) return;
    updateRow(setter, index, field, formatLocationLabel(match));
  }

  function normalizeChargeCodeQuery(value) {
    return String(value || "").trim();
  }

  function normalizeChargeCodeCode(value) {
    return normalizeChargeCodeQuery(value).toUpperCase();
  }

  function normalizeChargeCodeName(value) {
    return normalizeChargeCodeQuery(value).toLowerCase();
  }

  function findChargeCodeByCode(code, options = chargeCodeOptions) {
    const normalized = normalizeChargeCodeCode(code);
    if (!normalized) return null;
    return (
      options.find(
        (item) =>
          normalizeChargeCodeCode(item?.itemCode) === normalized,
      ) || null
    );
  }

  function findChargeCodeByName(value, options = chargeCodeOptions) {
    const normalizedName = normalizeChargeCodeName(value);
    const normalizedCode = normalizeChargeCodeCode(value);
    if (!normalizedName) return null;
    return (
      options.find((item) => {
        const code = normalizeChargeCodeCode(item?.itemCode);
        const description = normalizeChargeCodeName(item?.itemDescription);
        return code === normalizedCode || description === normalizedName;
      }) || null
    );
  }

  async function loadChargeCodeOptions(value, loadingKey) {
    const query = normalizeChargeCodeQuery(value);
    const cacheKey = normalizeChargeCodeName(query);
    chargeCodeQueryRef.current = cacheKey;
    if (!query || query.length < 2) {
      setChargeCodeOptions([]);
      return [];
    }
    if (chargeCodeCacheRef.current.has(cacheKey)) {
      const cached = chargeCodeCacheRef.current.get(cacheKey);
      setChargeCodeOptions(cached);
      return cached;
    }
    if (chargeCodeInflightRef.current.has(cacheKey)) {
      startApiFieldLoading(loadingKey);
      try {
        const inflight = chargeCodeInflightRef.current.get(cacheKey);
        const list = await inflight;
        if (chargeCodeQueryRef.current === cacheKey) setChargeCodeOptions(list);
        return list;
      } finally {
        stopApiFieldLoading(loadingKey);
      }
    }
    startApiFieldLoading(loadingKey);
    const request = (async () => {
      try {
        const data = await getChargeCodes(query);
        const list = Array.isArray(data) ? data : [];
        const codeQuery = normalizeChargeCodeCode(query);
        return list.filter((item) => {
          const code = normalizeChargeCodeCode(item?.itemCode);
          const description = normalizeChargeCodeName(item?.itemDescription);
          return code.startsWith(codeQuery) || description.includes(cacheKey);
        });
      } catch {
        return [];
      } finally {
        chargeCodeInflightRef.current.delete(cacheKey);
      }
    })();
    chargeCodeInflightRef.current.set(cacheKey, request);
    try {
      const list = await request;
      chargeCodeCacheRef.current.set(cacheKey, list);
      if (chargeCodeQueryRef.current === cacheKey) setChargeCodeOptions(list);
      return list;
    } finally {
      stopApiFieldLoading(loadingKey);
    }
  }

  function handleChargeCodeInputChange(setter, index, value, loadingKey) {
    const nextName = String(value ?? "");
    const normalized = normalizeChargeCodeQuery(nextName);
    if (!normalized) {
      updateRow(setter, index, "itemChargeCode", "");
      updateRow(setter, index, "itemChargeName", "");
      setChargeCodeOptions([]);
      return;
    }
    updateRow(setter, index, "itemChargeName", nextName);
    void loadChargeCodeOptions(normalized, loadingKey);
    const match = findChargeCodeByName(normalized);
    updateRow(
      setter,
      index,
      "itemChargeCode",
      match?.itemCode ? normalizeChargeCodeCode(match.itemCode) : "",
    );
  }

  async function handleChargeCodeBlur(setter, index, value, loadingKey) {
    const normalized = normalizeChargeCodeQuery(value);
    if (!normalized) {
      updateRow(setter, index, "itemChargeCode", "");
      updateRow(setter, index, "itemChargeName", "");
      return;
    }
    let match = findChargeCodeByName(normalized);
    if (!match) {
      const list = await loadChargeCodeOptions(normalized, loadingKey);
      match = findChargeCodeByName(normalized, list);
    }
    if (!match) {
      updateRow(setter, index, "itemChargeCode", "");
      return;
    }
    updateRow(
      setter,
      index,
      "itemChargeCode",
      normalizeChargeCodeCode(match.itemCode || normalized),
    );
    updateRow(
      setter,
      index,
      "itemChargeName",
      String(match.itemDescription || "").trim() || normalized,
    );
  }

  function formatShippingLineValue(item) {
    const code = String(item?.ShippinglineCode || "").trim();
    return code;
  }

  function handleShippingLineInput(value) {
    const query = extractShippingLineCode(value);
    if (!query) {
      setShippingLineOptions([]);
      return;
    }
    const matches = (carrierData || [])
      .filter((item) =>
        String(item?.ShippinglineCode || "")
          .trim()
          .toUpperCase()
          .startsWith(query),
      )
      .slice(0, 50);
    setShippingLineOptions(matches);
  }

  function applyShippingLineSelection(value) {
    const code = extractShippingLineCode(value);
    const match = (carrierData || []).find(
      (item) =>
        String(item?.ShippinglineCode || "").trim().toUpperCase() === code,
    );
    return match ? formatShippingLineValue(match) : code;
  }

  function handleConsignedCustomerChange(value) {
    const customer = findCustomerByName(rrCustomers, value);
    const industry = customer?.cus_industry || "";
    setHeader((prev) => ({
      ...prev,
      consignedShipmentBy: value,
      consignedShipmentById: customer ? String(customer.cus_id ?? "") : "",
      customerName: value,
      verticalConsigned: industry,
      verticalCustomer: industry,
    }));
  }

  function handleCustomerNameChange(value) {
    const customer = findCustomerByName(rrCustomers, value);
    setHeader((prev) => ({
      ...prev,
      customerName: value,
      verticalCustomer: customer ? String(customer.cus_industry || "") : "",
    }));
  }

  function handleActualCustomerChange(value) {
    const customer = findCustomerByName(rrCustomers, value);
    setHeader((prev) => ({
      ...prev,
      actualCustomer: value,
      actualCustomerId: customer ? String(customer.cus_id ?? "") : "",
      verticalActual: customer?.cus_industry || "",
    }));
  }

  function handleShipmentTypeChange(value) {
    setHeader((prev) => ({
      ...prev,
      shipmentType: value,
      loadType: value,
    }));
    setCargoInformation((prev) => {
      if (String(value || "").toUpperCase() === "LCL") {
        return {
          ...prev,
          quantities: {
            quantity20: "",
            quantity40: "",
            quantity45: "",
          },
        };
      }
      return {
        ...prev,
        lclQuantity: "",
        lclUnit: "",
      };
    });
  }

  function handleAttentionNameChange(value) {
    const contact = findContactByName(rrContacts, value);
    setHeader((prev) => ({
      ...prev,
      attentionName: value,
      phoneNumber: contact
        ? String(contact.ct_mobile || contact.ct_phone || "")
        : prev.phoneNumber,
      officeNumber: contact ? String(contact.ct_phone || "") : prev.officeNumber,
    }));
  }

  function markSignatureTouched(ref, field, setter, value) {
    ref.current[field] = true;
    setter((prev) => ({ ...prev, [field]: value }));
  }

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    const loadQuotation = async () => {
      setDraftReady(false);
      setLoading(true);
      setFail("");
      try {
        const token = getToken();
        const response = await fetch(
          `${API_URL}/api/quotations/${config.previewType}/${id}/preview`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          },
        );
        if (!response.ok) throw new Error("Failed to load quotation");
        const data = await response.json();
        if (cancelled) return;
        applyLoadedQuotationData(data);
      } catch (error) {
        setFail(error.message || "Failed to load quotation");
      } finally {
        if (!cancelled) {
          setLoading(false);
          setDraftReady(true);
        }
      }
    };
    void loadQuotation();
    return () => {
      cancelled = true;
    };
  }, [config.headerKey, config.legacy.customs, config.legacy.local, config.legacy.ocean, config.legacy.others, config.legacy.transport, config.previewType, id, isEdit]);

  useEffect(() => {
    if (isEdit || duplicatePrefillRef.current || !duplicateSourceId) return;
    let cancelled = false;
    duplicatePrefillRef.current = true;
    const loadDuplicateQuotation = async () => {
      setDraftReady(false);
      setLoading(true);
      setFail("");
      try {
        const token = getToken();
        const response = await fetch(
          `${API_URL}/api/quotations/${config.previewType}/${duplicateSourceId}/preview`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          },
        );
        if (!response.ok) throw new Error("Failed to load quotation");
        const data = await response.json();
        if (cancelled) return;
        applyLoadedQuotationData(data, { duplicate: true });
      } catch (error) {
        setFail(error.message || "Failed to load quotation");
      } finally {
        if (!cancelled) {
          setLoading(false);
          setDraftReady(true);
        }
      }
    };
    void loadDuplicateQuotation();
    return () => {
      cancelled = true;
    };
  }, [config.previewType, duplicateSourceId, isEdit]);

  useEffect(() => {
    if (isEdit || inquiryPrefillRef.current) return;
    const inquiry = location.state?.inquiry;
    if (!inquiry) return;
    inquiryPrefillRef.current = true;
    const inquiryNo =
      inquiry.inqNo || inquiry.inquiryNo || inquiry.inq_no || "";
    const customerName = inquiry.customerName || inquiry.cus_name || "";
    if (customerName) {
      setHeader((prev) => ({
        ...prev,
        customerName: prev.customerName || customerName,
      }));
    }
    if (inquiryNo) {
      setHeader((prev) => ({
        ...prev,
        inquiryNo: prev.inquiryNo || inquiryNo,
      }));
    }
  }, [isEdit, location.state]);

  useEffect(() => {
    if (!dimensionOptions.length) {
      setOceanFreightRows((rows) =>
        rows.map((row) => ({
          ...row,
          dimensionId: "",
          dimension: "",
          volumeCBM: header.loadType === "LCL" ? String(totalVolume || "") : "",
        })),
      );
      return;
    }
    setOceanFreightRows((rows) =>
      rows.map((row) => {
        if (!row.dimensionId) {
          return {
            ...row,
            volumeCBM:
              header.loadType === "LCL" && !row.volumeCBM
                ? String(totalVolume || "")
                : row.volumeCBM,
          };
        }
        const option = dimensionOptions.find((item) => item.id === row.dimensionId);
        if (!option) {
          return { ...row, dimensionId: "", dimension: "", volumeCBM: "" };
        }
        return {
          ...row,
          dimension: option.dimension,
          volumeCBM: String(option.volumeCBM || ""),
        };
      }),
    );
  }, [dimensionOptions, header.loadType, totalVolume]);

  function validateHeader(nextHeader) {
    const nextErrors = {};
    if (!isValidUNNumber(cargoInformation.specialConditions.unNumber)) {
      nextErrors.unNumber = "Use UN followed by 4 digits";
    }
    return nextErrors;
  }

  function validateRows(label, sectionKey, rows, requiredFields) {
    return { issues: [], fieldErrors: {} };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFail("");

    const draftHeader = isEdit
      ? {
          ...header,
          quotationStatus: "Pending",
          rejectionReason: "",
        }
      : header;

    const nextHeader = {
      ...draftHeader,
      shipmentType: draftHeader.shipmentType || draftHeader.loadType || "FCL",
      loadType: draftHeader.shipmentType || draftHeader.loadType || "FCL",
      dateOfIssue: draftHeader.dateOfIssue || getCurrentDateString(),
      timeOfIssue: isEdit ? draftHeader.timeOfIssue || "" : getCurrentTimeString(),
    };
    if (!isEdit) {
      setHeader((prev) => ({
        ...prev,
        dateOfIssue: nextHeader.dateOfIssue,
        timeOfIssue: nextHeader.timeOfIssue,
      }));
    }

    const headerErrors = validateHeader(nextHeader);
    if (Object.keys(headerErrors).length) {
      setErrors(headerErrors);
      setFail("Please correct the highlighted fields.");
      requestAnimationFrame(() => scrollToFirstError(headerErrors));
      return;
    }

    const rowValidations = [
      validateRows("Local Charge at Origin", "origin-local", originLocalRows, [
        "itemChargeCode",
        "currency",
        "containerType",
        "unit",
      ]),
      validateRows(
        "Customs Clearance Charge at Origin",
        "origin-customs",
        originCustomsRows,
        [
        "itemChargeCode",
        "currency",
        "containerType",
        "unit",
        ],
      ),
      validateRows(
        "Domestic Transport Charge at Origin",
        "origin-transport",
        originTransportRows,
        [
        "itemChargeCode",
        "currency",
        "containerType",
        "unit",
        ],
      ),
      validateRows("Ocean Freight Charge", "ocean-freight", oceanFreightRows, [
        "currency",
        "containerType",
      ]),
      validateRows("Ocean Freight Surcharge", "freight-surcharge", oceanSurchargeRows, [
        "itemChargeCode",
        "currency",
        "containerType",
        "unit",
      ]),
      validateRows("Local Charge at Destination", "destination-local", destinationLocalRows, [
        "itemChargeCode",
        "currency",
        "containerType",
        "unit",
      ]),
      validateRows(
        "Customs Clearance Charge at Destination",
        "destination-customs",
        destinationCustomsRows,
        ["itemChargeCode", "currency", "containerType", "unit"],
      ),
      validateRows(
        "Domestic Transport Charge at Destination",
        "destination-transport",
        destinationTransportRows,
        ["itemChargeCode", "currency", "containerType", "unit"],
      ),
    ];
    const rowIssues = rowValidations.flatMap((result) => result.issues);
    const rowErrors = rowValidations.reduce(
      (accumulator, result) => ({ ...accumulator, ...result.fieldErrors }),
      {},
    );
    if (rowIssues.length) {
      setErrors(rowErrors);
      setFail(rowIssues[0]);
      requestAnimationFrame(() => scrollToFirstError(rowErrors));
      return;
    }
    setErrors({});

    const nextCargoInformation = {
      goodsDescription: cargoInformation.goodsDescription,
      quantities: {
        quantity20: toNumber(cargoInformation.quantities.quantity20) || 0,
        quantity40: toNumber(cargoInformation.quantities.quantity40) || 0,
        quantity45: toNumber(cargoInformation.quantities.quantity45) || 0,
        total: containerQuantities.total,
      },
      lclQuantity:
        nextHeader.loadType === "LCL"
          ? toNumber(cargoInformation.lclQuantity) || 0
          : 0,
      lclUnit:
        nextHeader.loadType === "LCL" ? cargoInformation.lclUnit || "" : "",
      dimensions: cargoInformation.dimensions.map((row) => ({
        width: toNumber(row.width) || 0,
        length: toNumber(row.length) || 0,
        height: toNumber(row.height) || 0,
        dimension: getDimensionString(row),
        volumeCBM: calculateDimensionVolume(row),
      })),
      totalVolume,
      weightKg: toNumber(cargoInformation.weightKg) || 0,
      specialConditions: {
        temperatureRange:
          cargoInformation.specialConditions.temperatureRange === ""
            ? ""
            : toNumber(cargoInformation.specialConditions.temperatureRange),
        hazmatClass: cargoInformation.specialConditions.hazmatClass,
        unNumber: sanitizeUNNumber(cargoInformation.specialConditions.unNumber),
        stackable: cargoInformation.specialConditions.stackable,
      },
    };

    const nextOriginCharge = {
      localChargeAtOrigin: {
        description: MODE_INTRO_TEXT[config.mode] || ORIGIN_DESCRIPTION,
        remarks: DEFAULT_LOCAL_REMARK,
        rows: createPayloadChargeRows(
          originLocalRows,
          nextCargoInformation,
          nextHeader.loadType,
        ),
      },
      customsClearanceChargeAtOrigin: {
        rows: createPayloadChargeRows(
          originCustomsRows,
          nextCargoInformation,
          nextHeader.loadType,
        ),
      },
      domesticTransportChargeAtOrigin: {
        rows: createPayloadTransportRows(
          originTransportRows,
          nextCargoInformation,
        ),
        notes: originTransportNotes,
      },
    };
    const nextFreightCharge = {
      oceanFreightCharge: {
        rows: createPayloadOceanRows(
          oceanFreightRows,
          nextCargoInformation,
          nextHeader.loadType,
        ),
      },
      oceanFreightSurcharge: {
        rows: createPayloadChargeRows(
          oceanSurchargeRows,
          nextCargoInformation,
          nextHeader.loadType,
        ),
        remarks: oceanSurchargeRemark,
      },
    };
    const nextDestinationCharge = {
      localChargeAtDestination: {
        rows: createPayloadChargeRows(
          destinationLocalRows,
          nextCargoInformation,
          nextHeader.loadType,
        ),
      },
      customsClearanceChargeAtDestination: {
        rows: createPayloadChargeRows(
          destinationCustomsRows,
          nextCargoInformation,
          nextHeader.loadType,
        ),
      },
      domesticTransportChargeAtDestination: {
        rows: createPayloadTransportRows(
          destinationTransportRows,
          nextCargoInformation,
        ),
        notes: destinationTransportNotes,
      },
    };
    const payload = buildCompatibilityPayload(config, {
      nextHeader,
      nextCargoInformation,
      nextOriginCharge,
      nextFreightCharge,
      nextDestinationCharge,
      creditTermDays,
      footerRemark,
      signatureProposed,
      signatureApproved,
      oceanFreightRows,
      oceanSurchargeRemark,
      originLocalRows,
      originCustomsRows,
      originTransportRows,
    });

    setLoading(true);
    try {
      const token = getToken();
      const endpoint = isEdit
        ? config.updateEndpoint(id)
        : config.createEndpoint();
      const response = await fetch(endpoint, {
        method: isEdit ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || data.error || "Failed to save quotation");
      }
      const responseData = await response.json().catch(() => ({}));
      const savedMeta = extractQuotationMeta(responseData, [config.headerKey]);
      const savedHeader = savedMeta.header || {};
      const savedQuotationNo = savedMeta.quotationNo || nextHeader.quotationNo;
      const savedRevisionNo = savedMeta.revisionNo || nextHeader.subQuotationNo;
      const createdByName =
        currentUserName ||
        signatureProposed.name ||
        getProfileDisplayName();
      if (isEdit || savedQuotationNo || savedRevisionNo) {
        setHeader((prev) => ({
          ...prev,
          ...savedHeader,
          quotationNo: savedQuotationNo || prev.quotationNo,
          subQuotationNo: savedRevisionNo || prev.subQuotationNo,
          quotationStatus:
            savedHeader.quotationStatus ||
            nextHeader.quotationStatus ||
            prev.quotationStatus,
          rejectionReason: savedHeader.rejectionReason ?? "",
        }));
      }
      setDraftReady(false);
      clearDraft();
      Modal.success({
        title: isEdit
          ? "Quotation Updated"
          : buildCreateSuccessTitle(config.modalTitle, createdByName),
        content: isEdit
          ? "Quotation updated and submitted for approval."
          : buildCreateSuccessContent({
              details: buildQuotationDetailSummary(
                { ...nextHeader, ...savedHeader },
                config.modalTitle,
              ),
              quotationNo: savedQuotationNo,
              revisionNo: savedRevisionNo,
            }),
        okButtonProps: {
          style: {
            background: "#005BAC",
            borderColor: "#005BAC",
            color: "#FFFFFF",
          },
        },
        onOk: () => {
          if (isEdit) {
            navigate("/quotations");
          } else {
            window.location.reload();
          }
        },
      });
    } catch (error) {
      setFail(error.message || "Failed to save quotation");
    } finally {
      setLoading(false);
    }
  }

  function getChargeCodeLoadingKey(sectionKey, index) {
    return `${sectionKey}-charge-code-${index}`;
  }

  function getLocationLoadingKey(sectionKey, index, field) {
    return `${sectionKey}-${field}-${index}`;
  }

  function getSeaportLoadingKey(index, field) {
    return `ocean-${field}-${index}`;
  }

  function renderChargeSection({
    sectionKey,
    title,
    rows,
    setter,
    currency,
    summaryLabel,
    remark,
    setRemark,
    includeInquiry = false,
  }) {
    const localTotals = groupTotalsByCurrency(rows, (row) =>
      calculateChargeRowTotal(row, cargoInformation, header.loadType),
    );
    return (
      <SectionCard
        title={title}
        titleFontSize={16}
        headerPadding="12px 18px"
      >
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: includeInquiry ? 1860 : 1720,
            }}
          >
            <thead>
              <tr style={{ background: WICE_COLORS.surfaceAlt }}>
                {[
                  "Item Charge",
                  "Item Charge Name",
                  "Currency",
                  "20' Rate",
                  "40' Rate",
                  "45' Rate",
                  "LCL",
                  "Container Type",
                  "Unit",
                  "Remark",
                  ...(includeInquiry ? ["Inquiry"] : []),
                  "",
                ].map((label) => (
                  <th
                    key={label}
                    style={{
                      border: `1px solid ${WICE_COLORS.border}`,
                      padding: "10px 8px",
                      fontSize: 12,
                      color: WICE_COLORS.primary,
                      textAlign: "left",
                    }}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const chargeCodeLoadingKey = getChargeCodeLoadingKey(
                  sectionKey,
                  index,
                );
                const itemChargeErrorKey = getRowFieldErrorKey(
                  sectionKey,
                  index,
                  "itemChargeCode",
                );
                const currencyErrorKey = getRowFieldErrorKey(
                  sectionKey,
                  index,
                  "currency",
                );
                const containerTypeErrorKey = getRowFieldErrorKey(
                  sectionKey,
                  index,
                  "containerType",
                );
                const unitErrorKey = getRowFieldErrorKey(sectionKey, index, "unit");
                const inquiryErrorKey = getRowFieldErrorKey(
                  sectionKey,
                  index,
                  "inquiryNo",
                );
                return (
                  <tr key={row.id}>
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <FieldControl
                      as="input"
                      compact
                      readOnly
                      value={row.itemChargeCode}
                      style={tableReadonlyInputStyle(140)}
                    />
                  </td>
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <FieldControl
                      as="input"
                      compact
                      data-field={itemChargeErrorKey}
                      hasError={Boolean(errors[itemChargeErrorKey])}
                      loading={isApiFieldLoading(chargeCodeLoadingKey)}
                      list={CHARGE_CODE_DATALIST_ID}
                      value={row.itemChargeName}
                      onChange={(event) =>
                        handleChargeCodeInputChange(
                          setter,
                          index,
                          event.target.value,
                          chargeCodeLoadingKey,
                        )
                      }
                      onBlur={(event) =>
                        void handleChargeCodeBlur(
                          setter,
                          index,
                          event.target.value,
                          chargeCodeLoadingKey,
                        )
                      }
                      style={tableInputStyle(180)}
                    />
                  </td>
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <FieldControl
                      as="select"
                      compact
                      data-field={currencyErrorKey}
                      hasError={Boolean(errors[currencyErrorKey])}
                      value={row.currency}
                      onChange={(event) =>
                        updateRow(setter, index, "currency", event.target.value)
                      }
                      style={tableInputStyle(110)}
                    >
                      <option value=""></option>
                      {CURRENCIES.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </FieldControl>
                  </td>
                  {["rate20", "rate40", "rate45"].map((rateField) => (
                    <td
                      key={rateField}
                      style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}
                    >
                      <FieldControl
                        as="input"
                        compact
                        value={row[rateField]}
                        onChange={(event) =>
                          updateRow(
                            setter,
                            index,
                            rateField,
                            sanitizeDecimalInput(event.target.value),
                          )
                        }
                        style={tableInputStyle(100)}
                      />
                    </td>
                  ))}
                  <td
                    style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}
                  >
                    <FieldControl
                      as="input"
                      compact
                      value={row.rateLCL}
                      onChange={(event) =>
                        updateRow(
                          setter,
                          index,
                          "rateLCL",
                          sanitizeDecimalInput(event.target.value),
                        )
                      }
                      style={tableInputStyle(110)}
                    />
                  </td>
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <FieldControl
                      as="select"
                      compact
                      data-field={containerTypeErrorKey}
                      hasError={Boolean(errors[containerTypeErrorKey])}
                      value={row.containerType}
                      onChange={(event) =>
                        updateRow(
                          setter,
                          index,
                          "containerType",
                          event.target.value,
                        )
                      }
                      style={tableInputStyle(120)}
                    >
                      <option value="">Select</option>
                      {CONTAINER_TYPE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </FieldControl>
                  </td>
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <SearchableUnitSelect
                      FieldControl={FieldControl}
                      data-field={unitErrorKey}
                      hasError={Boolean(errors[unitErrorKey])}
                      value={row.unit}
                      onChange={(event) =>
                        updateRow(setter, index, "unit", event.target.value)
                      }
                      style={tableInputStyle(130)}
                    />
                  </td>
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <FieldControl
                      as="input"
                      compact
                      value={row.remark}
                      onChange={(event) =>
                        updateRow(setter, index, "remark", event.target.value)
                      }
                      style={tableInputStyle(180)}
                    />
                  </td>
                  {includeInquiry ? (
                    <td
                      style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}
                    >
                      <FieldControl
                        as="input"
                        compact
                        data-field={inquiryErrorKey}
                        hasError={Boolean(errors[inquiryErrorKey])}
                        value={row.inquiryNo}
                        onChange={(event) =>
                          updateRow(setter, index, "inquiryNo", event.target.value)
                        }
                        style={tableInputStyle(140)}
                      />
                    </td>
                  ) : null}
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <ActionButton
                      variant="danger"
                      onClick={() =>
                        removeRow(setter, index, () => createEmptyChargeRow(currency))
                      }
                    >
                      {getRemoveRowLabel(rows)}
                    </ActionButton>
                  </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
          <ActionButton
            variant="ghost"
            onClick={() => addChargeRow(setter, currency)}
          >
            Add Row
          </ActionButton>
        </div>
        {setRemark ? (
          <div style={{ marginTop: 16 }}>
            <FieldShell label="Remarks">
              <textarea
                value={remark}
                onChange={(event) => setRemark(event.target.value)}
                rows={3}
                style={{ ...baseInputStyle(false), resize: "vertical" }}
              />
            </FieldShell>
          </div>
        ) : null}
      </SectionCard>
    );
  }

  function renderTransportSection({
    sectionKey,
    title,
    rows,
    setter,
    currency,
    notes,
    setNotes,
    summaryLabel,
  }) {
    const localTotals = groupTotalsByCurrency(rows, (row) =>
      calculateTransportRowTotal(row, cargoInformation),
    );
    return (
      <SectionCard
        title={title}
        titleFontSize={16}
        headerPadding="12px 18px"
      >
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: 2240,
            }}
          >
            <thead>
              <tr style={{ background: WICE_COLORS.surfaceAlt }}>
                {[
                  "Item Charge",
                  "Item Charge Name",
                  "From (City)",
                  "From (Address)",
                  "To (City)",
                  "To (Address)",
                  "Currency",
                  "4 Wheels Rate",
                  "6 Wheels Rate",
                  "10 Wheels Rate",
                  "Trailer 20' Rate",
                  "Trailer 40' Rate",
                  "Container Type",
                  "Unit",
                  "Remark",
                  "",
                ].map((label) => (
                  <th
                    key={label}
                    style={{
                      border: `1px solid ${WICE_COLORS.border}`,
                      padding: "10px 8px",
                      fontSize: 12,
                      color: WICE_COLORS.primary,
                      textAlign: "left",
                    }}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const chargeCodeLoadingKey = getChargeCodeLoadingKey(
                  sectionKey,
                  index,
                );
                const itemChargeErrorKey = getRowFieldErrorKey(
                  sectionKey,
                  index,
                  "itemChargeCode",
                );
                const currencyErrorKey = getRowFieldErrorKey(
                  sectionKey,
                  index,
                  "currency",
                );
                const containerTypeErrorKey = getRowFieldErrorKey(
                  sectionKey,
                  index,
                  "containerType",
                );
                const unitErrorKey = getRowFieldErrorKey(sectionKey, index, "unit");
                return (
                  <tr key={row.id}>
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <FieldControl
                      as="input"
                      compact
                      readOnly
                      value={row.itemChargeCode}
                      style={tableReadonlyInputStyle(140)}
                    />
                  </td>
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <FieldControl
                      as="input"
                      compact
                      data-field={itemChargeErrorKey}
                      hasError={Boolean(errors[itemChargeErrorKey])}
                      loading={isApiFieldLoading(chargeCodeLoadingKey)}
                      list={CHARGE_CODE_DATALIST_ID}
                      value={row.itemChargeName}
                      onChange={(event) =>
                        handleChargeCodeInputChange(
                          setter,
                          index,
                          event.target.value,
                          chargeCodeLoadingKey,
                        )
                      }
                      onBlur={(event) =>
                        void handleChargeCodeBlur(
                          setter,
                          index,
                          event.target.value,
                          chargeCodeLoadingKey,
                        )
                      }
                      style={tableInputStyle(180)}
                    />
                  </td>
                  {[ 
                    ["fromCity", 150],
                    ["fromAddress", 180],
                    ["toCity", 150],
                    ["toAddress", 180],
                  ].map(([field, width]) => (
                    <td
                      key={field}
                      style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}
                    >
                      <FieldControl
                        as="input"
                        compact
                        loading={
                          field.includes("City")
                            ? isApiFieldLoading(
                                getLocationLoadingKey(sectionKey, index, field),
                              )
                            : false
                        }
                        list={field.includes("City") ? LOCATION_DATALIST_ID : undefined}
                        value={row[field]}
                        onChange={(event) =>
                          field.includes("City")
                            ? handleLocationInputChange(
                                setter,
                                index,
                                field,
                                event.target.value,
                                getLocationLoadingKey(sectionKey, index, field),
                              )
                            : updateRow(setter, index, field, event.target.value)
                        }
                        onBlur={(event) =>
                          field.includes("City")
                            ? handleLocationBlur(
                                setter,
                                index,
                                field,
                                event.target.value,
                              )
                            : undefined
                        }
                        style={tableInputStyle(width)}
                      />
                    </td>
                  ))}
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <FieldControl
                      as="select"
                      compact
                      data-field={currencyErrorKey}
                      hasError={Boolean(errors[currencyErrorKey])}
                      value={row.currency}
                      onChange={(event) =>
                        updateRow(setter, index, "currency", event.target.value)
                      }
                      style={tableInputStyle(110)}
                    >
                      <option value=""></option>
                      {CURRENCIES.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </FieldControl>
                  </td>
                  {TRANSPORT_RATE_FIELDS.map(({ rateField, label }) => (
                    <td
                      key={`${rateField}-rate`}
                      style={{
                        border: `1px solid ${WICE_COLORS.border}`,
                        padding: 8,
                      }}
                    >
                      <FieldControl
                        as="input"
                        compact
                        value={row[rateField]}
                        onChange={(event) =>
                          updateRow(
                            setter,
                            index,
                            rateField,
                            sanitizeIntegerInput(event.target.value),
                          )
                        }
                        style={tableInputStyle(96)}
                        title={`${label} rate`}
                      />
                    </td>
                  ))}
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <FieldControl
                      as="select"
                      compact
                      data-field={containerTypeErrorKey}
                      hasError={Boolean(errors[containerTypeErrorKey])}
                      value={row.containerType}
                      onChange={(event) =>
                        updateRow(
                          setter,
                          index,
                          "containerType",
                          event.target.value,
                        )
                      }
                      style={tableInputStyle(120)}
                    >
                      <option value="">Select</option>
                      {CONTAINER_TYPE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </FieldControl>
                  </td>
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <SearchableUnitSelect
                      FieldControl={FieldControl}
                      data-field={unitErrorKey}
                      hasError={Boolean(errors[unitErrorKey])}
                      value={row.unit}
                      onChange={(event) =>
                        updateRow(setter, index, "unit", event.target.value)
                      }
                      style={tableInputStyle(130)}
                    />
                  </td>
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <FieldControl
                      as="input"
                      compact
                      value={row.remark}
                      onChange={(event) =>
                        updateRow(setter, index, "remark", event.target.value)
                      }
                      style={tableInputStyle(180)}
                    />
                  </td>
                  <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                    <ActionButton
                      variant="danger"
                      onClick={() =>
                        removeRow(setter, index, () => createEmptyTransportRow(currency))
                      }
                    >
                      {getRemoveRowLabel(rows)}
                    </ActionButton>
                  </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
          <ActionButton
            variant="ghost"
            onClick={() => addTransportRow(setter, currency)}
          >
            Add Row
          </ActionButton>
        </div>
        <div style={{ marginTop: 16 }}>
          <FieldShell label="If Any / Notes">
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={4}
              style={{ ...baseInputStyle(false), resize: "vertical" }}
            />
          </FieldShell>
        </div>
      </SectionCard>
    );
  }

  const originLocalTotals = groupTotalsByCurrency(originLocalRows, (row) =>
    calculateChargeRowTotal(row, cargoInformation, header.loadType),
  );
  const originCustomsTotals = groupTotalsByCurrency(originCustomsRows, (row) =>
    calculateChargeRowTotal(row, cargoInformation, header.loadType),
  );
  const originTransportTotals = groupTotalsByCurrency(originTransportRows, (row) =>
    calculateTransportRowTotal(row, cargoInformation),
  );
  const grandOriginTotals = mergeCurrencyTotals(
    originLocalTotals,
    originCustomsTotals,
    originTransportTotals,
  );

  const oceanFreightTotals = groupTotalsByCurrency(oceanFreightRows, (row) =>
    calculateOceanRowTotal(row, cargoInformation, header.loadType),
  );
  const oceanSurchargeTotals = groupTotalsByCurrency(oceanSurchargeRows, (row) =>
    calculateChargeRowTotal(row, cargoInformation, header.loadType),
  );
  const grandFreightTotals = mergeCurrencyTotals(
    oceanFreightTotals,
    oceanSurchargeTotals,
  );

  const destinationLocalTotals = groupTotalsByCurrency(
    destinationLocalRows,
    (row) => calculateChargeRowTotal(row, cargoInformation, header.loadType),
  );
  const destinationCustomsTotals = groupTotalsByCurrency(
    destinationCustomsRows,
    (row) => calculateChargeRowTotal(row, cargoInformation, header.loadType),
  );
  const destinationTransportTotals = groupTotalsByCurrency(
    destinationTransportRows,
    (row) => calculateTransportRowTotal(row, cargoInformation),
  );
  const grandDestinationTotals = mergeCurrencyTotals(
    destinationLocalTotals,
    destinationCustomsTotals,
    destinationTransportTotals,
  );
  const grandTotals = mergeCurrencyTotals(
    grandOriginTotals,
    grandFreightTotals,
    grandDestinationTotals,
  );
  const headerCustomerOptions = getMatchingCustomers(
    rrCustomers,
    header.customerName,
  );
  const consignedCustomerOptions = getMatchingCustomers(
    rrCustomers,
    header.consignedShipmentBy,
  );
  const actualCustomerOptions = getMatchingCustomers(
    rrCustomers,
    header.actualCustomer,
  );

  return (
    <QuotationPageShell
      colors={WICE_COLORS}
      title={config.shellTitle}
      maxWidth={1500}
    >
      <datalist id={RR_HEADER_CUSTOMER_DATALIST_ID}>
          {headerCustomerOptions.map((customer) => (
            <option
              key={customer.cus_id || customer.cus_name}
              value={customer.cus_name}
              label={
                customer.cus_industry
                  ? `${customer.cus_name} - ${customer.cus_industry}`
                  : customer.cus_name
              }
            />
          ))}
        </datalist>
        <datalist id={RR_CONSIGNED_CUSTOMER_DATALIST_ID}>
          {consignedCustomerOptions.map((customer) => (
            <option
              key={customer.cus_id || customer.cus_name}
              value={customer.cus_name}
              label={
                customer.cus_industry
                  ? `${customer.cus_name} - ${customer.cus_industry}`
                  : customer.cus_name
              }
            />
          ))}
        </datalist>
        <datalist id={RR_ACTUAL_CUSTOMER_DATALIST_ID}>
          {actualCustomerOptions.map((customer) => (
            <option
              key={customer.cus_id || customer.cus_name}
              value={customer.cus_name}
              label={
                customer.cus_industry
                  ? `${customer.cus_name} - ${customer.cus_industry}`
                  : customer.cus_name
              }
            />
          ))}
        </datalist>
        <datalist id={RR_CONTACT_DATALIST_ID}>
          {rrContacts.map((contact) => (
            <option
              key={contact.ct_id || contact.ct_name}
              value={contact.ct_name}
            />
          ))}
        </datalist>
        <datalist id={SEAPORT_DATALIST_ID}>
          {seaportOptions.map((port) => (
            <option
              key={port.portCode}
              value={port.portCode || ""}
              label={formatSeaportLabel(port)}
            />
          ))}
        </datalist>
        <datalist id={LOCATION_DATALIST_ID}>
          {locationOptions.map((option) => (
            <option
              key={`${option.name}-${option.countryCode}`}
              value={formatLocationLabel(option)}
              label={formatLocationOptionLabel(option)}
            />
          ))}
        </datalist>
        <datalist id={CHARGE_CODE_DATALIST_ID}>
          {chargeCodeOptions.map((item) => (
            <option
              key={`${item.itemCode}-${item.itemDescription}`}
              value={String(item.itemDescription || "").trim() || normalizeChargeCodeCode(item.itemCode)}
              label={
                item.itemCode && item.itemDescription
                  ? `${item.itemCode} - ${item.itemDescription || ""}`
                  : String(item.itemDescription || "").trim() || normalizeChargeCodeCode(item.itemCode)
              }
            />
          ))}
        </datalist>
        <datalist id={SHIPPING_LINE_DATALIST_ID}>
          {shippingLineOptions.map((item) => (
            <option
              key={item.ShippinglineCode}
              value={formatShippingLineValue(item)}
            />
          ))}
        </datalist>

        {fail ? (
          <div
            style={{
              marginBottom: 20,
              background: "#FFF4F4",
              border: `1px solid ${WICE_COLORS.error}`,
              color: WICE_COLORS.error,
              padding: "12px 16px",
              borderRadius: 12,
              fontWeight: 600,
            }}
          >
            {fail}
          </div>
        ) : null}

        {rrCustomersError || rrContactsError ? (
          <div
            style={{
              marginBottom: 20,
              background: "#FFF7ED",
              border: "1px solid #FDBA74",
              color: "#C2410C",
              padding: "12px 16px",
              borderRadius: 12,
              fontWeight: 600,
            }}
          >
            {[rrCustomersError, rrContactsError].filter(Boolean).join(" ")}
          </div>
        ) : null}

        {header.rejectionReason ? (
          <div
            style={{
              marginBottom: 20,
              background: "#FFF7ED",
              border: "1px solid #FDBA74",
              color: "#C2410C",
              padding: "12px 16px",
              borderRadius: 12,
              fontWeight: 600,
            }}
          >
            Revision Required: {header.rejectionReason}
          </div>
        ) : null}

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            onKeyDown={preventSubmitOnEnter}
          >
          <SectionCard title="Quotation Details">
            <div style={{ display: "grid", gap: 18 }}>
              <SubsectionCard
                title="Document Setup"
                description="Core quotation metadata and commercial flags."
              >
                <FieldShell label="Date of Issue" error={errors.dateOfIssue}>
                  <FieldControl
                    as="input"
                    type="date"
                    value={header.dateOfIssue}
                    readOnly
                    data-field="dateOfIssue"
                    hasError={Boolean(errors.dateOfIssue)}
                    preview={header.dateOfIssue}
                  />
                </FieldShell>
                <FieldShell label="Time of Issue" error={errors.timeOfIssue}>
                  <FieldControl
                    as="input"
                    value={header.timeOfIssue}
                    readOnly
                    data-field="timeOfIssue"
                    hasError={Boolean(errors.timeOfIssue)}
                    preview={header.timeOfIssue}
                  />
                </FieldShell>
                <FieldShell label="Quotation No">
                  <FieldControl
                    as="input"
                    value={header.quotationNo}
                    readOnly
                    preview={header.quotationNo}
                    placeholder={AUTO_GENERATED_FIELD_PLACEHOLDER}
                  />
                </FieldShell>
                <FieldShell label="Revision No.">
                  <FieldControl
                    as="input"
                    value={header.subQuotationNo}
                    readOnly
                    preview={header.subQuotationNo}
                    placeholder={AUTO_GENERATED_FIELD_PLACEHOLDER}
                  />
                </FieldShell>
                <FieldShell
                  label="Quotation Status"
                  error={errors.quotationStatus}
                >
                  <FieldControl
                    as="select"
                    value={header.quotationStatus}
                    onChange={(event) =>
                      setHeaderField("quotationStatus", event.target.value)
                    }
                    data-field="quotationStatus"
                    hasError={Boolean(errors.quotationStatus)}
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </FieldControl>
                </FieldShell>
                <FieldShell
                  label="Quotation Effective"
                  error={errors.quotationEffective}
                >
                  <FieldControl
                    as="input"
                    type="date"
                    value={header.quotationEffective}
                    onChange={(event) =>
                      setHeaderField("quotationEffective", event.target.value)
                    }
                    data-field="quotationEffective"
                    hasError={Boolean(errors.quotationEffective)}
                  />
                </FieldShell>
                <FieldShell
                  label="Quotation Valid"
                  error={errors.quotationValid}
                >
                  <FieldControl
                    as="input"
                    type="date"
                    value={header.quotationValid}
                    onChange={(event) =>
                      setHeaderField("quotationValid", event.target.value)
                    }
                    data-field="quotationValid"
                    hasError={Boolean(errors.quotationValid)}
                  />
                </FieldShell>
                <FieldShell label="Incoterm" error={errors.incoterm}>
                  <FieldControl
                    as="select"
                    value={header.incoterm}
                    onChange={(event) => setHeaderField("incoterm", event.target.value)}
                    data-field="incoterm"
                    hasError={Boolean(errors.incoterm)}
                  >
                    <option value="">Select</option>
                    {INCOTERMS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </FieldControl>
                </FieldShell>
                <FieldShell label="Load Type" error={errors.shipmentType}>
                  <FieldControl
                    as="select"
                    value={header.shipmentType}
                    onChange={(event) =>
                      handleShipmentTypeChange(event.target.value)
                    }
                    data-field="shipmentType"
                    hasError={Boolean(errors.shipmentType)}
                  >
                    <option value="">Select</option>
                    {LOAD_TYPE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </FieldControl>
                </FieldShell>
                <FieldShell label="Shipment Type">
                  <FieldControl
                    as="select"
                    value={header.shipmentType2}
                    onChange={(event) =>
                      setHeaderField("shipmentType2", event.target.value)
                    }
                  >
                    <option value="">Select</option>
                    {SEA_SHIPMENT_TYPE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </FieldControl>
                </FieldShell>
                <FieldShell label="Inquiry Type" error={errors.inquiryType}>
                  <FieldControl
                    as="select"
                    value={header.inquiryType}
                    onChange={(event) =>
                      setHeaderField("inquiryType", event.target.value)
                    }
                    data-field="inquiryType"
                    hasError={Boolean(errors.inquiryType)}
                  >
                    <option value="">Select</option>
                    {INQUIRY_TYPE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </FieldControl>
                </FieldShell>
                <FieldShell label="Inquiry No.">
                  <FieldControl
                    as="input"
                    value={header.inquiryNo}
                    onChange={(event) =>
                      setHeaderField("inquiryNo", event.target.value)
                    }
                  />
                </FieldShell>
              </SubsectionCard>

              <SubsectionCard
                title="Customer Setup"
                description="Customer master data and vertical details with Rate Runner lookups."
              >
                <FieldShell
                  label="Customer"
                  loading={
                    rrCustomersLoading &&
                    Boolean(String(header.customerName || "").trim())
                  }
                  hint="Rate Runner"
                >
                  <FieldControl
                    as="input"
                    list={RR_HEADER_CUSTOMER_DATALIST_ID}
                    value={header.customerName}
                    readOnly
                    loading={
                      rrCustomersLoading &&
                      Boolean(String(header.customerName || "").trim())
                    }
                    placeholder="Auto generated"
                  />
                </FieldShell>
                <FieldShell
                  label="Consigned Shipment By"
                  error={errors.consignedShipmentBy}
                  loading={
                    rrCustomersLoading &&
                    Boolean(String(header.consignedShipmentBy || "").trim())
                  }
                  hint="Rate Runner"
                >
                  <FieldControl
                    as="input"
                    list={RR_CONSIGNED_CUSTOMER_DATALIST_ID}
                    value={header.consignedShipmentBy}
                    onChange={(event) =>
                      handleConsignedCustomerChange(event.target.value)
                    }
                    data-field="consignedShipmentBy"
                    hasError={Boolean(errors.consignedShipmentBy)}
                    loading={
                      rrCustomersLoading &&
                      Boolean(String(header.consignedShipmentBy || "").trim())
                    }
                  />
                </FieldShell>
                <FieldShell
                  label="Actual Customer"
                  error={errors.actualCustomer}
                  loading={
                    rrCustomersLoading &&
                    Boolean(String(header.actualCustomer || "").trim())
                  }
                  hint="Rate Runner"
                >
                  <FieldControl
                    as="input"
                    list={RR_ACTUAL_CUSTOMER_DATALIST_ID}
                    value={header.actualCustomer}
                    onChange={(event) =>
                      handleActualCustomerChange(event.target.value)
                    }
                    data-field="actualCustomer"
                    hasError={Boolean(errors.actualCustomer)}
                    loading={
                      rrCustomersLoading &&
                      Boolean(String(header.actualCustomer || "").trim())
                    }
                  />
                </FieldShell>
                <FieldShell label="Vertical Customer">
                  <FieldControl
                    as="input"
                    value={header.verticalCustomer}
                    onChange={(event) =>
                      setHeaderField("verticalCustomer", event.target.value)
                    }
                  />
                </FieldShell>
                <FieldShell label="Vertical Consigned">
                  <FieldControl
                    as="input"
                    value={header.verticalConsigned}
                    onChange={(event) =>
                      setHeaderField("verticalConsigned", event.target.value)
                    }
                  />
                </FieldShell>
                <FieldShell label="Vertical Actual">
                  <FieldControl
                    as="input"
                    value={header.verticalActual}
                    onChange={(event) =>
                      setHeaderField("verticalActual", event.target.value)
                    }
                  />
                </FieldShell>
              </SubsectionCard>

              <SubsectionCard
                title="Attention & Contact"
                description="Keep the attention person details together and let contact fields autofill from the selected consigned customer."
                columns="repeat(auto-fit, minmax(180px, 1fr))"
              >
                <div
                  style={{
                    gridColumn: "1 / -1",
                    padding: "14px 16px",
                    borderRadius: 14,
                    background:
                      "linear-gradient(135deg, rgba(0, 91, 172, 0.08) 0%, rgba(0, 173, 239, 0.12) 100%)",
                    border: `1px solid rgba(0, 91, 172, 0.12)`,
                  }}
                  title={buildPreviewTitle(buildAttentionDisplayName(header), "Attention Preview")}
                >
                  <div
                    style={{
                      color: WICE_COLORS.muted,
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    Attention Preview
                  </div>
                  <div
                    style={{
                      marginTop: 6,
                      color: WICE_COLORS.primaryDark,
                      fontWeight: 800,
                      fontSize: 18,
                    }}
                  >
                    {buildAttentionDisplayName(header) || "No attention details yet"}
                  </div>
                </div>
                <FieldShell
                  label="Attention Title"
                  error={errors.attentionTitle}
                >
                  <FieldControl
                    as="select"
                    value={header.attentionTitle}
                    onChange={(event) =>
                      setHeaderField("attentionTitle", event.target.value)
                    }
                    data-field="attentionTitle"
                    hasError={Boolean(errors.attentionTitle)}
                  >
                    {ATTENTION_TITLE_OPTIONS.map((option) => (
                      <option key={option || "blank"} value={option}>
                        {option}
                      </option>
                    ))}
                  </FieldControl>
                </FieldShell>
                <FieldShell
                  label="Attention Name"
                  error={errors.attentionName}
                  loading={rrContactsLoading && Boolean(header.consignedShipmentById)}
                  hint={
                    header.consignedShipmentById
                      ? "Rate Runner contact"
                      : "Pick consigned customer first"
                  }
                >
                  <FieldControl
                    as="input"
                    list={RR_CONTACT_DATALIST_ID}
                    value={header.attentionName}
                    onChange={(event) =>
                      handleAttentionNameChange(event.target.value)
                    }
                    data-field="attentionName"
                    hasError={Boolean(errors.attentionName)}
                    loading={rrContactsLoading && Boolean(header.consignedShipmentById)}
                  />
                </FieldShell>
                <FieldShell label="Attention Surname">
                  <FieldControl
                    as="input"
                    value={header.attentionSurname}
                    onChange={(event) =>
                      setHeaderField("attentionSurname", event.target.value)
                    }
                  />
                </FieldShell>
                <FieldShell label="Attention Nickname">
                  <FieldControl
                    as="input"
                    value={header.attentionNickname}
                    onChange={(event) =>
                      setHeaderField("attentionNickname", event.target.value)
                    }
                  />
                </FieldShell>
                <FieldShell label="Phone Number">
                  <FieldControl
                    as="input"
                    value={header.phoneNumber}
                    onChange={(event) =>
                      setHeaderField("phoneNumber", event.target.value)
                    }
                  />
                </FieldShell>
                <FieldShell label="Office Number">
                  <FieldControl
                    as="input"
                    value={header.officeNumber}
                    onChange={(event) =>
                      setHeaderField("officeNumber", event.target.value)
                    }
                  />
                </FieldShell>
                <FieldShell label="Ext">
                  <FieldControl
                    as="input"
                    value={header.ext}
                    onChange={(event) => setHeaderField("ext", event.target.value)}
                  />
                </FieldShell>
              </SubsectionCard>
            </div>
          </SectionCard>

          <SectionCard title="Cargo Information">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 16,
                marginBottom: 20,
              }}
            >
              <div style={{ gridColumn: "1 / -1" }}>
                <FieldShell label="Goods Description">
                  <textarea
                    value={cargoInformation.goodsDescription}
                    onChange={(event) =>
                      setCargoField("goodsDescription", event.target.value)
                    }
                    rows={3}
                    style={{ ...baseInputStyle(false), resize: "vertical" }}
                  />
                </FieldShell>
              </div>
              {isLclLoadType ? (
                <>
                  <FieldShell label="Quantity" error={errors.cargoQuantity}>
                    <input
                      data-field="cargoQuantity"
                      type="number"
                      min="0"
                      step="1"
                      value={cargoInformation.lclQuantity}
                      onChange={(event) =>
                        setCargoField(
                          "lclQuantity",
                          sanitizeIntegerInput(event.target.value),
                        )
                      }
                      style={baseInputStyle(Boolean(errors.cargoQuantity))}
                    />
                  </FieldShell>
                  <FieldShell label="Unit">
                    <select
                      value={cargoInformation.lclUnit}
                      onChange={(event) =>
                        setCargoField("lclUnit", event.target.value)
                      }
                      style={baseInputStyle(false)}
                    >
                      <option value="">Select</option>
                      {LCL_UNIT_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </FieldShell>
                </>
              ) : (
                <>
                  <FieldShell label="Quantity 20'" error={errors.cargoQuantity}>
                    <input
                      data-field="cargoQuantity"
                      value={cargoInformation.quantities.quantity20}
                      onChange={(event) =>
                        updateQuantityField("quantity20", event.target.value)
                      }
                      style={baseInputStyle(Boolean(errors.cargoQuantity))}
                    />
                  </FieldShell>
                  <FieldShell label="Quantity 40'" error={errors.cargoQuantity}>
                    <input
                      value={cargoInformation.quantities.quantity40}
                      onChange={(event) =>
                        updateQuantityField("quantity40", event.target.value)
                      }
                      style={baseInputStyle(Boolean(errors.cargoQuantity))}
                    />
                  </FieldShell>
                  <FieldShell label="Quantity 45'" error={errors.cargoQuantity}>
                    <input
                      value={cargoInformation.quantities.quantity45}
                      onChange={(event) =>
                        updateQuantityField("quantity45", event.target.value)
                      }
                      style={baseInputStyle(Boolean(errors.cargoQuantity))}
                    />
                  </FieldShell>
                  <FieldShell label="Total">
                    <input
                      readOnly
                      value={String(containerQuantities.total)}
                      style={{ ...baseInputStyle(false), background: "#F9FAFB" }}
                    />
                  </FieldShell>
                </>
              )}
              <FieldShell label="Weight (Kg)">
                <input
                  value={cargoInformation.weightKg}
                  onChange={(event) =>
                    setCargoField(
                      "weightKg",
                      sanitizeIntegerInput(event.target.value),
                    )
                  }
                  style={baseInputStyle(false)}
                />
              </FieldShell>
              <FieldShell label="Temperature Range (℃)">
                <input
                  value={cargoInformation.specialConditions.temperatureRange}
                  onChange={(event) =>
                    setSpecialConditionField(
                      "temperatureRange",
                      sanitizeIntegerInput(event.target.value),
                    )
                  }
                  style={baseInputStyle(false)}
                />
              </FieldShell>
              <FieldShell label="Hazmat Class">
                <select
                  value={cargoInformation.specialConditions.hazmatClass}
                  onChange={(event) =>
                    setSpecialConditionField("hazmatClass", event.target.value)
                  }
                  style={baseInputStyle(false)}
                >
                  <option value="">Select</option>
                  {HAZMAT_CLASS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </FieldShell>
              <FieldShell label="UN Number" error={errors.unNumber}>
                <input
                  data-field="unNumber"
                  value={cargoInformation.specialConditions.unNumber}
                  onChange={(event) =>
                    setSpecialConditionField(
                      "unNumber",
                      sanitizeUNNumber(event.target.value),
                    )
                  }
                  placeholder="UN1234"
                  style={baseInputStyle(Boolean(errors.unNumber))}
                />
              </FieldShell>
              <FieldShell label="Stackable">
                <select
                  value={cargoInformation.specialConditions.stackable}
                  onChange={(event) =>
                    setSpecialConditionField("stackable", event.target.value)
                  }
                  style={baseInputStyle(false)}
                >
                  <option value="">Select</option>
                  {STACKABLE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </FieldShell>
            </div>

            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 12,
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <h4 style={{ margin: 0, color: WICE_COLORS.primary }}>
                  Dimensions (cm)
                </h4>
                <ActionButton variant="ghost" onClick={addDimensionRow}>
                  Add Dimension Row
                </ActionButton>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    minWidth: 900,
                  }}
                >
                  <thead>
                    <tr style={{ background: WICE_COLORS.surfaceAlt }}>
                      {[
                        "Width",
                        "Length",
                        "Height",
                        "Dimension",
                        "Volume (CBM)",
                        "",
                      ].map((label) => (
                        <th
                          key={label}
                          style={{
                            border: `1px solid ${WICE_COLORS.border}`,
                            padding: "10px 8px",
                            textAlign: "left",
                            color: WICE_COLORS.primary,
                            fontSize: 12,
                          }}
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {cargoInformation.dimensions.map((row, index) => (
                      <tr key={row.id}>
                        {["width", "length", "height"].map((field) => (
                          <td
                            key={field}
                            style={{
                              border: `1px solid ${WICE_COLORS.border}`,
                              padding: 8,
                            }}
                          >
                            <input
                              value={row[field]}
                              onChange={(event) =>
                                updateDimensionRow(index, field, event.target.value)
                              }
                              style={tableInputStyle(120)}
                            />
                          </td>
                        ))}
                        <td
                          style={{
                            border: `1px solid ${WICE_COLORS.border}`,
                            padding: 8,
                            fontWeight: 700,
                          }}
                        >
                          {getDimensionString(row)}
                        </td>
                        <td
                          style={{
                            border: `1px solid ${WICE_COLORS.border}`,
                            padding: 8,
                            fontWeight: 700,
                          }}
                        >
                          {formatNumber(calculateDimensionVolume(row))}
                        </td>
                        <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                          <ActionButton
                            variant="danger"
                            onClick={() => removeDimensionRow(index)}
                          >
                            {getRemoveRowLabel(cargoInformation.dimensions)}
                          </ActionButton>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div
                style={{
                  marginTop: 12,
                  padding: "12px 16px",
                  borderRadius: 12,
                  background: WICE_COLORS.surfaceAlt,
                  color: WICE_COLORS.primary,
                  fontWeight: 700,
                }}
              >
                Total Volume (CBM): {formatNumber(totalVolume)}
              </div>
            </div>
          </SectionCard>
          <SectionCard
            title={config.headingTitle}
            headerBackground="#ED1C24"
            hideBody
            marginBottom={0}
          />

          <SectionCard
            title="Origin Charge"
            subtitle={MODE_INTRO_TEXT[config.mode] || ORIGIN_DESCRIPTION}
            headerBackground="#2A388F"
            hideBody
          >
          </SectionCard>

          {renderChargeSection({
            sectionKey: "origin-local",
            title: "Local Charge at Origin",
            rows: originLocalRows,
            setter: setOriginLocalRows,
            currency: "THB",
            summaryLabel: "Total Origin Charge:",
          })}

          {renderChargeSection({
            sectionKey: "origin-customs",
            title: "Customs Clearance Charge at Origin",
            rows: originCustomsRows,
            setter: setOriginCustomsRows,
            currency: "THB",
            summaryLabel: "Total Customs Clearance Charge (At Origin):",
          })}

          {renderTransportSection({
            sectionKey: "origin-transport",
            title: "Domestic Transport Charge at Origin",
            rows: originTransportRows,
            setter: setOriginTransportRows,
            currency: "THB",
            notes: originTransportNotes,
            setNotes: setOriginTransportNotes,
            summaryLabel: "Total Domestic Transport Charge (At Origin):",
          })}

          <SectionCard
            title="Freight Charge"
            headerBackground="#2A388F"
            hideBody
          />

          <SectionCard
            title="Ocean Freight Charge"
            titleFontSize={16}
            headerPadding="12px 18px"
          >
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: 2700,
                }}
              >
                <thead>
                  <tr style={{ background: WICE_COLORS.surfaceAlt }}>
                    {[
                      "Place of Receipt Code",
                      "Place of Receipt Name",
                      "Port of Loading Code",
                      "Port of Loading Name",
                      "Port of Discharge Code",
                      "Port of Discharge Name",
                      "Place of Delivery Code",
                      "Place of Delivery Name",
                      "Final Destination",
                      "Currency",
                      "20'",
                      "40'",
                      "45'",
                      "LCL",
                      "Container Type",
                      "Dimension",
                      "Volume (CBM)",
                      "Shipping Line",
                      "ETD",
                      "CLS",
                      "Transit Time (T/T)",
                    ].map((label) => (
                      <th
                        key={label}
                        rowSpan={2}
                        style={{
                          border: `1px solid ${WICE_COLORS.border}`,
                          padding: "10px 8px",
                          textAlign: "left",
                          verticalAlign: "middle",
                          color: WICE_COLORS.primary,
                          fontSize: 12,
                        }}
                      >
                        {label}
                      </th>
                    ))}
                    <th
                      colSpan={3}
                      style={{
                        border: `1px solid ${WICE_COLORS.border}`,
                        padding: "10px 8px",
                        textAlign: "center",
                        color: WICE_COLORS.primary,
                        fontSize: 12,
                      }}
                    >
                      Free Time
                    </th>
                    {["Remark", "Inquiry No.", ""].map((label) => (
                      <th
                        key={`tail-${label || "actions"}`}
                        rowSpan={2}
                        style={{
                          border: `1px solid ${WICE_COLORS.border}`,
                          padding: "10px 8px",
                          textAlign: "left",
                          verticalAlign: "middle",
                          color: WICE_COLORS.primary,
                          fontSize: 12,
                        }}
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                  <tr style={{ background: WICE_COLORS.surfaceAlt }}>
                    {["DEM", "DET", "Day"].map((label) => (
                      <th
                        key={label}
                        style={{
                          border: `1px solid ${WICE_COLORS.border}`,
                          padding: "10px 8px",
                          textAlign: "left",
                          color: WICE_COLORS.primary,
                          fontSize: 12,
                        }}
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {oceanFreightRows.map((row, index) => {
                    const currencyErrorKey = getRowFieldErrorKey(
                      "ocean-freight",
                      index,
                      "currency",
                    );
                    const containerTypeErrorKey = getRowFieldErrorKey(
                      "ocean-freight",
                      index,
                      "containerType",
                    );
                    const inquiryErrorKey = getRowFieldErrorKey(
                      "ocean-freight",
                      index,
                      "inquiryNo",
                    );
                    return (
                    <tr key={row.id}>
                      {[
                        ["placeOfReceiptCode", "placeOfReceiptName"],
                        ["portOfLoadingCode", "portOfLoadingName"],
                        ["portOfDischargeCode", "portOfDischargeName"],
                        ["placeOfDeliveryCode", "placeOfDeliveryName"],
                      ].map(([codeField, nameField]) => (
                        <React.Fragment key={codeField}>
                          <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                            <FieldControl
                              as="input"
                              compact
                              loading={isApiFieldLoading(
                                getSeaportLoadingKey(index, codeField),
                              )}
                              list={SEAPORT_DATALIST_ID}
                              value={row[codeField]}
                              onChange={(event) =>
                                void handlePortCodeInputChange(
                                  index,
                                  codeField,
                                  nameField,
                                  event.target.value,
                                  getSeaportLoadingKey(index, codeField),
                                )
                              }
                              onBlur={(event) =>
                                void handlePortCodeBlur(
                                  index,
                                  codeField,
                                  nameField,
                                  event.target.value,
                                  getSeaportLoadingKey(index, codeField),
                                )
                              }
                              style={tableInputStyle(150)}
                            />
                          </td>
                          <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                            <FieldControl
                              as="input"
                              compact
                              readOnly
                              value={row[nameField]}
                              style={tableReadonlyInputStyle(180)}
                            />
                          </td>
                        </React.Fragment>
                      ))}
                      <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                        <FieldControl
                          as="input"
                          compact
                          value={row.finalDestination}
                          onChange={(event) =>
                            updateRow(
                              setOceanFreightRows,
                              index,
                              "finalDestination",
                              event.target.value,
                            )
                          }
                          style={tableInputStyle(180)}
                        />
                      </td>
                      <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                        <FieldControl
                          as="select"
                          compact
                          data-field={currencyErrorKey}
                          hasError={Boolean(errors[currencyErrorKey])}
                          value={row.currency}
                          onChange={(event) =>
                            updateRow(
                              setOceanFreightRows,
                              index,
                              "currency",
                              event.target.value,
                            )
                          }
                          style={tableInputStyle(110)}
                        >
                          <option value=""></option>
                          {CURRENCIES.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </FieldControl>
                      </td>
                      {["rate20", "rate40", "rate45", "rateLCL"].map((field) => (
                        <td
                          key={field}
                          style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}
                        >
                          <FieldControl
                            as="input"
                            compact
                            value={row[field]}
                            onChange={(event) =>
                              updateRow(
                                setOceanFreightRows,
                                index,
                                field,
                                field === "rateLCL"
                                  ? sanitizeDecimalInput(event.target.value)
                                  : sanitizeIntegerInput(event.target.value),
                              )
                            }
                            style={tableInputStyle(100)}
                          />
                        </td>
                      ))}
                      <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                        <FieldControl
                          as="select"
                          compact
                          data-field={containerTypeErrorKey}
                          hasError={Boolean(errors[containerTypeErrorKey])}
                          value={row.containerType}
                          onChange={(event) =>
                            updateRow(
                              setOceanFreightRows,
                              index,
                              "containerType",
                              event.target.value,
                            )
                          }
                          style={tableInputStyle(120)}
                        >
                          <option value="">Select</option>
                          {CONTAINER_TYPE_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </FieldControl>
                      </td>
                      <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                        <FieldControl
                          as="select"
                          compact
                          value={row.dimensionId}
                          onChange={(event) => {
                            const selected = dimensionOptions.find(
                              (option) => option.id === event.target.value,
                            );
                            updateRow(
                              setOceanFreightRows,
                              index,
                              "dimensionId",
                              event.target.value,
                            );
                            updateRow(
                              setOceanFreightRows,
                              index,
                              "dimension",
                              selected?.dimension || "",
                            );
                            updateRow(
                              setOceanFreightRows,
                              index,
                              "volumeCBM",
                              selected ? String(selected.volumeCBM) : "",
                            );
                          }}
                          style={tableInputStyle(180)}
                        >
                          <option value="">Select</option>
                          {dimensionOptions.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.dimension}
                            </option>
                          ))}
                        </FieldControl>
                      </td>
                      <td
                        style={{
                          border: `1px solid ${WICE_COLORS.border}`,
                          padding: 8,
                          fontWeight: 700,
                        }}
                      >
                        {header.loadType === "LCL"
                          ? formatNumber(row.volumeCBM || totalVolume)
                          : formatNumber(row.volumeCBM)}
                      </td>
                      <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                        <FieldControl
                          as="input"
                          compact
                          list={SHIPPING_LINE_DATALIST_ID}
                          value={row.shippingLine}
                          onChange={(event) => {
                            updateRow(
                              setOceanFreightRows,
                              index,
                              "shippingLine",
                              event.target.value,
                            );
                            handleShippingLineInput(event.target.value);
                          }}
                          onBlur={(event) =>
                            updateRow(
                              setOceanFreightRows,
                              index,
                              "shippingLine",
                              applyShippingLineSelection(event.target.value),
                            )
                          }
                          style={tableInputStyle(180)}
                        />
                      </td>
                      <td
                        style={{
                          border: `1px solid ${WICE_COLORS.border}`,
                          padding: 8,
                          verticalAlign: "top",
                        }}
                      >
                        <ScheduleFrequencyField
                          value={row.etd}
                          colors={WICE_COLORS}
                          minWidth={200}
                          maxHeight={72}
                          onChange={(nextValue) =>
                            updateRow(
                              setOceanFreightRows,
                              index,
                              "etd",
                              nextValue,
                            )
                          }
                        />
                      </td>
                      <td
                        style={{
                          border: `1px solid ${WICE_COLORS.border}`,
                          padding: 8,
                          verticalAlign: "top",
                        }}
                      >
                        <ScheduleFrequencyField
                          value={row.cls}
                          colors={WICE_COLORS}
                          includeTime
                          minWidth={200}
                          maxHeight={72}
                          timeInputStyle={{
                            ...tableInputStyle(110),
                            minWidth: 0,
                            width: "100%",
                          }}
                          onChange={(nextValue) =>
                            updateRow(
                              setOceanFreightRows,
                              index,
                              "cls",
                              nextValue,
                            )
                          }
                        />
                      </td>
                      <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                        <FieldControl
                          as="input"
                          compact
                          value={row.transitTime}
                          onChange={(event) =>
                            updateRow(
                              setOceanFreightRows,
                              index,
                              "transitTime",
                              event.target.value,
                            )
                          }
                          style={tableInputStyle(130)}
                        />
                      </td>
                      {["freetimeDEM", "freetimeDET", "freetimeDay"].map((field) => (
                        <td
                          key={field}
                          style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}
                        >
                          <FieldControl
                            as="input"
                            compact
                            value={row[field]}
                            onChange={(event) =>
                              updateRow(
                                setOceanFreightRows,
                                index,
                                field,
                                field === "freetimeDay"
                                  ? sanitizeIntegerInput(event.target.value)
                                  : event.target.value,
                              )
                            }
                            style={tableInputStyle(90)}
                          />
                        </td>
                      ))}
                      <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                        <FieldControl
                          as="input"
                          compact
                          value={row.remark}
                          onChange={(event) =>
                            updateRow(
                              setOceanFreightRows,
                              index,
                              "remark",
                              event.target.value,
                            )
                          }
                          style={tableInputStyle(170)}
                        />
                      </td>
                      <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                        <FieldControl
                          as="input"
                          compact
                          data-field={inquiryErrorKey}
                          hasError={Boolean(errors[inquiryErrorKey])}
                          value={row.inquiryNo}
                          onChange={(event) =>
                            updateRow(
                              setOceanFreightRows,
                              index,
                              "inquiryNo",
                              event.target.value,
                            )
                          }
                          style={tableInputStyle(130)}
                        />
                      </td>
                      <td style={{ border: `1px solid ${WICE_COLORS.border}`, padding: 8 }}>
                        <ActionButton
                          variant="danger"
                          onClick={() =>
                            removeRow(setOceanFreightRows, index, createEmptyOceanRow)
                          }
                        >
                          {getRemoveRowLabel(oceanFreightRows)}
                        </ActionButton>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              <ActionButton variant="ghost" onClick={addOceanRow}>
                Add Row
              </ActionButton>
            </div>
          </SectionCard>

          {renderChargeSection({
            sectionKey: "freight-surcharge",
            title: "Ocean Freight Surcharge",
            rows: oceanSurchargeRows,
            setter: setOceanSurchargeRows,
            currency: "USD",
            summaryLabel: "Total Ocean Freight Surcharge:",
            remark: oceanSurchargeRemark,
            setRemark: setOceanSurchargeRemark,
            includeInquiry: true,
          })}

          <SectionCard
            title="Destination Charge"
            headerBackground="#2A388F"
            hideBody
          />

          {renderChargeSection({
            sectionKey: "destination-local",
            title: "Local Charge at Destination",
            rows: destinationLocalRows,
            setter: setDestinationLocalRows,
            currency: "USD",
            summaryLabel: "Total Local Charge (At Destination):",
          })}

          {renderChargeSection({
            sectionKey: "destination-customs",
            title: "Customs Clearance Charge at Destination",
            rows: destinationCustomsRows,
            setter: setDestinationCustomsRows,
            currency: "USD",
            summaryLabel: "Total Customs Clearance Charge (At Destination):",
          })}

          {renderTransportSection({
            sectionKey: "destination-transport",
            title: "Domestic Transport Charge at Destination",
            rows: destinationTransportRows,
            setter: setDestinationTransportRows,
            currency: "USD",
            notes: destinationTransportNotes,
            setNotes: setDestinationTransportNotes,
            summaryLabel: "Total Domestic Transport Charge (At Destination):",
          })}

          <SectionCard hideHeader>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 16,
                marginBottom: 20,
              }}
            >
                <FieldShell
                  label="Credit Term (Days)"
                  error={errors.creditTermDays}
                >
                <input
                  data-field="creditTermDays"
                  value={creditTermDays}
                  onChange={(event) =>
                    setCreditTermDays(sanitizeIntegerInput(event.target.value))
                  }
                  style={baseInputStyle(Boolean(errors.creditTermDays))}
                />
              </FieldShell>
              <div style={{ gridColumn: "1 / -1" }}>
                <FieldShell label="Footer Remark">
                  <textarea
                    value={footerRemark}
                    onChange={(event) => setFooterRemark(event.target.value)}
                    rows={3}
                    style={{ ...baseInputStyle(false), resize: "vertical" }}
                  />
                </FieldShell>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                gap: 20,
              }}
            >
              <div
                style={{
                  border: `1px solid ${WICE_COLORS.border}`,
                  borderRadius: 14,
                  padding: 18,
                  background: "#fff",
                }}
              >
                <h4 style={{ marginTop: 0, color: WICE_COLORS.primary }}>
                  Proposed By
                </h4>
                <div style={{ display: "grid", gap: 12 }}>
                  {[
                    ["name", "Name"],
                    ["company", "Company"],
                    ["phoneNo", "Phone"],
                    ["officeNo", "Office"],
                    ["ext", "Ext"],
                  ].map(([field, label]) => (
                    <FieldShell key={field} label={label}>
                      <input
                        value={signatureProposed[field]}
                        onChange={(event) =>
                          markSignatureTouched(
                            proposedTouchedRef,
                            field,
                            setSignatureProposed,
                            event.target.value,
                          )
                        }
                        style={baseInputStyle(false)}
                      />
                    </FieldShell>
                  ))}
                </div>
              </div>

              <div
                style={{
                  border: `1px solid ${WICE_COLORS.border}`,
                  borderRadius: 14,
                  padding: 18,
                  background: "#fff",
                }}
              >
                <h4 style={{ marginTop: 0, color: WICE_COLORS.primary }}>
                  Approved By
                </h4>
                <div style={{ display: "grid", gap: 12 }}>
                  {[
                    ["name", "Name"],
                    ["company", "Company"],
                    ["phoneNo", "Phone"],
                    ["officeNo", "Office"],
                    ["ext", "Ext"],
                  ].map(([field, label]) => (
                    <FieldShell key={field} label={label}>
                      <input
                        value={signatureApproved[field]}
                        onChange={(event) =>
                          markSignatureTouched(
                            approvedTouchedRef,
                            field,
                            setSignatureApproved,
                            event.target.value,
                          )
                        }
                        style={baseInputStyle(false)}
                      />
                    </FieldShell>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
            <ActionButton
              variant="ghost"
              onClick={() => navigate("/quotations")}
            >
              Cancel
            </ActionButton>
            <ActionButton type="submit" disabled={loading}>
              {loading
                ? "Saving..."
                : isEdit
                  ? "Update Quotation"
                  : "Create Quotation"}
            </ActionButton>
          </div>
      </form>
    </QuotationPageShell>
  );
}
