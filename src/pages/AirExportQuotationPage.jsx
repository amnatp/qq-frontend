import React, { useEffect, useRef, useState } from "react";
import { Modal } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import {
  getAirportByCode,
  getChargeCodes,
  getLocations,
  getNextQuotationNumber,
  getProfile,
} from "../api";
import { getToken } from "../auth";
import airlinesData from "../data/airlines.json";
import {
  ActionButton as SharedActionButton,
  buildBaseInputStyle,
  FieldControl as SharedFieldControl,
  FieldLabel as SharedFieldLabel,
  FieldShell as SharedFieldShell,
  QuotationPageShell,
  SectionCard as SharedSectionCard,
  Spinner as SharedSpinner,
  SubsectionCard as SharedSubsectionCard,
  SummaryBox as SharedSummaryBox,
  TableCard as SharedTableCard,
  TableWrap as SharedTableWrap,
} from "../components/quotationFormUi";

const WICE_COLORS = {
  primary: "#005BAC",
  primaryDark: "#003B70",
  secondary: "#00ADEF",
  accent: "#F9B233",
  background: "#F4F8FB",
  border: "#D8E2EE",
  ring: "rgba(0, 91, 172, 0.14)",
  text: "#1F2A37",
  muted: "#667085",
  error: "#D92D20",
  success: "#039855",
};

const FONT_FAMILY = 'Inter, "Segoe UI", Arial, sans-serif';
const PROPOSED_COMPANY = "WICE Logistics Public Company Limited";
const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
const AIRPORT_DATALIST_ID = "air-export-airport-options";
const AIRLINE_DATALIST_ID = "air-export-airline-options";
const CHARGE_CODE_DATALIST_ID = "air-export-charge-code-options";
const LOCATION_DATALIST_ID = "air-export-location-options";
const ATTENTION_TITLE_OPTIONS = ["", "Mr.", "Ms.", "Mrs.", "K."];
const STATUS_OPTIONS = ["Pending", "Postponed", "Cancelled", "Won", "Lost"];
const INCOTERM_OPTIONS = [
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
const STACKABLE_OPTIONS = ["", "Yes", "No"];
const HAZMAT_CLASS_OPTIONS = [
  "None",
  "Class 1 – Explosives",
  "Class 2 – Gases",
  "Class 3 – Flammable Liquids",
  "Class 4 – Flammable Solids",
  "Class 5 – Oxidizers & Organic Peroxides",
  "Class 6 – Toxic & Infectious Substances",
  "Class 7 – Radioactive Material",
  "Class 8 – Corrosives",
  "Class 9 – Miscellaneous Dangerous Good",
];
const UNIT_OPTIONS = [
  "Per AWB",
  "Per HAWB",
  "Per Kg",
  "Per Shipment",
  "Per Truck",
  "Per Carton",
  "Per Pallet",
  "Per Set",
];
const CREDIT_TERM_OPTIONS = [0, 7, 15, 30, 45, 60, 90, 120];
const CURRENCIES = [
  "AED","AFN","ALL","AMD","ANG","AOA","ARS","AUD","AWG","AZN","BAM","BBD","BDT","BGN","BHD","BIF","BMD","BND","BOB","BRL","BSD","BTN","BWP","BYN","BZD","CAD","CDF","CHF","CLP","CNY","COP","CRC","CUP","CVE","CZK","DJF","DKK","DOP","DZD","EGP","ERN","ETB","EUR","FJD","FKP","GBP","GEL","GHS","GIP","GMD","GNF","GTQ","GYD","HKD","HNL","HRK","HTG","HUF","IDR","ILS","INR","IQD","IRR","ISK","JMD","JOD","JPY","KES","KGS","KHR","KMF","KPW","KRW","KWD","KYD","KZT","LAK","LBP","LKR","LRD","LSL","LYD","MAD","MDL","MGA","MKD","MMK","MNT","MOP","MRU","MUR","MVR","MWK","MXN","MYR","MZN","NAD","NGN","NIO","NOK","NPR","NZD","OMR","PAB","PEN","PGK","PHP","PKR","PLN","PYG","QAR","RON","RSD","RUB","RWF","SAR","SBD","SCR","SDG","SEK","SGD","SHP","SLE","SOS","SRD","SSP","STN","SYP","SZL","THB","TJS","TMT","TND","TOP","TRY","TTD","TWD","TZS","UAH","UGX","USD","UYU","UZS","VES","VND","VUV","WST","XAF","XCD","XOF","XPF","YER","ZAR","ZMW","ZWL",
];
const DEFAULT_LOCAL_REMARK = "Remarks: ***Subject to VAT 7%***";
const DEFAULT_AIR_FREIGHT_REMARK =
  "Remarks: ***Any cancellation/ amend/ no show is subject to additional charges once booking is made***";
const DEFAULT_AIR_FREIGHT_SECOND_REMARK =
  "- Above SSC & FSC is subject to change per Airline's announcement.";
const DEFAULT_SURCHARGE_REMARK =
  "Remarks: ***Any cancellation/ amend/ no show is subject to additional charges once booking is made***";
const DEFAULT_ORIGIN_TRANSPORT_NOTE =
  "If Any:\n- Chassis Detention\n*** Exclude any customs unspection, inspection for lift on/ off and any additional charges if incurred which will be advised case by case or as per official receipt***";
const DEFAULT_FOOTER_REMARK =
  "Remarks:\n- Rate are subject to Customs Fee/ OT, WICE Overtime, Storage Charge and excluding to any irregularity charge which will advise case by case, also subject to other charge as per receipt.\n- Hope the above offer is of interest to you and should you have any inquiry, please feel free to contact us. Look forward to serving you soon.";

const TRANSPORT_RATE_FIELDS = [
  { rateField: "wheels4", quantityField: "wheels4Quantity" },
  { rateField: "wheels6", quantityField: "wheels6Quantity" },
  { rateField: "wheels10", quantityField: "wheels10Quantity" },
];

function getCurrentDateString() {
  return new Date().toISOString().slice(0, 10);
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

function normalizeDateInput(value) {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? String(value)
    : parsed.toISOString().slice(0, 10);
}

function normalizePositiveNumberInput(value) {
  const text = String(value ?? "");
  let normalized = "";
  let seenDot = false;
  for (const ch of text) {
    if (ch >= "0" && ch <= "9") normalized += ch;
    else if (ch === "." && !seenDot) {
      normalized += ch;
      seenDot = true;
    }
  }
  return normalized;
}

function toNumber(value) {
  if (value === null || value === undefined || value === "") return 0;
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function toOptionalNumber(value) {
  if (value === null || value === undefined || value === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

function formatNumber(value) {
  if (value === null || value === undefined || value === "") return "";
  const number = Number(value);
  if (!Number.isFinite(number)) return "";
  if (Number.isInteger(number)) return String(number);
  return number.toFixed(2);
}

function hasText(value) {
  if (value === null || value === undefined) return false;
  return String(value).trim() !== "";
}

function hasAnyRowValue(row, ignoredKeys = ["total"]) {
  return Object.entries(row || {}).some(([key, value]) => {
    if (ignoredKeys.includes(key)) return false;
    return hasText(value);
  });
}

function filterFilledRows(rows, ignoredKeys = ["total"]) {
  return (rows || []).filter((row) => hasAnyRowValue(row, ignoredKeys));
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

function normalizeChargeCodeQuery(value) {
  return String(value || "").trim().toUpperCase();
}

function normalizeAirportCode(value) {
  return String(value || "").trim().toUpperCase();
}

function extractAirportCode(value) {
  return normalizeAirportCode(String(value || "").split(" - ")[0]);
}

function formatAirportLabel(code, name) {
  const cleanedCode = normalizeAirportCode(code);
  const cleanedName = String(name || "").trim();
  if (!cleanedCode) return "";
  return cleanedName ? `${cleanedCode} - (${cleanedName})` : cleanedCode;
}

function extractAirlineCode(value) {
  return String(value || "").split("-")[0].trim();
}

function createEmptyHeader() {
  return {
    dateOfIssue: "",
    timeOfIssue: "",
    quotationNo: "",
    subQuotationNo: "",
    quotationStatus: "Pending",
    rejectionReason: "",
    quotationEffective: "",
    quotationValid: "",
    incoterm: "",
    shipmentType: "",
    inquiryType: "",
    customerName: "",
    consignedShipmentBy: "",
    actualCustomer: "",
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

function createEmptyDimensionRow() {
  return { width: "", length: "", height: "" };
}

function createEmptyCargoInformation() {
  return {
    goodsDescription: "",
    quantityPallet: "",
    quantityCarton: "",
    weightKg: "",
    temperatureRange: "",
    hazmatClass: "",
    unNumber: "",
    stackable: "",
    dimensions: [createEmptyDimensionRow()],
  };
}

function createEmptyLocalChargeRow() {
  return {
    itemChargeCode: "",
    itemChargeName: "",
    currency: "THB",
    minimum: "",
    overMinimum: "0.00",
    unit: "",
    quantity: "",
    total: "",
    remark: "",
  };
}

function createEmptyCustomsRow() {
  return {
    itemChargeCode: "",
    itemChargeName: "",
    currency: "THB",
    chargeRate: "",
    unit: "",
    quantity: "",
    total: "",
    remark: "",
  };
}

function createEmptyTransportRow() {
  return {
    itemChargeCode: "",
    itemChargeName: "",
    fromCity: "",
    fromAddress: "",
    toCity: "",
    toAddress: "",
    currency: "THB",
    wheels4: "",
    wheels4Quantity: "",
    wheels6: "",
    wheels6Quantity: "",
    wheels10: "",
    wheels10Quantity: "",
    unit: "",
    total: "",
    remark: "",
  };
}

function createEmptyAirFreightRow() {
  return {
    originAirportCode: "",
    originAirportName: "",
    destinationAirportCode: "",
    destinationAirportName: "",
    transit: "",
    finalDestination: "",
    currency: "USD",
    min: "",
    rateMinus45Kg: "",
    ratePlus45Kg: "",
    ratePlus100Kg: "",
    ratePlus500Kg: "",
    ratePlus1000Kg: "",
    airline: "",
    quantity: "",
    total: "",
    inquiryNo: "",
    remark: "",
  };
}

function createEmptySurchargeRow() {
  return {
    itemChargeCode: "",
    itemChargeName: "",
    currency: "THB",
    chargeRate: "",
    unit: "",
    quantity: "",
    total: "",
    remark: "",
    inquiryNo: "",
  };
}

function normalizeDimensionRow(row = {}) {
  return { ...createEmptyDimensionRow(), ...row };
}

function normalizeLocalChargeRow(row = {}) {
  return {
    ...createEmptyLocalChargeRow(),
    ...row,
    itemChargeCode: row.itemChargeCode ?? row.code ?? "",
    itemChargeName: row.itemChargeName ?? row.name ?? "",
    remark: row.remark ?? row.remarks ?? "",
    overMinimum:
      row.overMinimum === undefined || row.overMinimum === null || row.overMinimum === ""
        ? "0.00"
        : String(row.overMinimum),
  };
}

function normalizeCustomsRow(row = {}) {
  return {
    ...createEmptyCustomsRow(),
    ...row,
    itemChargeCode: row.itemChargeCode ?? row.code ?? "",
    itemChargeName: row.itemChargeName ?? row.name ?? "",
    remark: row.remark ?? row.remarks ?? "",
  };
}

function normalizeTransportRow(row = {}) {
  return {
    ...createEmptyTransportRow(),
    ...row,
    itemChargeCode: row.itemChargeCode ?? row.code ?? "",
    itemChargeName: row.itemChargeName ?? row.name ?? "",
    fromCity: row.fromCity ?? row.originCity ?? "",
    fromAddress: row.fromAddress ?? row.pickupAddress ?? "",
    toCity: row.toCity ?? row.destinationCity ?? "",
    toAddress: row.toAddress ?? row.deliveryAddress ?? "",
    wheels4Quantity: row.wheels4Quantity ?? row.quantities?.wheels4 ?? "",
    wheels6Quantity: row.wheels6Quantity ?? row.quantities?.wheels6 ?? "",
    wheels10Quantity: row.wheels10Quantity ?? row.quantities?.wheels10 ?? "",
    remark: row.remark ?? row.remarks ?? "",
  };
}

function normalizeAirFreightRow(row = {}) {
  return {
    ...createEmptyAirFreightRow(),
    ...row,
    transit: row.transit ?? row.transfer ?? "",
    remark: row.remark ?? row.remarks ?? "",
  };
}

function normalizeSurchargeRow(row = {}) {
  return {
    ...createEmptySurchargeRow(),
    ...row,
    itemChargeCode: row.itemChargeCode ?? row.code ?? "",
    itemChargeName: row.itemChargeName ?? row.name ?? "",
    remark: row.remark ?? row.remarks ?? "",
  };
}

function calculateLocalChargeTotal(row) {
  if (!hasAnyRowValue(row)) return "";
  return Math.max(toNumber(row.minimum), toNumber(row.overMinimum) * toNumber(row.quantity));
}

function calculateCustomsTotal(row) {
  if (!hasAnyRowValue(row)) return "";
  return toNumber(row.chargeRate) * toNumber(row.quantity);
}

function calculateTransportTotal(row) {
  if (!hasAnyRowValue(row)) return "";
  return TRANSPORT_RATE_FIELDS.reduce((sum, field) => {
    return sum + toNumber(row[field.rateField]) * toNumber(row[field.quantityField]);
  }, 0);
}

function resolveAirFreightRate(row) {
  const quantity = toNumber(row.quantity);
  if (quantity >= 1000) return toNumber(row.ratePlus1000Kg);
  if (quantity >= 500) return toNumber(row.ratePlus500Kg);
  if (quantity >= 100) return toNumber(row.ratePlus100Kg);
  if (quantity >= 45) return toNumber(row.ratePlus45Kg);
  if (quantity > 0) return toNumber(row.rateMinus45Kg);
  return 0;
}

function calculateAirFreightTotal(row) {
  if (!hasAnyRowValue(row)) return "";
  return Math.max(toNumber(row.min), resolveAirFreightRate(row) * toNumber(row.quantity));
}

function calculateSurchargeTotal(row) {
  if (!hasAnyRowValue(row)) return "";
  return toNumber(row.chargeRate) * toNumber(row.quantity);
}

function groupTotalsByCurrency(rows, calculator) {
  return (rows || []).reduce((totals, row) => {
    const amount = calculator(row);
    const currency = String(row?.currency || "").trim() || "N/A";
    if (amount === "" || !Number.isFinite(Number(amount))) return totals;
    totals[currency] = (totals[currency] || 0) + Number(amount);
    return totals;
  }, {});
}

function mergeCurrencyTotals(...totalsList) {
  return totalsList.reduce((merged, totals) => {
    Object.entries(totals || {}).forEach(([currency, amount]) => {
      merged[currency] = (merged[currency] || 0) + amount;
    });
    return merged;
  }, {});
}

function formatCurrencyTotals(totals) {
  const entries = Object.entries(totals || {}).filter(([, amount]) => amount !== 0);
  if (!entries.length) return "-";
  return entries.map(([currency, amount]) => `${currency} ${formatNumber(amount)}`).join(" | ");
}

function SectionCard(props) {
  return <SharedSectionCard colors={WICE_COLORS} {...props} />;
}

function Spinner(props) {
  return <SharedSpinner colors={WICE_COLORS} {...props} />;
}

function FieldLabel(props) {
  return <SharedFieldLabel colors={WICE_COLORS} {...props} />;
}

function baseInputStyle(hasError = false, options = {}) {
  return buildBaseInputStyle(WICE_COLORS, hasError, options);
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

function ActionButton(props) {
  return <SharedActionButton colors={WICE_COLORS} {...props} />;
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

function TableCard(props) {
  return <SharedTableCard colors={WICE_COLORS} {...props} />;
}

function TableWrap(props) {
  return <SharedTableWrap colors={WICE_COLORS} {...props} />;
}

const tableHeaderCellStyle = {
  padding: "12px 10px",
  textAlign: "left",
  color: WICE_COLORS.primaryDark,
  background: "rgb(238, 245, 251)",
  fontSize: 12,
  fontWeight: 700,
  borderBottom: `1px solid ${WICE_COLORS.border}`,
  whiteSpace: "nowrap",
};

const tableCellStyle = {
  padding: 8,
  borderBottom: `1px solid ${WICE_COLORS.border}`,
  verticalAlign: "top",
  background: "#FFFFFF",
};

function CurrencySelect({ value, onChange, ...props }) {
  return (
    <FieldControl as="select" value={value} onChange={onChange} compact {...props}>
      {CURRENCIES.map((currency) => (
        <option key={currency} value={currency}>
          {currency}
        </option>
      ))}
    </FieldControl>
  );
}

function UnitSelect({ value, onChange, ...props }) {
  return (
    <FieldControl as="select" value={value} onChange={onChange} compact {...props}>
      <option value=""></option>
      {UNIT_OPTIONS.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </FieldControl>
  );
}

function OverMinimumSlider({ value, onChange }) {
  const numericValue = Number(value || 0);
  return (
    <div style={{ minWidth: 56, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={Number.isFinite(numericValue) ? numericValue : 0}
        onChange={onChange}
        style={{ width: 108, height: 24, writingMode: "vertical-lr", direction: "rtl", accentColor: WICE_COLORS.primary }}
      />
      <div style={{ fontSize: 12, fontWeight: 700, color: WICE_COLORS.primaryDark }}>
        {formatNumber(Number.isFinite(numericValue) ? numericValue : 0)}
      </div>
    </div>
  );
}

function ReadonlyTotalCell({ value }) {
  return (
    <FieldControl value={value === "" ? "" : formatNumber(value)} readOnly compact style={{ textAlign: "right", minWidth: 90 }} />
  );
}

export default function AirExportQuotationPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [header, setHeader] = useState(createEmptyHeader);
  const [cargoInformation, setCargoInformation] = useState(createEmptyCargoInformation);
  const [originLocalRows, setOriginLocalRows] = useState([createEmptyLocalChargeRow()]);
  const [originLocalRemark, setOriginLocalRemark] = useState(DEFAULT_LOCAL_REMARK);
  const [originCustomsRows, setOriginCustomsRows] = useState([createEmptyCustomsRow()]);
  const [originTransportRows, setOriginTransportRows] = useState([createEmptyTransportRow()]);
  const [originTransportNotes, setOriginTransportNotes] = useState(DEFAULT_ORIGIN_TRANSPORT_NOTE);
  const [originFhlFwbAmount, setOriginFhlFwbAmount] = useState("400");
  const [airFreightRows, setAirFreightRows] = useState([createEmptyAirFreightRow()]);
  const [airFreightSurchargeRows, setAirFreightSurchargeRows] = useState([createEmptySurchargeRow()]);
  const [destinationLocalRows, setDestinationLocalRows] = useState([createEmptyLocalChargeRow()]);
  const [destinationLocalRemark, setDestinationLocalRemark] = useState(DEFAULT_LOCAL_REMARK);
  const [destinationCustomsRows, setDestinationCustomsRows] = useState([createEmptyCustomsRow()]);
  const [destinationTransportRows, setDestinationTransportRows] = useState([createEmptyTransportRow()]);
  const [destinationTransportNotes, setDestinationTransportNotes] = useState("");
  const [destinationFhlFwbAmount, setDestinationFhlFwbAmount] = useState("400");
  const [creditTermDays, setCreditTermDays] = useState(30);
  const [footerRemark, setFooterRemark] = useState(DEFAULT_FOOTER_REMARK);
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
  const [isSales, setIsSales] = useState(false);
  const [airportOptions, setAirportOptions] = useState([]);
  const [airlineOptions, setAirlineOptions] = useState([]);
  const [chargeCodeOptions, setChargeCodeOptions] = useState([]);
  const [locationOptions, setLocationOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  const formRef = useRef(null);
  const airportCacheRef = useRef(new Map());
  const airportInflightRef = useRef(new Map());
  const airportQueryRef = useRef("");
  const airportOptionsCacheRef = useRef(new Map());
  const airportOptionsInflightRef = useRef(new Map());
  const chargeCodeQueryRef = useRef("");
  const chargeCodeCacheRef = useRef(new Map());
  const chargeCodeInflightRef = useRef(new Map());
  const locationQueryRef = useRef("");
  const locationCacheRef = useRef(new Map());
  const locationInflightRef = useRef(new Map());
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

  const updateHeader = (field, value) => setHeader((prev) => ({ ...prev, [field]: value }));
  const updateCargo = (field, value) => setCargoInformation((prev) => ({ ...prev, [field]: value }));
  const updateDimensionRow = (index, field, value) =>
    setCargoInformation((prev) => ({
      ...prev,
      dimensions: prev.dimensions.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row,
      ),
    }));
  const addDimensionRow = () =>
    setCargoInformation((prev) => ({
      ...prev,
      dimensions: [...prev.dimensions, createEmptyDimensionRow()],
    }));
  const removeDimensionRow = (index) =>
    setCargoInformation((prev) => ({
      ...prev,
      dimensions:
        prev.dimensions.length === 1
          ? prev.dimensions
          : prev.dimensions.filter((_, rowIndex) => rowIndex !== index),
    }));
  const addRow = (setter, createRow) => setter((prev) => [...prev, createRow()]);
  const removeRow = (setter, index) =>
    setter((prev) => (prev.length === 1 ? prev : prev.filter((_, rowIndex) => rowIndex !== index)));
  const updateRowField = (setter, rowIndex, field, value) =>
    setter((prev) => prev.map((row, index) => (index === rowIndex ? { ...row, [field]: value } : row)));

  function getRowFieldErrorKey(sectionKey, index, field) {
    return `${sectionKey}-${index}-${field}`;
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

  function validateHeaderFields(nextHeader) {
    const nextErrors = {};
    [
      "quotationStatus",
      "quotationEffective",
      "quotationValid",
      "incoterm",
      "shipmentType",
      "consignedShipmentBy",
      "actualCustomer",
      "attentionTitle",
      "attentionName",
    ].forEach((field) => {
      if (!hasText(nextHeader[field])) {
        nextErrors[field] = "Required";
      }
    });
    return nextErrors;
  }

  function validateCargoFields(nextCargoInformation) {
    const nextErrors = {};
    const hasQuantity =
      hasText(nextCargoInformation.quantityPallet) ||
      hasText(nextCargoInformation.quantityCarton);
    if (!hasQuantity) {
      nextErrors.cargoQuantity = "At least one quantity is required";
    }
    return nextErrors;
  }

  function validateRows(sectionKey, rows, requiredFields) {
    const nextErrors = {};
    rows.forEach((row, index) => {
      if (!hasAnyRowValue(row)) return;
      requiredFields.forEach((field) => {
        if (!hasText(row[field])) {
          nextErrors[getRowFieldErrorKey(sectionKey, index, field)] = "Required";
        }
      });
    });
    return nextErrors;
  }

  useEffect(() => {
    let cancelled = false;
    const bootstrap = async () => {
      try {
        const token = getToken();
        let profile = null;
        if (token) {
          try {
            profile = await getProfile(token);
          } catch {
            profile = null;
          }
        }
        if (cancelled) return;
        setIsSales(["Sales", "Marketing"].includes(profile?.userRole));
        if (!isEdit) {
          let quotationNo = "";
          if (token) {
            try {
              const result = await getNextQuotationNumber(token, "AirExport");
              quotationNo = result?.quotationNo || "";
            } catch {
              quotationNo = "";
            }
          }
          if (cancelled) return;
          setHeader((prev) => ({
            ...prev,
            dateOfIssue: prev.dateOfIssue || getCurrentDateString(),
            timeOfIssue: prev.timeOfIssue || getCurrentTimeString(),
            quotationNo: prev.quotationNo || quotationNo,
            subQuotationNo: prev.subQuotationNo || quotationNo,
            quotationStatus: prev.quotationStatus || "Pending",
          }));
        }
      } catch {
        // ignore bootstrap failures
      }
    };
    bootstrap();
    return () => {
      cancelled = true;
    };
  }, [isEdit]);

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    const fetchExisting = async () => {
      setLoading(true);
      setError("");
      try {
        const token = getToken();
        const response = await fetch(
          `${API_URL}/api/quotations/air-export/${id}/preview`,
          { headers: token ? { Authorization: `Bearer ${token}` } : {} },
        );
        if (!response.ok) throw new Error("Failed to load quotation");
        const data = await response.json();
        if (cancelled) return;

        const nextHeader = data.airHeader || {};
        setHeader((prev) => ({
          ...prev,
          ...nextHeader,
          dateOfIssue: normalizeDateInput(nextHeader.dateOfIssue || prev.dateOfIssue),
          quotationEffective: normalizeDateInput(nextHeader.quotationEffective || prev.quotationEffective),
          quotationValid: normalizeDateInput(nextHeader.quotationValid || prev.quotationValid),
          quotationNo: nextHeader.quotationNo || prev.quotationNo,
          subQuotationNo: nextHeader.subQuotationNo || prev.subQuotationNo,
          quotationStatus: nextHeader.quotationStatus || prev.quotationStatus,
          rejectionReason: nextHeader.rejectionReason || "",
          inquiryType: nextHeader.inquiryType || "",
        }));

        const cargo = data.cargoInformation || {};
        setCargoInformation({
          ...createEmptyCargoInformation(),
          ...cargo,
          dimensions:
            cargo.dimensions?.length > 0
              ? cargo.dimensions.map(normalizeDimensionRow)
              : [createEmptyDimensionRow()],
        });

        const originCharge = data.originCharge || {};
        setOriginLocalRows(
          originCharge.localChargeAtOrigin?.rows?.length
            ? originCharge.localChargeAtOrigin.rows.map(normalizeLocalChargeRow)
            : data.localCharge?.rows?.length
              ? data.localCharge.rows.map(normalizeLocalChargeRow)
              : [createEmptyLocalChargeRow()],
        );
        setOriginLocalRemark(
          originCharge.localChargeAtOrigin?.remarksText ||
            data.localCharge?.remarksText ||
            DEFAULT_LOCAL_REMARK,
        );
        setOriginCustomsRows(
          originCharge.customsClearanceChargeAtOrigin?.rows?.length
            ? originCharge.customsClearanceChargeAtOrigin.rows.map(normalizeCustomsRow)
            : data.customsClearance?.rows?.length
              ? data.customsClearance.rows.map(normalizeCustomsRow)
              : [createEmptyCustomsRow()],
        );
        setOriginTransportRows(
          originCharge.domesticTransportChargeAtOrigin?.rows?.length
            ? originCharge.domesticTransportChargeAtOrigin.rows.map(normalizeTransportRow)
            : data.transportCharge?.rows?.length
              ? data.transportCharge.rows.map(normalizeTransportRow)
              : [createEmptyTransportRow()],
        );
        setOriginTransportNotes(
          originCharge.domesticTransportChargeAtOrigin?.notesText ||
            data.transportCharge?.notesText ||
            data.transportCharge?.notes ||
            DEFAULT_ORIGIN_TRANSPORT_NOTE,
        );
        setOriginFhlFwbAmount(
          String(
            originCharge.domesticTransportChargeAtOrigin?.rateSubjectToFhlFwb?.amount ??
              data.airFreightRemarks?.fhlFwbAmount ??
              400,
          ),
        );

        const freightCharge = data.freightCharge || {};
        setAirFreightRows(
          freightCharge.airFreightCharge?.rows?.length
            ? freightCharge.airFreightCharge.rows.map(normalizeAirFreightRow)
            : data.airFreight?.rows?.length
              ? data.airFreight.rows.map(normalizeAirFreightRow)
              : [createEmptyAirFreightRow()],
        );
        setAirFreightSurchargeRows(
          freightCharge.airFreightSurcharge?.rows?.length
            ? freightCharge.airFreightSurcharge.rows.map(normalizeSurchargeRow)
            : data.othersCharge?.rows?.length
              ? data.othersCharge.rows.map(normalizeSurchargeRow)
              : [createEmptySurchargeRow()],
        );

        const destinationCharge = data.destinationCharge || {};
        setDestinationLocalRows(
          destinationCharge.localChargeAtDestination?.rows?.length
            ? destinationCharge.localChargeAtDestination.rows.map(normalizeLocalChargeRow)
            : [createEmptyLocalChargeRow()],
        );
        setDestinationLocalRemark(
          destinationCharge.localChargeAtDestination?.remarksText || DEFAULT_LOCAL_REMARK,
        );
        setDestinationCustomsRows(
          destinationCharge.customsClearanceChargeAtDestination?.rows?.length
            ? destinationCharge.customsClearanceChargeAtDestination.rows.map(normalizeCustomsRow)
            : [createEmptyCustomsRow()],
        );
        setDestinationTransportRows(
          destinationCharge.domesticTransportChargeAtDestination?.rows?.length
            ? destinationCharge.domesticTransportChargeAtDestination.rows.map(normalizeTransportRow)
            : [createEmptyTransportRow()],
        );
        setDestinationTransportNotes(
          destinationCharge.domesticTransportChargeAtDestination?.notesText || "",
        );
        setDestinationFhlFwbAmount(
          String(
            destinationCharge.domesticTransportChargeAtDestination?.rateSubjectToFhlFwb?.amount ?? 400,
          ),
        );

        setCreditTermDays(data.creditTermDays ?? 30);
        setFooterRemark(data.footerRemark || data.footerRemarksText || DEFAULT_FOOTER_REMARK);
        setSignatureProposed(
          data.signatureProposed || { name: "", company: "", phoneNo: "", officeNo: "", ext: "" },
        );
        setSignatureApproved(
          data.signatureApproved || { name: "", company: "", phoneNo: "", officeNo: "", ext: "" },
        );
      } catch (err) {
        setError(err.message || "Failed to load quotation");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchExisting();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  useEffect(() => {
    let cancelled = false;
    const fillProposedBy = async () => {
      try {
        const touched = proposedTouchedRef.current;
        const needsCompany = !touched.company && !signatureProposed.company?.trim();
        const needsName = !touched.name && !signatureProposed.name?.trim();
        const needsPhone = !touched.phoneNo && !signatureProposed.phoneNo?.trim();
        const needsOffice = !touched.officeNo && !signatureProposed.officeNo?.trim();
        const needsExt = !touched.ext && !signatureProposed.ext?.trim();
        if (!needsCompany && !needsName && !needsPhone && !needsOffice && !needsExt) return;
        let profile = null;
        if (needsName || needsPhone || needsOffice || needsExt) {
          const token = getToken();
          if (token) profile = await getProfile(token);
        }
        if (cancelled) return;
        setSignatureProposed((prev) => {
          const next = { ...prev };
          let changed = false;
          if (needsCompany && !next.company?.trim()) {
            next.company = PROPOSED_COMPANY;
            changed = true;
          }
          const proposedName = profile?.name || profile?.username || profile?.email;
          if (needsName && !next.name?.trim() && proposedName) {
            next.name = proposedName;
            changed = true;
          }
          if (needsPhone && !next.phoneNo?.trim() && profile?.phoneNo) {
            next.phoneNo = profile.phoneNo;
            changed = true;
          }
          if (needsOffice && !next.officeNo?.trim() && profile?.officeNo) {
            next.officeNo = profile.officeNo;
            changed = true;
          }
          if (needsExt && !next.ext?.trim() && profile?.ext) {
            next.ext = profile.ext;
            changed = true;
          }
          return changed ? next : prev;
        });
      } catch {
        // ignore
      }
    };
    fillProposedBy();
    return () => {
      cancelled = true;
    };
  }, [
    signatureProposed.name,
    signatureProposed.company,
    signatureProposed.phoneNo,
    signatureProposed.officeNo,
    signatureProposed.ext,
  ]);

  useEffect(() => {
    if (approvedTouchedRef.current.name) return;
    const nextName = buildAttentionDisplayName(header);
    if (!nextName) return;
    setSignatureApproved((prev) => (prev.name === nextName ? prev : { ...prev, name: nextName }));
  }, [
    header.attentionTitle,
    header.attentionName,
    header.attentionSurname,
    header.attentionNickname,
  ]);

  useEffect(() => {
    const nextPhone = header.phoneNumber || "";
    const nextOffice = header.officeNumber || "";
    const nextExt = header.ext || "";
    const nextCompany = header.consignedShipmentBy || "";
    setSignatureApproved((prev) => {
      const next = { ...prev };
      let changed = false;
      if (!approvedTouchedRef.current.company && nextCompany && prev.company !== nextCompany) {
        next.company = nextCompany;
        changed = true;
      }
      if (!approvedTouchedRef.current.phoneNo && nextPhone && prev.phoneNo !== nextPhone) {
        next.phoneNo = nextPhone;
        changed = true;
      }
      if (!approvedTouchedRef.current.officeNo && nextOffice && prev.officeNo !== nextOffice) {
        next.officeNo = nextOffice;
        changed = true;
      }
      if (!approvedTouchedRef.current.ext && nextExt && prev.ext !== nextExt) {
        next.ext = nextExt;
        changed = true;
      }
      return changed ? next : prev;
    });
  }, [header.phoneNumber, header.officeNumber, header.ext, header.consignedShipmentBy]);

  async function loadAirportOptions(value) {
    const query = extractAirportCode(value);
    airportQueryRef.current = query;
    if (!query || query.length < 2) {
      setAirportOptions([]);
      return [];
    }
    if (airportOptionsCacheRef.current.has(query)) {
      const cached = airportOptionsCacheRef.current.get(query);
      setAirportOptions(cached);
      return cached;
    }
    if (airportOptionsInflightRef.current.has(query)) {
      const inflight = airportOptionsInflightRef.current.get(query);
      const list = await inflight;
      if (airportQueryRef.current === query) setAirportOptions(list);
      return list;
    }
    const request = (async () => {
      try {
        const data = await getAirportByCode(query);
        const list = Array.isArray(data) ? data : [];
        return list.filter((item) => normalizeAirportCode(item?.iatacode).startsWith(query));
      } catch {
        return [];
      } finally {
        airportOptionsInflightRef.current.delete(query);
      }
    })();
    airportOptionsInflightRef.current.set(query, request);
    const list = await request;
    airportOptionsCacheRef.current.set(query, list);
    if (airportQueryRef.current === query) setAirportOptions(list);
    return list;
  }

  function findAirportByCode(code, options = airportOptions) {
    const normalized = normalizeAirportCode(code);
    if (!normalized) return null;
    return options.find((item) => normalizeAirportCode(item?.iatacode) === normalized) || null;
  }

  async function resolveAirport(code) {
    const normalized = normalizeAirportCode(code);
    if (!normalized) return null;
    if (airportCacheRef.current.has(normalized)) return airportCacheRef.current.get(normalized);
    if (airportInflightRef.current.has(normalized)) return airportInflightRef.current.get(normalized);
    const request = (async () => {
      try {
        const data = await getAirportByCode(normalized);
        const list = Array.isArray(data) ? data : [];
        const match =
          list.find((item) => normalizeAirportCode(item?.iatacode) === normalized) || list[0];
        if (!match) return null;
        const resolved = {
          code: normalizeAirportCode(match?.iatacode || normalized),
          name: String(match?.name || "").trim(),
        };
        airportCacheRef.current.set(normalized, resolved);
        return resolved;
      } catch {
        return null;
      } finally {
        airportInflightRef.current.delete(normalized);
      }
    })();
    airportInflightRef.current.set(normalized, request);
    return request;
  }

  async function handleAirportCodeInput(rowIndex, field, rawValue) {
    const code = extractAirportCode(rawValue);
    const nameField = field === "originAirportCode" ? "originAirportName" : "destinationAirportName";
    if (!code) {
      updateRowField(setAirFreightRows, rowIndex, nameField, "");
      return;
    }
    void loadAirportOptions(code);
    if (code.length < 3) {
      updateRowField(setAirFreightRows, rowIndex, nameField, "");
      return;
    }
    let match = findAirportByCode(code);
    if (!match) {
      const list = await loadAirportOptions(code);
      match = findAirportByCode(code, list);
    }
    const airport = match
      ? { code: normalizeAirportCode(match?.iatacode || code), name: String(match?.name || "").trim() }
      : await resolveAirport(code);
    if (!airport) return;
    setAirFreightRows((prev) =>
      prev.map((row, index) =>
        index === rowIndex ? { ...row, [field]: airport.code || code, [nameField]: airport.name || "" } : row,
      ),
    );
  }

  async function handleFinalDestinationInput(rowIndex, value) {
    const code = extractAirportCode(value);
    if (!code || code.length < 3) return;
    let match = findAirportByCode(code);
    if (!match) {
      const list = await loadAirportOptions(code);
      match = findAirportByCode(code, list);
    }
    const airport = match
      ? { code: normalizeAirportCode(match?.iatacode || code), name: String(match?.name || "").trim() }
      : await resolveAirport(code);
    if (!airport) return;
    updateRowField(setAirFreightRows, rowIndex, "finalDestination", formatAirportLabel(airport.code || code, airport.name));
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

  async function loadLocationOptions(value) {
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
      const inflight = locationInflightRef.current.get(query);
      const list = await inflight;
      if (locationQueryRef.current === query) setLocationOptions(list);
      return list;
    }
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
    const list = await request;
    locationCacheRef.current.set(query, list);
    if (locationQueryRef.current === query) setLocationOptions(list);
    return list;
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

  function handleLocationInputChange(setter, rowIndex, field, value) {
    updateRowField(setter, rowIndex, field, value);
    void loadLocationOptions(value);
  }

  function handleLocationBlur(setter, rowIndex, field, value) {
    const match = findLocationByName(value);
    if (!match) return;
    updateRowField(setter, rowIndex, field, formatLocationLabel(match));
  }

  async function loadChargeCodeOptions(value) {
    const query = normalizeChargeCodeQuery(value);
    chargeCodeQueryRef.current = query;
    if (!query || query.length < 2) {
      setChargeCodeOptions([]);
      return [];
    }
    if (chargeCodeCacheRef.current.has(query)) {
      const cached = chargeCodeCacheRef.current.get(query);
      setChargeCodeOptions(cached);
      return cached;
    }
    if (chargeCodeInflightRef.current.has(query)) {
      const inflight = chargeCodeInflightRef.current.get(query);
      const list = await inflight;
      if (chargeCodeQueryRef.current === query) setChargeCodeOptions(list);
      return list;
    }
    const request = (async () => {
      try {
        const data = await getChargeCodes(query);
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      } finally {
        chargeCodeInflightRef.current.delete(query);
      }
    })();
    chargeCodeInflightRef.current.set(query, request);
    const list = await request;
    chargeCodeCacheRef.current.set(query, list);
    if (chargeCodeQueryRef.current === query) setChargeCodeOptions(list);
    return list;
  }

  function findChargeCodeByCode(code, options = chargeCodeOptions) {
    const normalized = normalizeChargeCodeQuery(code);
    if (!normalized) return null;
    return options.find((item) => String(item?.itemCode || "").toUpperCase() === normalized) || null;
  }

  function handleChargeCodeInputChange(setter, rowIndex, codeField, nameField, value) {
    const normalized = normalizeChargeCodeQuery(value);
    updateRowField(setter, rowIndex, codeField, normalized);
    void loadChargeCodeOptions(normalized);
    const match = findChargeCodeByCode(normalized);
    if (match?.itemDescription) updateRowField(setter, rowIndex, nameField, match.itemDescription);
  }

  async function handleChargeCodeBlur(setter, rowIndex, codeField, nameField, value) {
    const normalized = normalizeChargeCodeQuery(value);
    if (!normalized) return;
    let match = findChargeCodeByCode(normalized);
    if (!match) {
      const list = await loadChargeCodeOptions(normalized);
      match = findChargeCodeByCode(normalized, list);
    }
    if (!match) return;
    updateRowField(setter, rowIndex, codeField, match.itemCode || normalized);
    if (match.itemDescription) updateRowField(setter, rowIndex, nameField, match.itemDescription);
  }

  function handleAirlineInput(value) {
    const codePart = extractAirlineCode(value);
    if (codePart.length < 1) {
      setAirlineOptions([]);
      return;
    }
    const lower = codePart.toLowerCase();
    const matches = (airlinesData || [])
      .filter((item) => String(item?.id || "").toLowerCase().startsWith(lower))
      .slice(0, 50)
      .map((item) => {
        const code = String(item?.id || "").trim();
        const name = String(item?.name || "").trim();
        const label = name ? `${code} - ${name}` : code;
        return { value: label, label };
      })
      .filter((item) => item.value);
    setAirlineOptions(matches);
  }

  function applyAirlineSelection(value) {
    const normalized = extractAirlineCode(value).toLowerCase();
    const match = (airlinesData || []).find((item) => String(item?.id || "").toLowerCase() === normalized) || null;
    if (!match) return value;
    const code = String(match.id || "").trim();
    const name = String(match.name || "").trim();
    return name ? `${code} - (${name})` : code;
  }

  function buildLegacyLocalRows(rows) {
    return filterFilledRows(rows).map((row) => ({
      code: row.itemChargeCode,
      name: row.itemChargeName,
      currency: row.currency,
      minimum: toOptionalNumber(row.minimum),
      overMinimum: toOptionalNumber(row.overMinimum),
      unit: row.unit,
      remarks: row.remark,
    }));
  }

  function buildLegacyCustomsRows(rows) {
    return filterFilledRows(rows).map((row) => ({
      code: row.itemChargeCode,
      name: row.itemChargeName,
      currency: row.currency,
      chargeRate: toOptionalNumber(row.chargeRate),
      unit: row.unit,
      remarks: row.remark,
    }));
  }

  function buildLegacyTransportRows(rows) {
    return filterFilledRows(rows).map((row) => ({
      code: row.itemChargeCode,
      name: row.itemChargeName,
      currency: row.currency,
      wheels4: toOptionalNumber(row.wheels4),
      wheels4Quantity: toOptionalNumber(row.wheels4Quantity),
      wheels6: toOptionalNumber(row.wheels6),
      wheels6Quantity: toOptionalNumber(row.wheels6Quantity),
      wheels10: toOptionalNumber(row.wheels10),
      wheels10Quantity: toOptionalNumber(row.wheels10Quantity),
      unit: row.unit,
      remarks: row.remark,
      fromCity: row.fromCity,
      fromAddress: row.fromAddress,
      toCity: row.toCity,
      toAddress: row.toAddress,
      quantities: {
        wheels4: toOptionalNumber(row.wheels4Quantity),
        wheels6: toOptionalNumber(row.wheels6Quantity),
        wheels10: toOptionalNumber(row.wheels10Quantity),
      },
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    const token = getToken();

    const headerForSubmit = isEdit
      ? { ...header, quotationStatus: "Pending", rejectionReason: "" }
      : header;

    const nextErrors = {
      ...validateHeaderFields(headerForSubmit),
      ...validateCargoFields(cargoInformation),
      ...(!hasText(creditTermDays) && creditTermDays !== 0
        ? { creditTermDays: "Required" }
        : {}),
      ...validateRows("origin-local", originLocalRows, [
        "itemChargeCode",
        "currency",
        "unit",
      ]),
      ...validateRows("origin-customs", originCustomsRows, [
        "itemChargeCode",
        "currency",
        "unit",
      ]),
      ...validateRows("origin-transport", originTransportRows, [
        "itemChargeCode",
        "currency",
        "unit",
      ]),
      ...validateRows("air-freight", airFreightRows, [
        "originAirportName",
        "destinationAirportName",
        "currency",
        "inquiryNo",
      ]),
      ...validateRows("air-surcharge", airFreightSurchargeRows, [
        "itemChargeCode",
        "currency",
        "unit",
        "inquiryNo",
      ]),
      ...validateRows("destination-local", destinationLocalRows, [
        "itemChargeCode",
        "currency",
        "unit",
      ]),
      ...validateRows("destination-customs", destinationCustomsRows, [
        "itemChargeCode",
        "currency",
        "unit",
      ]),
      ...validateRows("destination-transport", destinationTransportRows, [
        "itemChargeCode",
        "currency",
        "unit",
      ]),
    };
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setError("Please complete the required fields highlighted in red.");
      requestAnimationFrame(() => scrollToFirstError(nextErrors));
      return;
    }
    setErrors({});
    setLoading(true);

    const normalizedCargoInformation = {
      goodsDescription: cargoInformation.goodsDescription,
      quantityPallet: toOptionalNumber(cargoInformation.quantityPallet),
      quantityCarton: toOptionalNumber(cargoInformation.quantityCarton),
      weightKg: toOptionalNumber(cargoInformation.weightKg),
      temperatureRange: cargoInformation.temperatureRange,
      hazmatClass: cargoInformation.hazmatClass,
      unNumber: cargoInformation.unNumber,
      stackable: cargoInformation.stackable,
      dimensions: filterFilledRows(cargoInformation.dimensions, []).map((row) => ({
        width: toOptionalNumber(row.width),
        length: toOptionalNumber(row.length),
        height: toOptionalNumber(row.height),
      })),
    };

    const mapLocalRows = (rows) =>
      filterFilledRows(rows).map((row) => ({
        itemChargeCode: row.itemChargeCode,
        itemChargeName: row.itemChargeName,
        code: row.itemChargeCode,
        name: row.itemChargeName,
        currency: row.currency,
        minimum: toOptionalNumber(row.minimum),
        overMinimum: toOptionalNumber(row.overMinimum),
        unit: row.unit,
        quantity: toOptionalNumber(row.quantity),
        total: calculateLocalChargeTotal(row),
        remark: row.remark,
        remarks: row.remark,
      }));

    const mapCustomsRows = (rows) =>
      filterFilledRows(rows).map((row) => ({
        itemChargeCode: row.itemChargeCode,
        itemChargeName: row.itemChargeName,
        code: row.itemChargeCode,
        name: row.itemChargeName,
        currency: row.currency,
        chargeRate: toOptionalNumber(row.chargeRate),
        unit: row.unit,
        quantity: toOptionalNumber(row.quantity),
        total: calculateCustomsTotal(row),
        remark: row.remark,
        remarks: row.remark,
      }));

    const mapTransportRows = (rows) =>
      filterFilledRows(rows).map((row) => ({
        itemChargeCode: row.itemChargeCode,
        itemChargeName: row.itemChargeName,
        code: row.itemChargeCode,
        name: row.itemChargeName,
        fromCity: row.fromCity,
        fromAddress: row.fromAddress,
        toCity: row.toCity,
        toAddress: row.toAddress,
        currency: row.currency,
        wheels4: toOptionalNumber(row.wheels4),
        wheels4Quantity: toOptionalNumber(row.wheels4Quantity),
        wheels6: toOptionalNumber(row.wheels6),
        wheels6Quantity: toOptionalNumber(row.wheels6Quantity),
        wheels10: toOptionalNumber(row.wheels10),
        wheels10Quantity: toOptionalNumber(row.wheels10Quantity),
        unit: row.unit,
        total: calculateTransportTotal(row),
        remark: row.remark,
        remarks: row.remark,
        quantities: {
          wheels4: toOptionalNumber(row.wheels4Quantity),
          wheels6: toOptionalNumber(row.wheels6Quantity),
          wheels10: toOptionalNumber(row.wheels10Quantity),
        },
      }));

    const normalizedAirFreightRows = filterFilledRows(airFreightRows).map((row) => ({
      originAirportCode: row.originAirportCode,
      originAirportName: row.originAirportName,
      destinationAirportCode: row.destinationAirportCode,
      destinationAirportName: row.destinationAirportName,
      transit: row.transit,
      transfer: row.transit,
      finalDestination: row.finalDestination,
      currency: row.currency,
      min: toOptionalNumber(row.min),
      rateMinus45Kg: toOptionalNumber(row.rateMinus45Kg),
      ratePlus45Kg: toOptionalNumber(row.ratePlus45Kg),
      ratePlus100Kg: toOptionalNumber(row.ratePlus100Kg),
      ratePlus500Kg: toOptionalNumber(row.ratePlus500Kg),
      ratePlus1000Kg: toOptionalNumber(row.ratePlus1000Kg),
      airline: row.airline,
      quantity: toOptionalNumber(row.quantity),
      total: calculateAirFreightTotal(row),
      inquiryNo: row.inquiryNo,
      remark: row.remark,
      remarks: row.remark,
    }));

    const normalizedSurchargeRows = filterFilledRows(airFreightSurchargeRows).map((row) => ({
      itemChargeCode: row.itemChargeCode,
      itemChargeName: row.itemChargeName,
      code: row.itemChargeCode,
      name: row.itemChargeName,
      currency: row.currency,
      chargeRate: toOptionalNumber(row.chargeRate),
      unit: row.unit,
      quantity: toOptionalNumber(row.quantity),
      total: calculateSurchargeTotal(row),
      remark: row.remark,
      remarks: row.remark,
      inquiryNo: row.inquiryNo,
    }));

    const originLocalPayload = mapLocalRows(originLocalRows);
    const originCustomsPayload = mapCustomsRows(originCustomsRows);
    const originTransportPayload = mapTransportRows(originTransportRows);
    const destinationLocalPayload = mapLocalRows(destinationLocalRows);
    const destinationCustomsPayload = mapCustomsRows(destinationCustomsRows);
    const destinationTransportPayload = mapTransportRows(destinationTransportRows);

    const payload = {
      type: "AirExport",
      airHeader: headerForSubmit,
      cargoInformation: normalizedCargoInformation,
      originCharge: {
        localChargeAtOrigin: { rows: originLocalPayload, remarksText: originLocalRemark },
        customsClearanceChargeAtOrigin: { rows: originCustomsPayload },
        domesticTransportChargeAtOrigin: {
          rows: originTransportPayload,
          notesText: originTransportNotes,
          rateSubjectToFhlFwb: { currency: "THB", amount: toOptionalNumber(originFhlFwbAmount) ?? 400, perText: "per HAWB." },
        },
      },
      freightCharge: {
        airFreightCharge: {
          rows: normalizedAirFreightRows,
          remarks: {
            cancellationRemarkText: DEFAULT_AIR_FREIGHT_REMARK,
            sscFscRemarkText: DEFAULT_AIR_FREIGHT_SECOND_REMARK,
          },
        },
        airFreightSurcharge: {
          rows: normalizedSurchargeRows,
          remarksText: DEFAULT_SURCHARGE_REMARK,
        },
      },
      destinationCharge: {
        localChargeAtDestination: { rows: destinationLocalPayload, remarksText: destinationLocalRemark },
        customsClearanceChargeAtDestination: { rows: destinationCustomsPayload },
        domesticTransportChargeAtDestination: {
          rows: destinationTransportPayload,
          notesText: destinationTransportNotes,
          rateSubjectToFhlFwb: { currency: "THB", amount: toOptionalNumber(destinationFhlFwbAmount) ?? 400, perText: "per HAWB." },
        },
      },
      airFreight: { rows: normalizedAirFreightRows },
      airFreightRemarks: {
        cancellationRemarkText: DEFAULT_AIR_FREIGHT_REMARK,
        sscFscRemarkText: DEFAULT_AIR_FREIGHT_SECOND_REMARK,
        fhlFwbCurrency: "THB",
        fhlFwbAmount: toOptionalNumber(originFhlFwbAmount) ?? 400,
        fhlFwbPerText: "per HAWB.",
      },
      localCharge: { rows: buildLegacyLocalRows(originLocalRows), remarksText: originLocalRemark },
      customsClearance: { rows: buildLegacyCustomsRows(originCustomsRows) },
      transportCharge: { rows: buildLegacyTransportRows(originTransportRows), notesText: originTransportNotes },
      othersCharge: {
        rows: normalizedSurchargeRows.map((row) => ({
          code: row.itemChargeCode,
          name: row.itemChargeName,
          currency: row.currency,
          chargeRate: row.chargeRate,
          unit: row.unit,
          remarks: row.remark,
          inquiryNo: row.inquiryNo,
        })),
      },
      creditTermDays: toOptionalNumber(creditTermDays) ?? 30,
      footerRemark,
      footerRemarksText: footerRemark,
      signatureProposed,
      signatureApproved,
    };

    try {
      let owner;
      let userTeam;
      if (token) {
        try {
          const base64Url = token.split(".")[1];
          const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
          const jsonPayload = decodeURIComponent(
            atob(base64).split("").map((char) => `%${(`00${char.charCodeAt(0).toString(16)}`).slice(-2)}`).join(""),
          );
          const parsed = JSON.parse(jsonPayload);
          owner = parsed.id || parsed._id || parsed.userId || parsed.sub;
        } catch {
          owner = undefined;
        }
        try {
          const profile = await getProfile(token);
          userTeam = profile?.userTeam;
        } catch {
          userTeam = undefined;
        }
      }

      const response = await fetch(
        isEdit ? `${API_URL}/api/quotations/air-export/${id}` : `${API_URL}/api/air-export-quotations`,
        {
          method: isEdit ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            ...payload,
            ...(owner ? { owner } : {}),
            ...(userTeam ? { userTeam } : {}),
          }),
        },
      );
      if (!response.ok) throw new Error("Failed to save quotation");
      setSuccess(isEdit ? "Air Export Quotation updated successfully!" : "Air Export Quotation saved successfully!");
      Modal.success({
        title: isEdit ? "Quotation Updated" : "Quotation Created",
        content: isEdit
          ? "Air Export Quotation updated and submitted for approval."
          : "Air Export Quotation saved successfully!",
        okText: "Ok",
        className: "custom-success-modal",
        onOk: () => {
          setSuccess("");
          if (isEdit) navigate("/quotations");
          else window.location.reload();
        },
      });
    } catch (err) {
      setError(err.message || "Failed to save quotation");
    } finally {
      setLoading(false);
    }
  }

  function renderLocalChargeTable({ title, sectionKey, rows, setter, remark, setRemark, summaryLabel }) {
    const totals = groupTotalsByCurrency(rows, calculateLocalChargeTotal);
    return (
      <TableCard
        title={title}
        onAddRow={() => addRow(setter, createEmptyLocalChargeRow)}
        footer={
          <>
            <FieldShell label="Bottom Remark">
              <FieldControl as="textarea" rows={2} value={remark} onChange={(event) => setRemark(event.target.value)} />
            </FieldShell>
            <SummaryBox label={summaryLabel} totals={totals} />
          </>
        }
      >
        <TableWrap minWidth={1180}>
          <thead>
            <tr>
              <th style={tableHeaderCellStyle}>Item Charge *</th>
              <th style={tableHeaderCellStyle}>Item Charge Name</th>
              <th style={tableHeaderCellStyle}>Currency *</th>
              <th style={tableHeaderCellStyle}>Minimum</th>
              <th style={tableHeaderCellStyle}>Over Minimum</th>
              <th style={tableHeaderCellStyle}>Unit *</th>
              <th style={tableHeaderCellStyle}>Quantity</th>
              <th style={tableHeaderCellStyle}>Total</th>
              <th style={tableHeaderCellStyle}>Remark</th>
              <th style={tableHeaderCellStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const itemChargeErrorKey = getRowFieldErrorKey(sectionKey, index, "itemChargeCode");
              const currencyErrorKey = getRowFieldErrorKey(sectionKey, index, "currency");
              const unitErrorKey = getRowFieldErrorKey(sectionKey, index, "unit");
              return (
              <tr key={`${title}-${index}`}>
                <td style={tableCellStyle}>
                  <FieldControl
                    compact
                    list={CHARGE_CODE_DATALIST_ID}
                    data-field={itemChargeErrorKey}
                    hasError={Boolean(errors[itemChargeErrorKey])}
                    value={row.itemChargeCode}
                    onChange={(event) =>
                      handleChargeCodeInputChange(setter, index, "itemChargeCode", "itemChargeName", event.target.value)
                    }
                    onBlur={(event) =>
                      handleChargeCodeBlur(setter, index, "itemChargeCode", "itemChargeName", event.target.value)
                    }
                  />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.itemChargeName} onChange={(event) => updateRowField(setter, index, "itemChargeName", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <CurrencySelect
                    value={row.currency}
                    onChange={(event) => updateRowField(setter, index, "currency", event.target.value)}
                    data-field={currencyErrorKey}
                    hasError={Boolean(errors[currencyErrorKey])}
                  />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.minimum} onChange={(event) => updateRowField(setter, index, "minimum", normalizePositiveNumberInput(event.target.value))} style={{ textAlign: "right" }} />
                </td>
                <td style={tableCellStyle}>
                  <OverMinimumSlider value={row.overMinimum} onChange={(event) => updateRowField(setter, index, "overMinimum", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <UnitSelect
                    value={row.unit}
                    onChange={(event) => updateRowField(setter, index, "unit", event.target.value)}
                    data-field={unitErrorKey}
                    hasError={Boolean(errors[unitErrorKey])}
                  />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.quantity} onChange={(event) => updateRowField(setter, index, "quantity", normalizePositiveNumberInput(event.target.value))} style={{ textAlign: "right" }} />
                </td>
                <td style={tableCellStyle}>
                  <ReadonlyTotalCell value={calculateLocalChargeTotal(row)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.remark} onChange={(event) => updateRowField(setter, index, "remark", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <ActionButton variant="danger" disabled={rows.length === 1} onClick={() => removeRow(setter, index)}>
                    Remove
                  </ActionButton>
                </td>
              </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </TableCard>
    );
  }

  function renderCustomsTable({ title, sectionKey, rows, setter, summaryLabel }) {
    const totals = groupTotalsByCurrency(rows, calculateCustomsTotal);
    return (
      <TableCard
        title={title}
        onAddRow={() => addRow(setter, createEmptyCustomsRow)}
        footer={<SummaryBox label={summaryLabel} totals={totals} />}
      >
        <TableWrap minWidth={1060}>
          <thead>
            <tr>
              <th style={tableHeaderCellStyle}>Item Charge *</th>
              <th style={tableHeaderCellStyle}>Item Charge Name</th>
              <th style={tableHeaderCellStyle}>Currency *</th>
              <th style={tableHeaderCellStyle}>Charge Rate</th>
              <th style={tableHeaderCellStyle}>Unit *</th>
              <th style={tableHeaderCellStyle}>Quantity</th>
              <th style={tableHeaderCellStyle}>Total</th>
              <th style={tableHeaderCellStyle}>Remark</th>
              <th style={tableHeaderCellStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const itemChargeErrorKey = getRowFieldErrorKey(sectionKey, index, "itemChargeCode");
              const currencyErrorKey = getRowFieldErrorKey(sectionKey, index, "currency");
              const unitErrorKey = getRowFieldErrorKey(sectionKey, index, "unit");
              return (
              <tr key={`${title}-${index}`}>
                <td style={tableCellStyle}>
                  <FieldControl
                    compact
                    list={CHARGE_CODE_DATALIST_ID}
                    data-field={itemChargeErrorKey}
                    hasError={Boolean(errors[itemChargeErrorKey])}
                    value={row.itemChargeCode}
                    onChange={(event) =>
                      handleChargeCodeInputChange(setter, index, "itemChargeCode", "itemChargeName", event.target.value)
                    }
                    onBlur={(event) =>
                      handleChargeCodeBlur(setter, index, "itemChargeCode", "itemChargeName", event.target.value)
                    }
                  />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.itemChargeName} onChange={(event) => updateRowField(setter, index, "itemChargeName", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <CurrencySelect
                    value={row.currency}
                    onChange={(event) => updateRowField(setter, index, "currency", event.target.value)}
                    data-field={currencyErrorKey}
                    hasError={Boolean(errors[currencyErrorKey])}
                  />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.chargeRate} onChange={(event) => updateRowField(setter, index, "chargeRate", normalizePositiveNumberInput(event.target.value))} style={{ textAlign: "right" }} />
                </td>
                <td style={tableCellStyle}>
                  <UnitSelect
                    value={row.unit}
                    onChange={(event) => updateRowField(setter, index, "unit", event.target.value)}
                    data-field={unitErrorKey}
                    hasError={Boolean(errors[unitErrorKey])}
                  />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.quantity} onChange={(event) => updateRowField(setter, index, "quantity", normalizePositiveNumberInput(event.target.value))} style={{ textAlign: "right" }} />
                </td>
                <td style={tableCellStyle}>
                  <ReadonlyTotalCell value={calculateCustomsTotal(row)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.remark} onChange={(event) => updateRowField(setter, index, "remark", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <ActionButton variant="danger" disabled={rows.length === 1} onClick={() => removeRow(setter, index)}>
                    Remove
                  </ActionButton>
                </td>
              </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </TableCard>
    );
  }

  function renderTransportTable({ title, sectionKey, rows, setter, notes, setNotes, fhlAmount, setFhlAmount, summaryLabel }) {
    const totals = groupTotalsByCurrency(rows, calculateTransportTotal);
    return (
      <TableCard
        title={title}
        onAddRow={() => addRow(setter, createEmptyTransportRow)}
        footer={
          <div style={{ display: "grid", gridTemplateColumns: "minmax(280px, 1.3fr) minmax(240px, 0.7fr)", gap: 16 }}>
            <FieldShell label="If Any / Notes">
              <FieldControl as="textarea" rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} />
            </FieldShell>
            <FieldShell label="Rate subject to FHL / FWB">
              <div style={{ display: "grid", gridTemplateColumns: "72px 1fr 100px", gap: 10, alignItems: "center" }}>
                <FieldControl value="THB" readOnly />
                <FieldControl value={fhlAmount} onChange={(event) => setFhlAmount(normalizePositiveNumberInput(event.target.value))} style={{ textAlign: "right" }} />
                <FieldControl value="per HAWB." readOnly />
              </div>
            </FieldShell>
            <div style={{ gridColumn: "1 / -1" }}>
              <SummaryBox label={summaryLabel} totals={totals} />
            </div>
          </div>
        }
      >
        <TableWrap minWidth={1650}>
          <thead>
            <tr>
              <th style={tableHeaderCellStyle}>Item Charge *</th>
              <th style={tableHeaderCellStyle}>Item Charge Name</th>
              <th style={tableHeaderCellStyle}>From (City)</th>
              <th style={tableHeaderCellStyle}>From (Address)</th>
              <th style={tableHeaderCellStyle}>To (City)</th>
              <th style={tableHeaderCellStyle}>To (Address)</th>
              <th style={tableHeaderCellStyle}>Currency *</th>
              <th style={tableHeaderCellStyle}>4 Wheels Rate</th>
              <th style={tableHeaderCellStyle}>4 Wheels Qty</th>
              <th style={tableHeaderCellStyle}>6 Wheels Rate</th>
              <th style={tableHeaderCellStyle}>6 Wheels Qty</th>
              <th style={tableHeaderCellStyle}>10 Wheels Rate</th>
              <th style={tableHeaderCellStyle}>10 Wheels Qty</th>
              <th style={tableHeaderCellStyle}>Unit *</th>
              <th style={tableHeaderCellStyle}>Total</th>
              <th style={tableHeaderCellStyle}>Remark</th>
              <th style={tableHeaderCellStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const itemChargeErrorKey = getRowFieldErrorKey(sectionKey, index, "itemChargeCode");
              const currencyErrorKey = getRowFieldErrorKey(sectionKey, index, "currency");
              const unitErrorKey = getRowFieldErrorKey(sectionKey, index, "unit");
              return (
              <tr key={`${title}-${index}`}>
                <td style={tableCellStyle}>
                  <FieldControl compact list={CHARGE_CODE_DATALIST_ID} data-field={itemChargeErrorKey} hasError={Boolean(errors[itemChargeErrorKey])} value={row.itemChargeCode} onChange={(event) => handleChargeCodeInputChange(setter, index, "itemChargeCode", "itemChargeName", event.target.value)} onBlur={(event) => handleChargeCodeBlur(setter, index, "itemChargeCode", "itemChargeName", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.itemChargeName} onChange={(event) => updateRowField(setter, index, "itemChargeName", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact list={LOCATION_DATALIST_ID} value={row.fromCity} onChange={(event) => handleLocationInputChange(setter, index, "fromCity", event.target.value)} onBlur={(event) => handleLocationBlur(setter, index, "fromCity", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.fromAddress} onChange={(event) => updateRowField(setter, index, "fromAddress", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact list={LOCATION_DATALIST_ID} value={row.toCity} onChange={(event) => handleLocationInputChange(setter, index, "toCity", event.target.value)} onBlur={(event) => handleLocationBlur(setter, index, "toCity", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.toAddress} onChange={(event) => updateRowField(setter, index, "toAddress", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <CurrencySelect value={row.currency} onChange={(event) => updateRowField(setter, index, "currency", event.target.value)} data-field={currencyErrorKey} hasError={Boolean(errors[currencyErrorKey])} />
                </td>
                {TRANSPORT_RATE_FIELDS.map((field) => (
                  <React.Fragment key={`${field.rateField}-${index}`}>
                    <td style={tableCellStyle}>
                      <FieldControl compact value={row[field.rateField]} onChange={(event) => updateRowField(setter, index, field.rateField, normalizePositiveNumberInput(event.target.value))} style={{ textAlign: "right" }} />
                    </td>
                    <td style={tableCellStyle}>
                      <FieldControl compact value={row[field.quantityField]} onChange={(event) => updateRowField(setter, index, field.quantityField, normalizePositiveNumberInput(event.target.value))} style={{ textAlign: "right" }} />
                    </td>
                  </React.Fragment>
                ))}
                <td style={tableCellStyle}>
                  <UnitSelect value={row.unit} onChange={(event) => updateRowField(setter, index, "unit", event.target.value)} data-field={unitErrorKey} hasError={Boolean(errors[unitErrorKey])} />
                </td>
                <td style={tableCellStyle}>
                  <ReadonlyTotalCell value={calculateTransportTotal(row)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.remark} onChange={(event) => updateRowField(setter, index, "remark", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <ActionButton variant="danger" disabled={rows.length === 1} onClick={() => removeRow(setter, index)}>
                    Remove
                  </ActionButton>
                </td>
              </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </TableCard>
    );
  }

  function renderSurchargeTable() {
    const totals = groupTotalsByCurrency(airFreightSurchargeRows, calculateSurchargeTotal);
    return (
      <TableCard
        title="Air Freight Surcharge"
        onAddRow={() => addRow(setAirFreightSurchargeRows, createEmptySurchargeRow)}
        footer={
          <>
            <div style={{ color: WICE_COLORS.primaryDark, fontSize: 13, fontWeight: 600, lineHeight: 1.6 }}>
              {DEFAULT_SURCHARGE_REMARK}
            </div>
            <SummaryBox label="Total Air Freight Surcharge:" totals={totals} />
          </>
        }
      >
        <TableWrap minWidth={1180}>
          <thead>
            <tr>
              <th style={tableHeaderCellStyle}>Item Charge *</th>
              <th style={tableHeaderCellStyle}>Item Charge Name</th>
              <th style={tableHeaderCellStyle}>Currency *</th>
              <th style={tableHeaderCellStyle}>Charge Rate</th>
              <th style={tableHeaderCellStyle}>Unit *</th>
              <th style={tableHeaderCellStyle}>Quantity</th>
              <th style={tableHeaderCellStyle}>Total</th>
              <th style={tableHeaderCellStyle}>Remark</th>
              <th style={tableHeaderCellStyle}>Inquiry No. *</th>
              <th style={tableHeaderCellStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {airFreightSurchargeRows.map((row, index) => {
              const itemChargeErrorKey = getRowFieldErrorKey("air-surcharge", index, "itemChargeCode");
              const currencyErrorKey = getRowFieldErrorKey("air-surcharge", index, "currency");
              const unitErrorKey = getRowFieldErrorKey("air-surcharge", index, "unit");
              const inquiryErrorKey = getRowFieldErrorKey("air-surcharge", index, "inquiryNo");
              return (
              <tr key={`surcharge-${index}`}>
                <td style={tableCellStyle}>
                  <FieldControl compact list={CHARGE_CODE_DATALIST_ID} data-field={itemChargeErrorKey} hasError={Boolean(errors[itemChargeErrorKey])} value={row.itemChargeCode} onChange={(event) => handleChargeCodeInputChange(setAirFreightSurchargeRows, index, "itemChargeCode", "itemChargeName", event.target.value)} onBlur={(event) => handleChargeCodeBlur(setAirFreightSurchargeRows, index, "itemChargeCode", "itemChargeName", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.itemChargeName} onChange={(event) => updateRowField(setAirFreightSurchargeRows, index, "itemChargeName", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <CurrencySelect value={row.currency} onChange={(event) => updateRowField(setAirFreightSurchargeRows, index, "currency", event.target.value)} data-field={currencyErrorKey} hasError={Boolean(errors[currencyErrorKey])} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.chargeRate} onChange={(event) => updateRowField(setAirFreightSurchargeRows, index, "chargeRate", normalizePositiveNumberInput(event.target.value))} style={{ textAlign: "right" }} />
                </td>
                <td style={tableCellStyle}>
                  <UnitSelect value={row.unit} onChange={(event) => updateRowField(setAirFreightSurchargeRows, index, "unit", event.target.value)} data-field={unitErrorKey} hasError={Boolean(errors[unitErrorKey])} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.quantity} onChange={(event) => updateRowField(setAirFreightSurchargeRows, index, "quantity", normalizePositiveNumberInput(event.target.value))} style={{ textAlign: "right" }} />
                </td>
                <td style={tableCellStyle}>
                  <ReadonlyTotalCell value={calculateSurchargeTotal(row)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.remark} onChange={(event) => updateRowField(setAirFreightSurchargeRows, index, "remark", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact data-field={inquiryErrorKey} hasError={Boolean(errors[inquiryErrorKey])} value={row.inquiryNo} onChange={(event) => updateRowField(setAirFreightSurchargeRows, index, "inquiryNo", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <ActionButton variant="danger" disabled={airFreightSurchargeRows.length === 1} onClick={() => removeRow(setAirFreightSurchargeRows, index)}>
                    Remove
                  </ActionButton>
                </td>
              </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </TableCard>
    );
  }

  function renderAirFreightTable() {
    const totals = groupTotalsByCurrency(airFreightRows, calculateAirFreightTotal);
    return (
      <TableCard
        title="Air Freight Charge"
        onAddRow={() => addRow(setAirFreightRows, createEmptyAirFreightRow)}
        footer={
          <div style={{ display: "grid", gap: 10, color: WICE_COLORS.primaryDark, fontSize: 13, fontWeight: 600, lineHeight: 1.6 }}>
            <div>{DEFAULT_AIR_FREIGHT_REMARK}</div>
            <div>{DEFAULT_AIR_FREIGHT_SECOND_REMARK}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span>- Rate subject to FHL/ FWB:</span>
              <span style={{ fontWeight: 700 }}>THB</span>
              <FieldControl
                compact
                value={originFhlFwbAmount}
                onChange={(event) => setOriginFhlFwbAmount(normalizePositiveNumberInput(event.target.value))}
                style={{ width: 110, textAlign: "right" }}
              />
              <span>per HAWB.</span>
            </div>
            <SummaryBox label="Total Air Freight Charge:" totals={totals} />
          </div>
        }
      >
        <TableWrap minWidth={1760}>
          <thead>
            <tr>
              <th style={tableHeaderCellStyle}>Origin Code</th>
              <th style={tableHeaderCellStyle}>Origin Name *</th>
              <th style={tableHeaderCellStyle}>Destination Code</th>
              <th style={tableHeaderCellStyle}>Destination Name *</th>
              <th style={tableHeaderCellStyle}>Transit</th>
              <th style={tableHeaderCellStyle}>Final Destination</th>
              <th style={tableHeaderCellStyle}>Currency *</th>
              <th style={tableHeaderCellStyle}>Min</th>
              <th style={tableHeaderCellStyle}>-45 Kg</th>
              <th style={tableHeaderCellStyle}>+45 Kg</th>
              <th style={tableHeaderCellStyle}>+100 Kg</th>
              <th style={tableHeaderCellStyle}>+500 Kg</th>
              <th style={tableHeaderCellStyle}>+1,000 Kg</th>
              <th style={tableHeaderCellStyle}>Airline</th>
              <th style={tableHeaderCellStyle}>Quantity</th>
              <th style={tableHeaderCellStyle}>Total</th>
              <th style={tableHeaderCellStyle}>Inquiry No. *</th>
              <th style={tableHeaderCellStyle}>Remarks</th>
              <th style={tableHeaderCellStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {airFreightRows.map((row, index) => {
              const originNameErrorKey = getRowFieldErrorKey("air-freight", index, "originAirportName");
              const destinationNameErrorKey = getRowFieldErrorKey("air-freight", index, "destinationAirportName");
              const currencyErrorKey = getRowFieldErrorKey("air-freight", index, "currency");
              const inquiryErrorKey = getRowFieldErrorKey("air-freight", index, "inquiryNo");
              return (
              <tr key={`air-freight-${index}`}>
                <td style={tableCellStyle}>
                  <FieldControl
                    compact
                    list={AIRPORT_DATALIST_ID}
                    value={row.originAirportCode}
                    onChange={(event) => {
                      const value = extractAirportCode(event.target.value);
                      updateRowField(setAirFreightRows, index, "originAirportCode", value);
                      handleAirportCodeInput(index, "originAirportCode", value);
                    }}
                    onBlur={(event) => handleAirportCodeInput(index, "originAirportCode", event.target.value)}
                  />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact data-field={originNameErrorKey} hasError={Boolean(errors[originNameErrorKey])} value={row.originAirportName} onChange={(event) => updateRowField(setAirFreightRows, index, "originAirportName", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl
                    compact
                    list={AIRPORT_DATALIST_ID}
                    value={row.destinationAirportCode}
                    onChange={(event) => {
                      const value = extractAirportCode(event.target.value);
                      updateRowField(setAirFreightRows, index, "destinationAirportCode", value);
                      handleAirportCodeInput(index, "destinationAirportCode", value);
                    }}
                    onBlur={(event) => handleAirportCodeInput(index, "destinationAirportCode", event.target.value)}
                  />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact data-field={destinationNameErrorKey} hasError={Boolean(errors[destinationNameErrorKey])} value={row.destinationAirportName} onChange={(event) => updateRowField(setAirFreightRows, index, "destinationAirportName", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.transit} onChange={(event) => updateRowField(setAirFreightRows, index, "transit", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl
                    compact
                    list={AIRPORT_DATALIST_ID}
                    value={row.finalDestination}
                    onChange={(event) => {
                      updateRowField(setAirFreightRows, index, "finalDestination", event.target.value);
                      void loadAirportOptions(event.target.value);
                    }}
                    onBlur={(event) => handleFinalDestinationInput(index, event.target.value)}
                  />
                </td>
                <td style={tableCellStyle}>
                  <CurrencySelect value={row.currency} onChange={(event) => updateRowField(setAirFreightRows, index, "currency", event.target.value)} data-field={currencyErrorKey} hasError={Boolean(errors[currencyErrorKey])} />
                </td>
                {["min", "rateMinus45Kg", "ratePlus45Kg", "ratePlus100Kg", "ratePlus500Kg", "ratePlus1000Kg"].map((field) => (
                  <td key={`${field}-${index}`} style={tableCellStyle}>
                    <FieldControl compact value={row[field]} onChange={(event) => updateRowField(setAirFreightRows, index, field, normalizePositiveNumberInput(event.target.value))} style={{ textAlign: "right" }} />
                  </td>
                ))}
                <td style={tableCellStyle}>
                  <FieldControl
                    compact
                    list={AIRLINE_DATALIST_ID}
                    value={row.airline}
                    onChange={(event) => {
                      updateRowField(setAirFreightRows, index, "airline", event.target.value);
                      handleAirlineInput(event.target.value);
                    }}
                    onBlur={(event) => updateRowField(setAirFreightRows, index, "airline", applyAirlineSelection(event.target.value))}
                  />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.quantity} onChange={(event) => updateRowField(setAirFreightRows, index, "quantity", normalizePositiveNumberInput(event.target.value))} style={{ textAlign: "right" }} />
                </td>
                <td style={tableCellStyle}>
                  <ReadonlyTotalCell value={calculateAirFreightTotal(row)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact data-field={inquiryErrorKey} hasError={Boolean(errors[inquiryErrorKey])} value={row.inquiryNo} onChange={(event) => updateRowField(setAirFreightRows, index, "inquiryNo", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <FieldControl compact value={row.remark} onChange={(event) => updateRowField(setAirFreightRows, index, "remark", event.target.value)} />
                </td>
                <td style={tableCellStyle}>
                  <ActionButton variant="danger" disabled={airFreightRows.length === 1} onClick={() => removeRow(setAirFreightRows, index)}>
                    Remove
                  </ActionButton>
                </td>
              </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </TableCard>
    );
  }

  const originLocalTotals = groupTotalsByCurrency(originLocalRows, calculateLocalChargeTotal);
  const originCustomsTotals = groupTotalsByCurrency(originCustomsRows, calculateCustomsTotal);
  const originTransportTotals = groupTotalsByCurrency(originTransportRows, calculateTransportTotal);
  const grandOriginTotals = mergeCurrencyTotals(originLocalTotals, originCustomsTotals, originTransportTotals);

  const airFreightTotals = groupTotalsByCurrency(airFreightRows, calculateAirFreightTotal);
  const airSurchargeTotals = groupTotalsByCurrency(airFreightSurchargeRows, calculateSurchargeTotal);
  const grandFreightTotals = mergeCurrencyTotals(airFreightTotals, airSurchargeTotals);

  const destinationLocalTotals = groupTotalsByCurrency(destinationLocalRows, calculateLocalChargeTotal);
  const destinationCustomsTotals = groupTotalsByCurrency(destinationCustomsRows, calculateCustomsTotal);
  const destinationTransportTotals = groupTotalsByCurrency(destinationTransportRows, calculateTransportTotal);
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

  return (
    <QuotationPageShell
      colors={WICE_COLORS}
      title={isEdit ? "Edit Air Export Quotation" : "Air Export Quotation"}
      subtitle="Grouped quotation sections with consistent field shells, responsive tables, and section summaries."
      maxWidth={1500}
      fontFamily={FONT_FAMILY}
      sections={[
        { id: "quotation-details", label: "Details" },
        { id: "cargo-information", label: "Cargo" },
        { id: "origin-charge", label: "Origin" },
        { id: "freight-charge", label: "Freight" },
        { id: "destination-charge", label: "Destination" },
        { id: "footer", label: "Footer" },
        { id: "signature", label: "Signature" },
      ]}
    >
      <datalist id={AIRPORT_DATALIST_ID}>
          {airportOptions.map((airport) => {
            const code = normalizeAirportCode(airport?.iatacode || "");
            if (!code) return null;
            const label = formatAirportLabel(code, airport?.name || "");
            return <option key={`${code}-${airport?.name || ""}`} value={label} label={label} />;
          })}
        </datalist>
        <datalist id={AIRLINE_DATALIST_ID}>
          {airlineOptions.map((airline) => (
            <option key={airline.value} value={airline.value} label={airline.label || airline.value} />
          ))}
        </datalist>
        <datalist id={CHARGE_CODE_DATALIST_ID}>
          {chargeCodeOptions.map((item) => {
            const code = String(item?.itemCode || "").trim();
            if (!code) return null;
            const description = String(item?.itemDescription || "").trim();
            return <option key={`${code}-${description}`} value={code} label={description ? `${code} - ${description}` : code} />;
          })}
        </datalist>
        <datalist id={LOCATION_DATALIST_ID}>
          {locationOptions.map((location) => {
            const name = formatLocationLabel(location);
            if (!name) return null;
            return <option key={`${name}-${location?.countryCode || ""}`} value={name} label={formatLocationOptionLabel(location)} />;
          })}
        </datalist>

      {error ? (
        <div style={{ background: "#FFF4F4", border: "1px solid #F5C2C7", color: "#B42318", padding: "12px 16px", borderRadius: 12, marginBottom: 16, fontWeight: 600 }}>
          {error}
        </div>
      ) : null}
      {header.rejectionReason ? (
        <div style={{ background: "#FFF4F4", border: "1px solid #F5C2C7", color: "#B42318", padding: "12px 16px", borderRadius: 12, marginBottom: 16, fontWeight: 600 }}>
          Revision Required: {header.rejectionReason}
        </div>
      ) : null}

      <div style={{ background: "#FFFBEA", border: "1px solid #F5D56B", color: WICE_COLORS.primaryDark, padding: "12px 16px", borderRadius: 12, marginBottom: 16, fontWeight: 600 }}>
        Required fields are marked with *. In Cargo Information, enter at least one quantity.
      </div>

      <form ref={formRef} onSubmit={handleSubmit}>
            <SectionCard id="quotation-details" title="Quotation Details" headerBackground="#163A5F" marginBottom={24}>
              <div style={{ display: "grid", gap: 18 }}>
                <SubsectionCard title="Document Setup">
                  <FieldShell label="Date of Issue"><FieldControl value={header.dateOfIssue} readOnly /></FieldShell>
                  <FieldShell label="Time of Issue"><FieldControl value={header.timeOfIssue} readOnly /></FieldShell>
                  <FieldShell label="Quotation No."><FieldControl value={header.quotationNo} readOnly /></FieldShell>
                  <FieldShell label="Revision No."><FieldControl value={header.subQuotationNo} readOnly /></FieldShell>
                  <FieldShell label="Quotation Status" required error={errors.quotationStatus}>
                    <FieldControl as="select" value={header.quotationStatus} onChange={(event) => updateHeader("quotationStatus", event.target.value)} data-field="quotationStatus" hasError={Boolean(errors.quotationStatus)} disabled={isSales}>
                      {STATUS_OPTIONS.map((status) => <option key={status} value={status}>{status}</option>)}
                    </FieldControl>
                  </FieldShell>
                  <FieldShell label="Quotation Effective" required error={errors.quotationEffective}><FieldControl type="date" value={header.quotationEffective} onChange={(event) => updateHeader("quotationEffective", event.target.value)} data-field="quotationEffective" hasError={Boolean(errors.quotationEffective)} /></FieldShell>
                  <FieldShell label="Quotation Valid" required error={errors.quotationValid}><FieldControl type="date" value={header.quotationValid} onChange={(event) => updateHeader("quotationValid", event.target.value)} data-field="quotationValid" hasError={Boolean(errors.quotationValid)} /></FieldShell>
                  <FieldShell label="Incoterm" required error={errors.incoterm}>
                    <FieldControl as="select" value={header.incoterm} onChange={(event) => updateHeader("incoterm", event.target.value)} data-field="incoterm" hasError={Boolean(errors.incoterm)}>
                      <option value=""></option>
                      {INCOTERM_OPTIONS.map((incoterm) => <option key={incoterm} value={incoterm}>{incoterm}</option>)}
                    </FieldControl>
                  </FieldShell>
                  <FieldShell label="Shipment Type" required error={errors.shipmentType}><FieldControl value={header.shipmentType} onChange={(event) => updateHeader("shipmentType", event.target.value)} data-field="shipmentType" hasError={Boolean(errors.shipmentType)} /></FieldShell>
                  <FieldShell label="Inquiry Type"><FieldControl value={header.inquiryType} onChange={(event) => updateHeader("inquiryType", event.target.value)} /></FieldShell>
                </SubsectionCard>

                <SubsectionCard title="Customer Setup">
                  <FieldShell label="Customer"><FieldControl value={header.customerName} onChange={(event) => updateHeader("customerName", event.target.value)} /></FieldShell>
                  <FieldShell label="Consigned Shipment By" required error={errors.consignedShipmentBy}><FieldControl value={header.consignedShipmentBy} onChange={(event) => updateHeader("consignedShipmentBy", event.target.value)} data-field="consignedShipmentBy" hasError={Boolean(errors.consignedShipmentBy)} /></FieldShell>
                  <FieldShell label="Actual Customer" required error={errors.actualCustomer}><FieldControl value={header.actualCustomer} onChange={(event) => updateHeader("actualCustomer", event.target.value)} data-field="actualCustomer" hasError={Boolean(errors.actualCustomer)} /></FieldShell>
                  <FieldShell label="Vertical Customer"><FieldControl value={header.verticalCustomer} onChange={(event) => updateHeader("verticalCustomer", event.target.value)} /></FieldShell>
                  <FieldShell label="Vertical Consigned"><FieldControl value={header.verticalConsigned} onChange={(event) => updateHeader("verticalConsigned", event.target.value)} /></FieldShell>
                  <FieldShell label="Vertical Actual"><FieldControl value={header.verticalActual} onChange={(event) => updateHeader("verticalActual", event.target.value)} /></FieldShell>
                </SubsectionCard>

                <SubsectionCard title="Attention & Contact">
                  <FieldShell label="Attention Title" required error={errors.attentionTitle}>
                    <FieldControl as="select" value={header.attentionTitle} onChange={(event) => updateHeader("attentionTitle", event.target.value)} data-field="attentionTitle" hasError={Boolean(errors.attentionTitle)}>
                      {ATTENTION_TITLE_OPTIONS.map((option) => <option key={option || "blank"} value={option}>{option}</option>)}
                    </FieldControl>
                  </FieldShell>
                  <FieldShell label="Attention Name" required error={errors.attentionName}><FieldControl value={header.attentionName} onChange={(event) => updateHeader("attentionName", event.target.value)} data-field="attentionName" hasError={Boolean(errors.attentionName)} /></FieldShell>
                  <FieldShell label="Attention Surname"><FieldControl value={header.attentionSurname} onChange={(event) => updateHeader("attentionSurname", event.target.value)} /></FieldShell>
                  <FieldShell label="Attention Nickname"><FieldControl value={header.attentionNickname} onChange={(event) => updateHeader("attentionNickname", event.target.value)} /></FieldShell>
                  <FieldShell label="Phone Number"><FieldControl value={header.phoneNumber} onChange={(event) => updateHeader("phoneNumber", event.target.value)} /></FieldShell>
                  <FieldShell label="Office Number"><FieldControl value={header.officeNumber} onChange={(event) => updateHeader("officeNumber", event.target.value)} /></FieldShell>
                  <FieldShell label="Ext"><FieldControl value={header.ext} onChange={(event) => updateHeader("ext", event.target.value)} /></FieldShell>
                </SubsectionCard>
              </div>
            </SectionCard>

            <SectionCard id="cargo-information" title="Cargo Information" headerBackground="#0A4A76" marginBottom={24}>
              <div style={{ display: "grid", gap: 18 }}>
                <SubsectionCard title="Cargo Profile">
                  <FieldShell label="Goods Description"><FieldControl as="textarea" rows={3} value={cargoInformation.goodsDescription} onChange={(event) => updateCargo("goodsDescription", event.target.value)} /></FieldShell>
                  <div style={{ gridColumn: "1 / -1", color: errors.cargoQuantity ? WICE_COLORS.error : WICE_COLORS.muted, fontSize: 12, fontWeight: 600 }}>
                    At least one quantity is required.
                  </div>
                  <FieldShell label="Quantity Pallet" error={errors.cargoQuantity}><FieldControl value={cargoInformation.quantityPallet} onChange={(event) => updateCargo("quantityPallet", normalizePositiveNumberInput(event.target.value))} data-field="cargoQuantity" hasError={Boolean(errors.cargoQuantity)} /></FieldShell>
                  <FieldShell label="Quantity Carton" error={errors.cargoQuantity}><FieldControl value={cargoInformation.quantityCarton} onChange={(event) => updateCargo("quantityCarton", normalizePositiveNumberInput(event.target.value))} hasError={Boolean(errors.cargoQuantity)} /></FieldShell>
                  <FieldShell label="Weight (Kg)"><FieldControl value={cargoInformation.weightKg} onChange={(event) => updateCargo("weightKg", normalizePositiveNumberInput(event.target.value))} /></FieldShell>
                  <FieldShell label="Temperature Range (℃)"><FieldControl value={cargoInformation.temperatureRange} onChange={(event) => updateCargo("temperatureRange", event.target.value)} /></FieldShell>
                  <FieldShell label="Hazmat Class">
                    <FieldControl as="select" value={cargoInformation.hazmatClass} onChange={(event) => updateCargo("hazmatClass", event.target.value)}>
                      <option value="">Select</option>
                      {HAZMAT_CLASS_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                    </FieldControl>
                  </FieldShell>
                  <FieldShell label="UN Number"><FieldControl value={cargoInformation.unNumber} onChange={(event) => updateCargo("unNumber", event.target.value)} /></FieldShell>
                  <FieldShell label="Stackable">
                    <FieldControl as="select" value={cargoInformation.stackable} onChange={(event) => updateCargo("stackable", event.target.value)}>
                      {STACKABLE_OPTIONS.map((option) => <option key={option || "blank"} value={option}>{option}</option>)}
                    </FieldControl>
                  </FieldShell>
                </SubsectionCard>

                <TableCard title="Dimensions" onAddRow={() => addDimensionRow()}>
                  <TableWrap minWidth={560}>
                    <thead>
                      <tr>
                        <th style={tableHeaderCellStyle}>Width</th>
                        <th style={tableHeaderCellStyle}>Length</th>
                        <th style={tableHeaderCellStyle}>Height</th>
                        <th style={tableHeaderCellStyle}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cargoInformation.dimensions.map((row, index) => (
                        <tr key={`dimension-${index}`}>
                          <td style={tableCellStyle}><FieldControl compact value={row.width} onChange={(event) => updateDimensionRow(index, "width", normalizePositiveNumberInput(event.target.value))} /></td>
                          <td style={tableCellStyle}><FieldControl compact value={row.length} onChange={(event) => updateDimensionRow(index, "length", normalizePositiveNumberInput(event.target.value))} /></td>
                          <td style={tableCellStyle}><FieldControl compact value={row.height} onChange={(event) => updateDimensionRow(index, "height", normalizePositiveNumberInput(event.target.value))} /></td>
                          <td style={tableCellStyle}>
                            <ActionButton variant="danger" disabled={cargoInformation.dimensions.length === 1} onClick={() => removeDimensionRow(index)}>
                              Remove
                            </ActionButton>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </TableWrap>
                </TableCard>
              </div>
            </SectionCard>

            <SectionCard id="origin-charge" title="Origin Charge" headerBackground="#123B5D" marginBottom={24}>
              <div style={{ display: "grid", gap: 18 }}>
                {renderLocalChargeTable({ title: "Local Charge at Origin", sectionKey: "origin-local", rows: originLocalRows, setter: setOriginLocalRows, remark: originLocalRemark, setRemark: setOriginLocalRemark, summaryLabel: "Total Local Charge at Origin:" })}
                {renderCustomsTable({ title: "Customs Clearance Charge at Origin", sectionKey: "origin-customs", rows: originCustomsRows, setter: setOriginCustomsRows, summaryLabel: "Total Customs Clearance Charge at Origin:" })}
                {renderTransportTable({ title: "Domestic Transport Charge at Origin", sectionKey: "origin-transport", rows: originTransportRows, setter: setOriginTransportRows, notes: originTransportNotes, setNotes: setOriginTransportNotes, fhlAmount: originFhlFwbAmount, setFhlAmount: setOriginFhlFwbAmount, summaryLabel: "Total Domestic Transport Charge at Origin:" })}
                <SummaryBox label="Total Origin Charge:" totals={grandOriginTotals} />
              </div>
            </SectionCard>

            <SectionCard id="freight-charge" title="Freight Charge" headerBackground="#12496D" marginBottom={24}>
              <div style={{ display: "grid", gap: 18 }}>
                {renderAirFreightTable()}
                {renderSurchargeTable()}
                <SummaryBox label="Total Freight Charge:" totals={grandFreightTotals} />
              </div>
            </SectionCard>

            <SectionCard id="destination-charge" title="Destination Charge" headerBackground="#163A5F" marginBottom={24}>
              <div style={{ display: "grid", gap: 18 }}>
                {renderLocalChargeTable({ title: "Local Charge at Destination", sectionKey: "destination-local", rows: destinationLocalRows, setter: setDestinationLocalRows, remark: destinationLocalRemark, setRemark: setDestinationLocalRemark, summaryLabel: "Total Local Charge at Destination:" })}
                {renderCustomsTable({ title: "Customs Clearance Charge at Destination", sectionKey: "destination-customs", rows: destinationCustomsRows, setter: setDestinationCustomsRows, summaryLabel: "Total Customs Clearance Charge at Destination:" })}
                {renderTransportTable({ title: "Domestic Transport Charge at Destination", sectionKey: "destination-transport", rows: destinationTransportRows, setter: setDestinationTransportRows, notes: destinationTransportNotes, setNotes: setDestinationTransportNotes, fhlAmount: destinationFhlFwbAmount, setFhlAmount: setDestinationFhlFwbAmount, summaryLabel: "Total Domestic Transport Charge at Destination:" })}
                <SummaryBox label="Total Destination Charge:" totals={grandDestinationTotals} />
                <SummaryBox label="Grand Total:" totals={grandTotals} />
              </div>
            </SectionCard>

            <SectionCard id="footer" title="Footer" headerBackground="#15385F" marginBottom={24}>
              <SubsectionCard title="Footer Details" columns="minmax(240px, 0.4fr) minmax(320px, 1fr)">
                <FieldShell label="Credit Term (Days)" required error={errors.creditTermDays}>
                  <FieldControl as="select" value={creditTermDays} onChange={(event) => setCreditTermDays(event.target.value)} data-field="creditTermDays" hasError={Boolean(errors.creditTermDays)}>
                    {CREDIT_TERM_OPTIONS.map((option) => <option key={option} value={option}>{option === 0 ? "Cash" : `${option} Days`}</option>)}
                  </FieldControl>
                </FieldShell>
                <FieldShell label="Footer Remark">
                  <FieldControl as="textarea" rows={4} value={footerRemark} onChange={(event) => setFooterRemark(event.target.value)} />
                </FieldShell>
              </SubsectionCard>
            </SectionCard>

            <SectionCard id="signature" title="Signature" headerBackground="#0B416A" marginBottom={24}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 18 }}>
                <SubsectionCard title="Proposed By">
                  <FieldShell label="Name"><FieldControl value={signatureProposed.name} onChange={(event) => { proposedTouchedRef.current.name = true; setSignatureProposed((prev) => ({ ...prev, name: event.target.value })); }} /></FieldShell>
                  <FieldShell label="Company"><FieldControl value={signatureProposed.company} onChange={(event) => { proposedTouchedRef.current.company = true; setSignatureProposed((prev) => ({ ...prev, company: event.target.value })); }} /></FieldShell>
                  <FieldShell label="Phone"><FieldControl value={signatureProposed.phoneNo} onChange={(event) => { proposedTouchedRef.current.phoneNo = true; setSignatureProposed((prev) => ({ ...prev, phoneNo: event.target.value })); }} /></FieldShell>
                  <FieldShell label="Office"><FieldControl value={signatureProposed.officeNo} onChange={(event) => { proposedTouchedRef.current.officeNo = true; setSignatureProposed((prev) => ({ ...prev, officeNo: event.target.value })); }} /></FieldShell>
                  <FieldShell label="Ext"><FieldControl value={signatureProposed.ext} onChange={(event) => { proposedTouchedRef.current.ext = true; setSignatureProposed((prev) => ({ ...prev, ext: event.target.value })); }} /></FieldShell>
                </SubsectionCard>
                <SubsectionCard title="Approved By">
                  <FieldShell label="Name"><FieldControl value={signatureApproved.name} onChange={(event) => { approvedTouchedRef.current.name = true; setSignatureApproved((prev) => ({ ...prev, name: event.target.value })); }} /></FieldShell>
                  <FieldShell label="Company"><FieldControl value={signatureApproved.company} onChange={(event) => { approvedTouchedRef.current.company = true; setSignatureApproved((prev) => ({ ...prev, company: event.target.value })); }} /></FieldShell>
                  <FieldShell label="Phone"><FieldControl value={signatureApproved.phoneNo} onChange={(event) => { approvedTouchedRef.current.phoneNo = true; setSignatureApproved((prev) => ({ ...prev, phoneNo: event.target.value })); }} /></FieldShell>
                  <FieldShell label="Office"><FieldControl value={signatureApproved.officeNo} onChange={(event) => { approvedTouchedRef.current.officeNo = true; setSignatureApproved((prev) => ({ ...prev, officeNo: event.target.value })); }} /></FieldShell>
                  <FieldShell label="Ext"><FieldControl value={signatureApproved.ext} onChange={(event) => { approvedTouchedRef.current.ext = true; setSignatureApproved((prev) => ({ ...prev, ext: event.target.value })); }} /></FieldShell>
                </SubsectionCard>
              </div>
            </SectionCard>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
              <ActionButton variant="ghost" onClick={() => navigate("/quotations")} type="button">
                Cancel
              </ActionButton>
              <ActionButton type="submit" disabled={loading}>
                {loading ? "Saving..." : isEdit ? "Update Quotation" : "Create Quotation"}
              </ActionButton>
            </div>
      </form>
    </QuotationPageShell>
  );
}
