import React, { useEffect, useRef, useState } from "react";
import { Modal } from "antd";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import carrierData from "../data/carrier.json";

// Wice Logistics color palette and font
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
const FONT_FAMILY = 'Inter, "Segoe UI", Arial, sans-serif';
const SEAPORT_DATALIST_ID = "seaport-options";
const SHIPPING_LINE_DATALIST_ID = "shippingline-options";
const LOCATION_DATALIST_ID = "location-options";
const LOCATION_API_URL = "https://masterdata-api.azurewebsites.net/api/locations";
const LOCATION_API_KEY = "7mK9pL3xR8wQ2vN6fJ4hT1yB5zC0aE8dG7sU9iO6mP3";
const CHARGE_CODE_DATALIST_ID = "charge-code-options";
const CHARGE_CODE_API_URL =
  "https://masterdata-api.azurewebsites.net/api/chargecodes";
const CHARGE_CODE_API_KEY = "7mK9pL3xR8wQ2vN6fJ4hT1yB5zC0aE8dG7sU9iO6mP3";
const RR_CUSTOMER_DATALIST_ID = "rr-customer-options-sea-triangle";
const RR_CONTACT_DATALIST_ID = "rr-contact-options-sea-triangle";
const PROPOSED_COMPANY = "WICE Logistics Public Company Limited";
// Currency options
const CURRENCIES = [
  "AED",
  "AFN",
  "ALL",
  "AMD",
  "ANG",
  "AOA",
  "ARS",
  "AUD",
  "AWG",
  "AZN",
  "BAM",
  "BBD",
  "BDT",
  "BGN",
  "BHD",
  "BIF",
  "BMD",
  "BND",
  "BOB",
  "BRL",
  "BSD",
  "BTN",
  "BWP",
  "BYN",
  "BZD",
  "CAD",
  "CDF",
  "CHF",
  "CLP",
  "CNY",
  "COP",
  "CRC",
  "CUP",
  "CVE",
  "CZK",
  "DJF",
  "DKK",
  "DOP",
  "DZD",
  "EGP",
  "ERN",
  "ETB",
  "EUR",
  "FJD",
  "FKP",
  "GBP",
  "GEL",
  "GHS",
  "GIP",
  "GMD",
  "GNF",
  "GTQ",
  "GYD",
  "HKD",
  "HNL",
  "HRK",
  "HTG",
  "HUF",
  "IDR",
  "ILS",
  "INR",
  "IQD",
  "IRR",
  "ISK",
  "JMD",
  "JOD",
  "JPY",
  "KES",
  "KGS",
  "KHR",
  "KMF",
  "KPW",
  "KRW",
  "KWD",
  "KYD",
  "KZT",
  "LAK",
  "LBP",
  "LKR",
  "LRD",
  "LSL",
  "LYD",
  "MAD",
  "MDL",
  "MGA",
  "MKD",
  "MMK",
  "MNT",
  "MOP",
  "MRU",
  "MUR",
  "MVR",
  "MWK",
  "MXN",
  "MYR",
  "MZN",
  "NAD",
  "NGN",
  "NIO",
  "NOK",
  "NPR",
  "NZD",
  "OMR",
  "PAB",
  "PEN",
  "PGK",
  "PHP",
  "PKR",
  "PLN",
  "PYG",
  "QAR",
  "RON",
  "RSD",
  "RUB",
  "RWF",
  "SAR",
  "SBD",
  "SCR",
  "SDG",
  "SEK",
  "SGD",
  "SHP",
  "SLE",
  "SOS",
  "SRD",
  "SSP",
  "STN",
  "SYP",
  "SZL",
  "THB",
  "TJS",
  "TMT",
  "TND",
  "TOP",
  "TRY",
  "TTD",
  "TWD",
  "TZS",
  "UAH",
  "UGX",
  "USD",
  "UYU",
  "UZS",
  "VES",
  "VND",
  "VUV",
  "WST",
  "XAF",
  "XCD",
  "XOF",
  "XPF",
  "YER",
  "ZAR",
  "ZMW",
  "ZWL",
];
const CONTAINER_TYPE_OPTIONS = ["DC", "DG", "HC", "RF", "OT"];
const UNIT_OPTIONS = ["Per Container", "Per CBM", "Per Shipment", "Per Set"];
const LOAD_TYPE_OPTIONS = ["FCL", "LCL"];
const SEA_SHIPMENT_TYPE_OPTIONS = ["FH", "RO", "HA"];
const LOAD_TYPE_VALUES = new Set(LOAD_TYPE_OPTIONS);
const SEA_SHIPMENT_TYPE_VALUES = new Set(SEA_SHIPMENT_TYPE_OPTIONS);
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
const TRIANGLE_INTRO_TEXT =
  "Firstly, we really appreciate you so much for your inquiry. We would like to offer you our import rate as per the following details:";

const emptyOceanRow = {
  originPortCode: "",
  originPortName: "",
  destinationPortCode: "",
  destinationPortName: "",
  via: "",
  finalDestination: "",
  currency: "USD",
  rates: { 20: "", 40: "", 45: "", LCL: "" },
  containerType: "",
  shippingLine: "",
  transitTime: "",
  freetimeDEM: "",
  freetimeDET: "",
  effectiveRate: "",
  validityRate: "",
  inquiryNo: "",
  remarks: "",
};

const emptyChargeRow = {
  code: "",
  name: "",
  currency: "THB",
  rates: { 20: "", 40: "", 45: "", LCL: "" },
  containerType: "",
  unit: "",
  remarks: "",
};

const emptyTransportRow = {
  code: "",
  name: "",
  originCity: "",
  pickupAddress: "",
  destinationCity: "",
  deliveryAddress: "",
  currency: "THB",
  wheels4: "",
  wheels4Quantity: "",
  wheels6: "",
  wheels6Quantity: "",
  wheels10: "",
  wheels10Quantity: "",
  trailer20: "",
  trailer20Quantity: "",
  trailer40: "",
  trailer40Quantity: "",
  containerType: "",
  unit: "",
  remarks: "",
};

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

function normalizeTransportRow(row = {}) {
  return {
    ...emptyTransportRow,
    ...row,
    wheels4Quantity: row.wheels4Quantity ?? row.quantities?.wheels4 ?? "",
    wheels6Quantity: row.wheels6Quantity ?? row.quantities?.wheels6 ?? "",
    wheels10Quantity: row.wheels10Quantity ?? row.quantities?.wheels10 ?? "",
    trailer20Quantity: row.trailer20Quantity ?? row.quantities?.trailer20 ?? "",
    trailer40Quantity: row.trailer40Quantity ?? row.quantities?.trailer40 ?? "",
  };
}

function SectionCard({
  title,
  subtitle,
  children,
  headerBackground,
  titleFontSize = 22,
  marginBottom = 28,
  hideBody = false,
  hideHeader = false,
  bodyPadding = 24,
  headerPadding = "18px 24px",
}) {
  return (
    <section
      style={{
        background: "linear-gradient(180deg, #FFFFFF 0%, #FBFDFF 100%)",
        border: `1px solid ${WICE_COLORS.border}`,
        borderRadius: 20,
        marginBottom,
        boxShadow: "0 18px 40px rgba(0, 61, 112, 0.08)",
        overflow: "hidden",
      }}
    >
      {!hideHeader ? (
        <div
          style={{
            padding: headerPadding,
            background: headerBackground || "#1A2067",
            borderBottom:
              subtitle || hideBody ? "none" : `1px solid ${WICE_COLORS.border}`,
            textAlign: "center",
          }}
        >
          <h3
            style={{
              margin: 0,
              color: "#FFFFFF",
              fontSize: titleFontSize,
              fontWeight: 800,
              letterSpacing: "0.01em",
            }}
          >
            {title}
          </h3>
        </div>
      ) : null}
      {subtitle ? (
        <div
          style={{
            padding: "14px 24px",
            background:
              "linear-gradient(135deg, rgba(0, 173, 239, 0.14) 0%, rgba(249, 178, 51, 0.16) 100%)",
            borderBottom: `1px solid ${WICE_COLORS.border}`,
            textAlign: "left",
          }}
        >
          <p
            style={{
              margin: 0,
              color: WICE_COLORS.primaryDark,
              fontSize: 14,
              lineHeight: 1.6,
              maxWidth: 980,
              fontWeight: 600,
            }}
          >
            {subtitle}
          </p>
        </div>
      ) : null}
      {!hideBody ? <div style={{ padding: bodyPadding }}>{children}</div> : null}
    </section>
  );
}

function FieldLabel({ label, required, loading, hint }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        marginBottom: 8,
      }}
    >
      <label
        style={{
          display: "block",
          color: WICE_COLORS.text,
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: "0.01em",
          textTransform: "none",
          marginBottom: 0,
        }}
      >
        {label}
        {required ? " *" : ""}
      </label>
      {loading ? (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            color: WICE_COLORS.primary,
            fontSize: 11,
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          <Spinner size={12} />
          Loading
        </span>
      ) : hint ? (
        <span
          style={{
            color: WICE_COLORS.muted,
            fontSize: 11,
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          {hint}
        </span>
      ) : null}
    </div>
  );
}

function baseInputStyle(hasError = false, options = {}) {
  const {
    focused = false,
    readOnly = false,
    loading = false,
    compact = false,
    multiline = false,
  } = options;
  return {
    width: "100%",
    padding: compact ? "9px 11px" : multiline ? "12px 14px" : "12px 14px",
    paddingRight: loading ? 40 : compact ? 11 : 14,
    border: `1.5px solid ${hasError ? WICE_COLORS.error : focused ? WICE_COLORS.primary : WICE_COLORS.border}`,
    borderRadius: compact ? 10 : 14,
    fontSize: compact ? 13 : 14,
    fontWeight: 500,
    color: WICE_COLORS.text,
    background: readOnly
      ? "linear-gradient(180deg, #F4F8FB 0%, #EEF5FB 100%)"
      : "#FFFFFF",
    outline: "none",
    boxSizing: "border-box",
    boxShadow: hasError
      ? "0 0 0 4px rgba(217, 45, 32, 0.08)"
      : focused
        ? `0 0 0 4px ${WICE_COLORS.ring}, 0 10px 24px rgba(0, 91, 172, 0.08)`
        : "0 1px 2px rgba(16, 24, 40, 0.04)",
    transition:
      "border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease, background 0.18s ease",
  };
}

function buildPreviewTitle(value, label) {
  const text =
    value === null || value === undefined
      ? ""
      : typeof value === "string"
        ? value.trim()
        : String(value);
  if (!text) {
    return label ? `${label}: No value entered yet` : "No value entered yet";
  }
  return label ? `${label}: ${text}` : text;
}

function Spinner({ size = 14, color = WICE_COLORS.primary }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        border: `2px solid rgba(0, 91, 172, 0.18)`,
        borderTopColor: color,
        display: "inline-block",
        animation: "wice-spin 0.8s linear infinite",
        boxSizing: "border-box",
      }}
    />
  );
}

function FieldControl({
  as = "input",
  value,
  hasError = false,
  loading = false,
  preview,
  style,
  children,
  readOnly = false,
  compact = false,
  ...props
}) {
  const [focused, setFocused] = useState(false);
  const Component = as;
  const multiline = as === "textarea";
  return (
    <div style={{ position: "relative" }}>
      <Component
        {...props}
        value={value}
        readOnly={readOnly}
        title={buildPreviewTitle(
          preview ?? value,
          props["aria-label"] || props.placeholder,
        )}
        onFocus={(event) => {
          setFocused(true);
          props.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          props.onBlur?.(event);
        }}
        style={{
          ...baseInputStyle(hasError, {
            focused,
            readOnly,
            loading,
            compact,
            multiline,
          }),
          ...style,
        }}
      >
        {children}
      </Component>
      {loading ? (
        <span
          style={{
            position: "absolute",
            right: 12,
            top: multiline ? 12 : "50%",
            transform: multiline ? "none" : "translateY(-50%)",
            pointerEvents: "none",
          }}
        >
          <Spinner size={14} />
        </span>
      ) : null}
    </div>
  );
}

function SubsectionCard({ title, description, children, columns }) {
  return (
    <div
      style={{
        border: `1px solid ${WICE_COLORS.border}`,
        borderRadius: 18,
        background: "linear-gradient(180deg, #FFFFFF 0%, #F9FCFF 100%)",
        overflow: "hidden",
        boxShadow: "0 8px 24px rgba(0, 61, 112, 0.05)",
      }}
    >
      <div
        style={{
          padding: "14px 18px",
          background:
            "linear-gradient(135deg, rgba(0, 173, 239, 0.12) 0%, rgba(249, 178, 51, 0.12) 100%)",
          borderBottom: `1px solid ${WICE_COLORS.border}`,
          textAlign: "left",
        }}
      >
        <div
          style={{
            color: WICE_COLORS.primaryDark,
            fontWeight: 800,
            fontSize: 15,
          }}
        >
          {title}
        </div>
        {description ? (
          <div
            style={{
              marginTop: 4,
              color: WICE_COLORS.muted,
              fontSize: 12,
              lineHeight: 1.5,
            }}
          >
            {description}
          </div>
        ) : null}
      </div>
      <div
        style={{
          padding: 18,
          display: "grid",
          gridTemplateColumns: columns || "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
        }}
      >
        {children}
      </div>
    </div>
  );
}

function FieldShell({ label, required, error, loading, hint, children }) {
  return (
    <div
      style={{
        padding: "14px 14px 16px",
        borderRadius: 16,
        border: `1px solid ${error ? "rgba(217, 45, 32, 0.26)" : "rgba(0, 91, 172, 0.08)"}`,
        background: error
          ? "linear-gradient(180deg, rgba(255, 244, 244, 0.95) 0%, #FFFFFF 100%)"
          : "linear-gradient(180deg, rgba(244, 248, 251, 0.72) 0%, #FFFFFF 100%)",
        boxShadow: error
          ? "0 8px 20px rgba(217, 45, 32, 0.06)"
          : "0 6px 18px rgba(0, 61, 112, 0.04)",
      }}
    >
      <FieldLabel
        label={label}
        required={required}
        loading={loading}
        hint={hint}
      />
      {children}
      {error ? (
        <div style={{ marginTop: 6, color: WICE_COLORS.error, fontSize: 12 }}>
          {error}
        </div>
      ) : null}
    </div>
  );
}

function ActionButton({
  children,
  onClick,
  variant = "primary",
  disabled = false,
  type = "button",
}) {
  const palette =
    variant === "danger"
      ? { bg: "#FFF1F3", color: WICE_COLORS.error, border: "#FECACA" }
      : variant === "ghost"
        ? {
            bg: "#fff",
            color: WICE_COLORS.primary,
            border: WICE_COLORS.border,
          }
        : {
            bg: WICE_COLORS.primary,
            color: "#fff",
            border: WICE_COLORS.primary,
          };
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      style={{
        padding: "10px 14px",
        borderRadius: 10,
        border: `1px solid ${palette.border}`,
        background: disabled ? "#EAECF0" : palette.bg,
        color: disabled ? "#98A2B3" : palette.color,
        fontWeight: 700,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  );
}

export default function SeaTriangleQuotationForm() {
  function getCurrentTimeString() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours.toString().padStart(2, "0")}.${minutes} ${ampm}`;
  }

  function getCurrentDateString() {
    const now = new Date();
    return now.toISOString().slice(0, 10);
  }

  function normalizeDateInput(value) {
    if (!value) return "";
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? String(value) : d.toISOString().slice(0, 10);
  }

  function buildInitialRevisionNo(quotationNo) {
    const base = String(quotationNo || "").trim();
    if (!base) return "";
    const match = base.match(/^(.*?)(\d+)\s*$/);
    if (!match) return base;
    const prefix = match[1];
    const digits = match[2];
    const nextNum = String(parseInt(digits, 10) + 1).padStart(digits.length, "0");
    return `${prefix}${nextNum}`;
  }

  function buildAttentionDisplayName(header) {
    const title = (header?.attentionTitle || "").trim();
    const surname = (header?.attentionSurname || "").trim();
    const name = (header?.attentionName || "").trim();
    const nickname = (header?.attentionNickname || "").trim();
    const main = [title, surname, name].filter(Boolean).join(" ").trim();
    const nicknamePart = nickname ? [title, nickname].filter(Boolean).join(" ").trim() : "";
    if (nicknamePart && main) return `${main} (${nicknamePart})`;
    return main || nicknamePart;
  }

  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();

  const [triangleHeader, setTriangleHeader] = useState({
    dateOfIssue: "",
    timeOfIssue: getCurrentTimeString(),
    quotationNo: "",
    subQuotationNo: "",
    quotationStatus: "Pending",
    rejectionReason: "",
    incoterm: "",
    quotationEffective: "",
    quotationValid: "",
    shipmentType: "FCL",
    shipmentType2: "",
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
  });

  const [errors, setErrors] = useState({});
  const [oceanRows, setOceanRows] = useState([{ ...emptyOceanRow }]);
  const [localRows, setLocalRows] = useState([{ ...emptyChargeRow }]);
  const [customsRows, setCustomsRows] = useState([{ ...emptyChargeRow }]);
  const [transportRows, setTransportRows] = useState([
    { ...emptyTransportRow },
  ]);
  const [otherRows, setOtherRows] = useState([{ ...emptyChargeRow }]);
  const [remarksOceanFreight, setRemarksOceanFreight] = useState("");
  const [remarksLocalCharge, setRemarksLocalCharge] = useState("");
  const [remarksCustomsCharge, setRemarksCustomsCharge] = useState("");
  const [remarksOthersCharge, setRemarksOthersCharge] = useState("");
  const [creditTermDays, setCreditTermDays] = useState(30);
  const [footerRemark, setFooterRemark] = useState("");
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
  const inquiryPrefillRef = useRef(false);
  const seaportCacheRef = useRef(new Map());
  const seaportInflightRef = useRef(new Map());
  const seaportQueryRef = useRef("");
  const [seaportOptions, setSeaportOptions] = useState([]);
  const [shippingLineOptions, setShippingLineOptions] = useState([]);
  const chargeCodeCacheRef = useRef(new Map());
  const chargeCodeInflightRef = useRef(new Map());
  const chargeCodeQueryRef = useRef("");
  const [chargeCodeOptions, setChargeCodeOptions] = useState([]);
  const locationCacheRef = useRef(new Map());
  const locationInflightRef = useRef(new Map());
  const locationQueryRef = useRef("");
  const [locationOptions, setLocationOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [fail, setFail] = useState("");
  const [rrCustomers, setRrCustomers] = useState([]);
  const [rrCustomersLoading, setRrCustomersLoading] = useState(true);
  const [rrCustomersError, setRrCustomersError] = useState("");
  const [rrContacts, setRrContacts] = useState([]);
  const [rrContactsLoading, setRrContactsLoading] = useState(false);
  const [rrContactsError, setRrContactsError] = useState("");

  useEffect(() => {
    const dateOfIssue = getCurrentDateString();
    const timeOfIssue = getCurrentTimeString();
    setTriangleHeader((h) => ({
      ...h,
      dateOfIssue: h.dateOfIssue || dateOfIssue,
      timeOfIssue: h.timeOfIssue || timeOfIssue,
    }));

    if (isEdit) return;

    const fetchQuotationNo = async () => {
      if (triangleHeader.quotationNo) return;
      try {
        const { getToken } = await import("../auth");
        const { getNextQuotationNumber } = await import("../api");
        const token = getToken();
        const result = await getNextQuotationNumber(token, "SeaTriangle");
        if (result?.quotationNo) {
          setTriangleHeader((h) => {
            const nextQuotationNo = h.quotationNo || result.quotationNo;
            const nextSubQuotationNo =
              h.subQuotationNo || buildInitialRevisionNo(nextQuotationNo);
            return {
              ...h,
              quotationNo: nextQuotationNo,
              subQuotationNo: nextSubQuotationNo,
            };
          });
        }
      } catch {
        // fallback: keep empty if API fails; backend will generate on submit
      }
    };
    fetchQuotationNo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit]);

  function normalizeCustomerName(value) {
    return String(value || "").trim().toLowerCase();
  }

  function findCustomerByName(list, name) {
    const target = normalizeCustomerName(name);
    if (!target) return null;
    return (
      list.find(
        (customer) =>
          normalizeCustomerName(customer?.cus_name) === target,
      ) || null
    );
  }

  function normalizeContactName(value) {
    return String(value || "").trim().toLowerCase();
  }

  function findContactByName(list, name) {
    const target = normalizeContactName(name);
    if (!target) return null;
    return (
      list.find(
        (contact) =>
          normalizeContactName(contact?.ct_name) === target,
      ) || null
    );
  }

  useEffect(() => {
    let cancelled = false;
    const loadCustomers = async () => {
      setRrCustomersLoading(true);
      setRrCustomersError("");
      try {
        const { getToken } = await import("../auth");
        const { getRateRunnerCustomers } = await import("../api");
        const token = getToken();
        const data = await getRateRunnerCustomers(token);
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.customers)
              ? data.customers
              : [];
        const normalized = list
          .filter(Boolean)
          .map((customer) => ({ ...customer }))
          .sort((a, b) =>
            String(a?.cus_name || "").localeCompare(
              String(b?.cus_name || ""),
            ),
          );
        if (!cancelled) {
          setRrCustomers(normalized);
        }
      } catch (err) {
        if (!cancelled) {
          setRrCustomers([]);
          setRrCustomersError(
            err?.message || "Failed to load customers",
          );
        }
      } finally {
        if (!cancelled) {
          setRrCustomersLoading(false);
        }
      }
    };
    loadCustomers();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!rrCustomers.length) return;
    setTriangleHeader((prev) => {
      let changed = false;
      const next = { ...prev };

      const consignedName =
        prev.consignedShipmentBy || prev.customerName;
      if (!prev.consignedShipmentById && consignedName) {
        const match = findCustomerByName(rrCustomers, consignedName);
        if (match) {
          next.consignedShipmentById = String(match.cus_id ?? "");
          if (!prev.consignedShipmentBy) {
            next.consignedShipmentBy = match.cus_name || "";
          }
          if (!prev.customerName) {
            next.customerName = match.cus_name || "";
          }
          if (!prev.verticalConsigned) {
            next.verticalConsigned = match.cus_industry || "";
          }
          if (!prev.verticalCustomer) {
            next.verticalCustomer = match.cus_industry || "";
          }
          changed = true;
        }
      }

      if (!prev.actualCustomerId && prev.actualCustomer) {
        const match = findCustomerByName(
          rrCustomers,
          prev.actualCustomer,
        );
        if (match) {
          next.actualCustomerId = String(match.cus_id ?? "");
          if (!prev.verticalActual) {
            next.verticalActual = match.cus_industry || "";
          }
          changed = true;
        }
      }

      return changed ? next : prev;
    });
  }, [rrCustomers]);

  useEffect(() => {
    let cancelled = false;
    const loadContacts = async () => {
      const referId = triangleHeader.consignedShipmentById;
      if (!referId) {
        setRrContacts([]);
        setRrContactsError("");
        setRrContactsLoading(false);
        return;
      }
      setRrContactsLoading(true);
      setRrContactsError("");
      setRrContacts([]);
      try {
        const { getToken } = await import("../auth");
        const { getRateRunnerContacts } = await import("../api");
        const token = getToken();
        const data = await getRateRunnerContacts(referId, token);
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.contacts)
              ? data.contacts
              : [];
        const normalized = list
          .filter(Boolean)
          .map((contact) => ({ ...contact }))
          .sort((a, b) =>
            String(a?.ct_name || "").localeCompare(
              String(b?.ct_name || ""),
            ),
          );
        if (!cancelled) {
          setRrContacts(normalized);
        }
      } catch (err) {
        if (!cancelled) {
          setRrContacts([]);
          setRrContactsError(
            err?.message || "Failed to load contacts",
          );
        }
      } finally {
        if (!cancelled) {
          setRrContactsLoading(false);
        }
      }
    };
    loadContacts();
    return () => {
      cancelled = true;
    };
  }, [triangleHeader.consignedShipmentById]);

  useEffect(() => {
    if (!rrContacts.length || !triangleHeader.attentionName) return;
    const match = findContactByName(
      rrContacts,
      triangleHeader.attentionName,
    );
    if (!match) return;
    const nextPhone = String(
      match.ct_mobile || match.ct_phone || "",
    );
    const nextOffice = String(match.ct_phone || "");
    setTriangleHeader((prev) => {
      let changed = false;
      const next = { ...prev };
      if (!prev.phoneNumber && nextPhone) {
        next.phoneNumber = nextPhone;
        changed = true;
      }
      if (!prev.officeNumber && nextOffice) {
        next.officeNumber = nextOffice;
        changed = true;
      }
      return changed ? next : prev;
    });
  }, [rrContacts, triangleHeader.attentionName]);

  function handleConsignedCustomerChange(event) {
    const name = event.target.value;
    const customer = findCustomerByName(rrCustomers, name);
    const industry = customer?.cus_industry || "";
    const selectedId = customer ? String(customer.cus_id ?? "") : "";
    setTriangleHeader((prev) => ({
      ...prev,
      consignedShipmentBy: name,
      consignedShipmentById: selectedId,
      customerName: name,
      verticalConsigned: industry,
      verticalCustomer: industry,
    }));
  }

  function handleActualCustomerChange(event) {
    const name = event.target.value;
    const customer = findCustomerByName(rrCustomers, name);
    const industry = customer?.cus_industry || "";
    const selectedId = customer ? String(customer.cus_id ?? "") : "";
    setTriangleHeader((prev) => ({
      ...prev,
      actualCustomer: name,
      actualCustomerId: selectedId,
      verticalActual: industry,
    }));
  }

  function handleAttentionNameChange(event) {
    const name = event.target.value;
    const contact = findContactByName(rrContacts, name);
    setTriangleHeader((prev) => {
      const next = { ...prev, attentionName: name };
      if (contact) {
        next.phoneNumber = String(
          contact.ct_mobile || contact.ct_phone || "",
        );
        next.officeNumber = String(contact.ct_phone || "");
      }
      return next;
    });
  }

  function setHeaderField(field, value) {
    setTriangleHeader((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function markSignatureTouched(ref, field, setter, value) {
    ref.current[field] = true;
    setter((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    const fetchExisting = async () => {
      setLoading(true);
      setFail("");
      try {
        const { getToken } = await import("../auth");
        const token = getToken();
        const res = await fetch(
          `${import.meta.env.VITE_API_BASE_URL || "http://localhost:4000"}/api/quotations/triangle/${id}/preview`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          },
        );
        if (!res.ok) throw new Error("Failed to load quotation");
        const data = await res.json();
        if (cancelled) return;
        const header = data.triangleHeader || {};
        const normalizedLoadType =
          getNormalizedLoadType(header.loadType) ||
          getNormalizedLoadType(header.shipmentType) ||
          "FCL";
        const normalizedShipmentType2 =
          getNormalizedLegacyShipmentType(header.shipmentType2) ||
          (getNormalizedLoadType(header.shipmentType)
            ? ""
            : getNormalizedLegacyShipmentType(header.shipmentType));
        setTriangleHeader((h) => ({
          ...h,
          ...header,
          shipmentType: normalizedLoadType,
          loadType: normalizedLoadType,
          shipmentType2: normalizedShipmentType2,
          dateOfIssue: normalizeDateInput(header.dateOfIssue || h.dateOfIssue),
          quotationEffective: normalizeDateInput(header.quotationEffective || h.quotationEffective),
          quotationValid: normalizeDateInput(header.quotationValid || h.quotationValid),
          quotationNo: header.quotationNo || h.quotationNo,
          quotationStatus: header.quotationStatus || h.quotationStatus,
          rejectionReason: header.rejectionReason || "",
        }));
        setOceanRows(
          data.triangleOceanFreight?.rows?.length
            ? data.triangleOceanFreight.rows
            : [{ ...emptyOceanRow }],
        );
        setLocalRows(
          data.triangleLocalCharge?.rows?.length
            ? data.triangleLocalCharge.rows
            : [{ ...emptyChargeRow }],
        );
        setCustomsRows(
          data.triangleCustomsClearance?.rows?.length
            ? data.triangleCustomsClearance.rows
            : [{ ...emptyChargeRow }],
        );
        setTransportRows(
          data.triangleTransportCharge?.rows?.length
            ? data.triangleTransportCharge.rows.map((row) =>
                normalizeTransportRow(row),
              )
            : [{ ...emptyTransportRow }],
        );
        setOtherRows(
          data.triangleOthersCharge?.rows?.length
            ? data.triangleOthersCharge.rows
            : [{ ...emptyChargeRow }],
        );
        setRemarksOceanFreight(data.triangleOceanFreight?.remarks || "");
        setRemarksLocalCharge(data.triangleLocalCharge?.remarks || "");
        setRemarksCustomsCharge(data.triangleTransportCharge?.notes || "");
        setRemarksOthersCharge(data.triangleOthersCharge?.remarks || "");
        setCreditTermDays(data.creditTermDays ?? 30);
        setFooterRemark(data.footerRemark || "");
        setSignatureProposed(data.signatureProposed || { name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
        setSignatureApproved(data.signatureApproved || { name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
      } catch (err) {
        setFail(err.message || "Failed to load quotation");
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
    if (isEdit || inquiryPrefillRef.current) return;
    const inquiry = location.state?.inquiry;
    if (!inquiry) return;
    inquiryPrefillRef.current = true;
    const inquiryNo =
      inquiry.inqNo || inquiry.inquiryNo || inquiry.inq_no || "";
    const customerName = inquiry.customerName || inquiry.cus_name || "";
    if (customerName) {
      setTriangleHeader((prev) =>
        prev.customerName?.trim()
          ? prev
          : { ...prev, customerName },
      );
    }
    if (inquiryNo) {
      setOceanRows((rows) =>
        rows.map((row) =>
          row.inquiryNo ? row : { ...row, inquiryNo },
        ),
      );
    }
  }, [isEdit, location.state]);

  useEffect(() => {
    const nextEffective = triangleHeader.quotationEffective || "";
    const nextValid = triangleHeader.quotationValid || "";
    setOceanRows((rows) =>
      rows.map((row) => ({
        ...row,
        effectiveRate: nextEffective,
        validityRate: nextValid,
      })),
    );
  }, [triangleHeader.quotationEffective, triangleHeader.quotationValid]);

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

        if (!needsCompany && !needsName && !needsPhone && !needsOffice && !needsExt) {
          return;
        }

        let profile = null;
        if (needsName || needsPhone || needsOffice || needsExt) {
          const { getToken } = await import("../auth");
          const { getProfile } = await import("../api");
          const token = getToken();
          if (token) {
            profile = await getProfile(token);
          }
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
        // ignore profile fetch failures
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
    const nextName = buildAttentionDisplayName(triangleHeader);
    if (!nextName) return;
    setSignatureApproved((prev) =>
      prev.name === nextName ? prev : { ...prev, name: nextName },
    );
  }, [
    triangleHeader.attentionTitle,
    triangleHeader.attentionSurname,
    triangleHeader.attentionName,
    triangleHeader.attentionNickname,
  ]);

  useEffect(() => {
    const nextPhone = triangleHeader.phoneNumber || "";
    const nextOffice = triangleHeader.officeNumber || "";
    const nextExt = triangleHeader.ext || "";
    const nextCompany = triangleHeader.consignedShipmentBy || "";
    setSignatureApproved((prev) => {
      const next = { ...prev };
      let changed = false;
      if (
        !approvedTouchedRef.current.company &&
        String(nextCompany).trim() &&
        prev.company !== nextCompany
      ) {
        next.company = nextCompany;
        changed = true;
      }
      if (
        !approvedTouchedRef.current.phoneNo &&
        String(nextPhone).trim() &&
        prev.phoneNo !== nextPhone
      ) {
        next.phoneNo = nextPhone;
        changed = true;
      }
      if (
        !approvedTouchedRef.current.officeNo &&
        String(nextOffice).trim() &&
        prev.officeNo !== nextOffice
      ) {
        next.officeNo = nextOffice;
        changed = true;
      }
      if (
        !approvedTouchedRef.current.ext &&
        String(nextExt).trim() &&
        prev.ext !== nextExt
      ) {
        next.ext = nextExt;
        changed = true;
      }
      return changed ? next : prev;
    });
  }, [
    triangleHeader.phoneNumber,
    triangleHeader.officeNumber,
    triangleHeader.ext,
    triangleHeader.consignedShipmentBy,
  ]);

  // Helper functions
  function addRow(setter, emptyRow) {
    setter((rows) => [...rows, { ...emptyRow }]);
  }

  function removeRow(setter, idx) {
    setter((rows) =>
      rows.length > 1 ? rows.filter((_, i) => i !== idx) : rows,
    );
  }

  function updateCell(setter, idx, field, value) {
    setter((rows) =>
      rows.map((row, i) => (i === idx ? { ...row, [field]: value } : row)),
    );
  }

  function normalizePositiveNumberInput(value) {
    const strVal = String(value ?? "");
    let normalized = "";
    let seenDot = false;
    for (const ch of strVal) {
      if (ch >= "0" && ch <= "9") {
        normalized += ch;
      } else if (ch === "." && !seenDot) {
        normalized += ch;
        seenDot = true;
      }
    }
    return normalized;
  }

  function normalizePositiveIntegerInput(value) {
    return String(value ?? "").replace(/\D+/g, "");
  }

  function normalizeSeaportQuery(value) {
    return String(value || "").trim().toUpperCase();
  }

  function extractSeaportQuery(value) {
    const raw = String(value || "");
    const base = raw.split(" - ")[0];
    return normalizeSeaportQuery(base);
  }

  function formatSeaportLabel(port) {
    const code = String(port?.portCode || "").trim();
    const name = String(port?.portName || "").trim();
    if (!code) return "";
    return name ? `${code} - (${name})` : code;
  }

  async function loadSeaportOptions(value) {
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
      const inflight = seaportInflightRef.current.get(query);
      const list = await inflight;
      if (seaportQueryRef.current === query) {
        setSeaportOptions(list);
      }
      return list;
    }
    const request = (async () => {
      try {
        const { getSeaportByCode } = await import("../api");
        const data = await getSeaportByCode(query);
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      } finally {
        seaportInflightRef.current.delete(query);
      }
    })();
    seaportInflightRef.current.set(query, request);
    const list = await request;
    seaportCacheRef.current.set(query, list);
    if (seaportQueryRef.current === query) {
      setSeaportOptions(list);
    }
    return list;
  }

  function findSeaportByCode(code, options = seaportOptions) {
    const normalized = normalizeSeaportQuery(code);
    if (!normalized) return null;
    return (
      options.find(
        (port) => String(port?.portCode || "").toUpperCase() === normalized,
      ) || null
    );
  }

  async function resolveSeaport(code) {
    const normalized = normalizeSeaportQuery(code);
    if (!normalized) return null;
    if (seaportCacheRef.current.has(normalized)) {
      const cached = seaportCacheRef.current.get(normalized);
      return findSeaportByCode(normalized, cached) || cached[0] || null;
    }
    const list = await loadSeaportOptions(normalized);
    return findSeaportByCode(normalized, list) || list[0] || null;
  }

  async function handlePortCodeBlur(rowIndex, field, value) {
    const normalized = extractSeaportQuery(value);
    const nameField =
      field === "originPortCode" ? "originPortName" : "destinationPortName";
    if (!normalized) {
      updateCell(setOceanRows, rowIndex, nameField, "");
      return;
    }
    const port = await resolveSeaport(normalized);
    if (!port) return;
    updateCell(setOceanRows, rowIndex, field, port.portCode || normalized);
    updateCell(setOceanRows, rowIndex, nameField, port.portName || "");
  }

  async function handlePortLabelBlur(rowIndex, field, value) {
    const normalized = extractSeaportQuery(value);
    if (!normalized) return;
    const port = await resolveSeaport(normalized);
    if (!port) return;
    updateCell(setOceanRows, rowIndex, field, formatSeaportLabel(port));
  }

  function handleSeaportInputChange(value) {
    void loadSeaportOptions(value);
  }

  const formatShippingLineOptionLabel = (line) => {
    const code = String(line?.ShippinglineCode || "").trim();
    const name = String(line?.ShippinglineName || "").trim();
    if (!code && !name) return "";
    if (!name) return code;
    return `${code} - ${name}`;
  };

  const formatShippingLineValue = (line) => {
    const code = String(line?.ShippinglineCode || "").trim();
    const name = String(line?.ShippinglineName || "").trim();
    if (!code && !name) return "";
    if (!name) return code;
    return `${code} - (${name})`;
  };

  const extractShippingLineCode = (value) => {
    const raw = String(value || "");
    return raw.split("-")[0].trim();
  };

  const findShippingLineByCode = (code) => {
    const normalized = extractShippingLineCode(code).toLowerCase();
    if (!normalized) return null;
    return (
      (carrierData || []).find(
        (item) =>
          String(item?.ShippinglineCode || "").toLowerCase() === normalized,
      ) || null
    );
  };

  const applyShippingLineSelection = (value) => {
    const match = findShippingLineByCode(value);
    return match ? formatShippingLineValue(match) : value;
  };

  const handleShippingLineInput = (value) => {
    const codePart = extractShippingLineCode(value);
    if (codePart.length < 1) {
      setShippingLineOptions([]);
      return;
    }
    const lower = codePart.toLowerCase();
    const matches = (carrierData || [])
      .filter((item) =>
        String(item?.ShippinglineCode || "").toLowerCase().startsWith(lower),
      )
      .slice(0, 50)
      .map((item) => {
        const label = formatShippingLineOptionLabel(item);
        return { value: label, label };
      })
      .filter((item) => item.value);
    setShippingLineOptions(matches);
  };

  function normalizeLocationQuery(value) {
    return String(value || "").trim();
  }

  function extractLocationQuery(value) {
    const raw = normalizeLocationQuery(value);
    if (!raw) return "";
    const commaSplit = raw.split(",")[0];
    const parenSplit = commaSplit.split("(")[0];
    return parenSplit.trim();
  }

  function formatLocationLabel(location) {
    const name = String(location?.name || location?.nameWoDiacritics || "").trim();
    const country = String(location?.countryCode || "").trim();
    if (!name) return "";
    return country ? `${name}, ${country}` : name;
  }

  async function loadLocationOptions(value) {
    const query = extractLocationQuery(value);
    const normalized = query.toLowerCase();
    locationQueryRef.current = normalized;
    if (!normalized || normalized.length < 3) {
      setLocationOptions([]);
      return [];
    }
    if (locationCacheRef.current.has(normalized)) {
      const cached = locationCacheRef.current.get(normalized);
      setLocationOptions(cached);
      return cached;
    }
    if (locationInflightRef.current.has(normalized)) {
      const inflight = locationInflightRef.current.get(normalized);
      const list = await inflight;
      if (locationQueryRef.current === normalized) {
        setLocationOptions(list);
      }
      return list;
    }
    const request = (async () => {
      try {
        const res = await fetch(
          `${LOCATION_API_URL}/${encodeURIComponent(normalized)}`,
          {
            headers: { "X-Api-Key": LOCATION_API_KEY },
          },
        );
        if (!res.ok) return [];
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      } finally {
        locationInflightRef.current.delete(normalized);
      }
    })();
    locationInflightRef.current.set(normalized, request);
    const list = await request;
    locationCacheRef.current.set(normalized, list);
    if (locationQueryRef.current === normalized) {
      setLocationOptions(list);
    }
    return list;
  }

  function findLocationByName(value, options = locationOptions) {
    const normalized = extractLocationQuery(value).toLowerCase();
    if (!normalized) return null;
    return (
      options.find((location) => {
        const name = String(location?.name || "").trim().toLowerCase();
        const nameNoDia = String(location?.nameWoDiacritics || "")
          .trim()
          .toLowerCase();
        return name === normalized || nameNoDia === normalized;
      }) || null
    );
  }

  function handleLocationInputChange(setter, rowIndex, field, value) {
    const match = findLocationByName(value);
    const nextValue = match ? formatLocationLabel(match) : value;
    updateCell(setter, rowIndex, field, nextValue);
    void loadLocationOptions(value);
  }

  function handleLocationBlur(setter, rowIndex, field, value) {
    const match = findLocationByName(value);
    if (!match) return;
    updateCell(setter, rowIndex, field, formatLocationLabel(match));
  }

  function normalizeChargeCodeQuery(value) {
    return String(value || "").trim().toUpperCase();
  }

  function filterChargeCodeList(list, query) {
    const normalized = normalizeChargeCodeQuery(query);
    if (!normalized) return [];
    return list.filter((item) =>
      String(item?.itemCode || "")
        .toUpperCase()
        .startsWith(normalized),
    );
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
      if (chargeCodeQueryRef.current === query) {
        setChargeCodeOptions(list);
      }
      return list;
    }
    const request = (async () => {
      try {
        const res = await fetch(
          `${CHARGE_CODE_API_URL}/${encodeURIComponent(query)}`,
          {
            headers: { "X-Api-Key": CHARGE_CODE_API_KEY },
          },
        );
        if (!res.ok) return [];
        const data = await res.json();
        const list = Array.isArray(data) ? data : [];
        return filterChargeCodeList(list, query);
      } catch {
        return [];
      } finally {
        chargeCodeInflightRef.current.delete(query);
      }
    })();
    chargeCodeInflightRef.current.set(query, request);
    const filtered = await request;
    chargeCodeCacheRef.current.set(query, filtered);
    if (chargeCodeQueryRef.current === query) {
      setChargeCodeOptions(filtered);
    }
    return filtered;
  }

  function findChargeCodeByCode(code, options = chargeCodeOptions) {
    const normalized = normalizeChargeCodeQuery(code);
    if (!normalized) return null;
    return (
      options.find(
        (item) =>
          String(item?.itemCode || "").toUpperCase() === normalized,
      ) || null
    );
  }

  function handleChargeCodeInputChange(
    setter,
    rowIndex,
    codeField,
    nameField,
    value,
  ) {
    const normalized = normalizeChargeCodeQuery(value);
    updateCell(setter, rowIndex, codeField, normalized);
    void loadChargeCodeOptions(normalized);
    const match = findChargeCodeByCode(normalized);
    if (match?.itemDescription) {
      updateCell(setter, rowIndex, nameField, match.itemDescription);
    }
  }

  async function handleChargeCodeBlur(
    setter,
    rowIndex,
    codeField,
    nameField,
    value,
  ) {
    const normalized = normalizeChargeCodeQuery(value);
    if (!normalized) return;
    let match = findChargeCodeByCode(normalized);
    if (!match) {
      const list = await loadChargeCodeOptions(normalized);
      match = findChargeCodeByCode(normalized, list);
    }
    if (!match) return;
    updateCell(setter, rowIndex, codeField, match.itemCode || normalized);
    if (match.itemDescription) {
      updateCell(setter, rowIndex, nameField, match.itemDescription);
    }
  }

  function updateRate(setter, idx, key, value) {
    const normalized = ["20", "40", "45", "LCL"].includes(String(key))
      ? normalizePositiveNumberInput(value)
      : value;
    setter((rows) =>
      rows.map((row, i) =>
        i === idx ? { ...row, rates: { ...row.rates, [key]: normalized } } : row,
      ),
    );
  }

  function parseNumber(val) {
    if (val === null || val === undefined || val === "") return undefined;
    const n = Number(val);
    return isNaN(n) ? undefined : n;
  }

  const HEADER_REQUIRED_FIELDS = [
    "dateOfIssue",
    "timeOfIssue",
    "quotationStatus",
    "quotationEffective",
    "quotationValid",
    "incoterm",
    "shipmentType",
    "shipmentType2",
    "customerName",
  ];

  function validateHeader(header) {
    const errs = {};
    HEADER_REQUIRED_FIELDS.forEach((field) => {
      if (
        !header[field] ||
        (typeof header[field] === "string" && header[field].trim() === "")
      ) {
        errs[field] = "Required";
      }
    });
    return errs;
  }

  function scrollToFirstError(errs) {
    const firstField = HEADER_REQUIRED_FIELDS.find((field) => errs[field]);
    if (!firstField) return;
    const el = document.querySelector(`[data-field="${firstField}"]`);
    if (el?.scrollIntoView) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    if (el?.focus) {
      el.focus({ preventScroll: true });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setFail("");

    const headerForSubmitRaw = isEdit
      ? {
          ...triangleHeader,
          quotationStatus: "Pending",
          rejectionReason: "",
        }
      : triangleHeader;
    const normalizedLoadType =
      getNormalizedLoadType(headerForSubmitRaw.loadType) ||
      getNormalizedLoadType(headerForSubmitRaw.shipmentType);
    const normalizedShipmentType2 =
      getNormalizedLegacyShipmentType(headerForSubmitRaw.shipmentType2) ||
      getNormalizedLegacyShipmentType(headerForSubmitRaw.shipmentType);
    const headerForSubmit = {
      ...headerForSubmitRaw,
      shipmentType: normalizedLoadType,
      loadType: normalizedLoadType,
      shipmentType2: normalizedShipmentType2,
    };

    const headerErrs = validateHeader(headerForSubmit);
    setErrors(headerErrs);
    if (Object.keys(headerErrs).length > 0) {
      setLoading(false);
      requestAnimationFrame(() => scrollToFirstError(headerErrs));
      return;
    }

    // Compose payload for backend
    const payload = {
      type: "SeaTriangle",
      triangleHeader: headerForSubmit,
      triangleOceanFreight: {
        rows: oceanRows.map((row) => ({
          ...row,
          rates: {
            20: parseNumber(row.rates[20]),
            40: parseNumber(row.rates[40]),
            45: parseNumber(row.rates[45]),
            LCL: parseNumber(row.rates.LCL),
          },
          freetimeDEM: parseNumber(row.freetimeDEM),
          freetimeDET: parseNumber(row.freetimeDET),
        })),
        remarks: remarksOceanFreight,
      },
      triangleLocalCharge: {
        rows: localRows.map((row) => ({
          ...row,
          rates: {
            20: parseNumber(row.rates[20]),
            40: parseNumber(row.rates[40]),
            45: parseNumber(row.rates[45]),
            LCL: parseNumber(row.rates.LCL),
          },
        })),
        remarks: remarksLocalCharge,
      },
      triangleCustomsClearance: {
        rows: customsRows.map((row) => ({
          ...row,
          rates: {
            20: parseNumber(row.rates[20]),
            40: parseNumber(row.rates[40]),
            45: parseNumber(row.rates[45]),
            LCL: parseNumber(row.rates.LCL),
          },
        })),
      },
      triangleTransportCharge: {
        rows: transportRows.map((row) => ({
          ...row,
          wheels4: parseNumber(row.wheels4),
          wheels4Quantity: parseNumber(row.wheels4Quantity),
          wheels6: parseNumber(row.wheels6),
          wheels6Quantity: parseNumber(row.wheels6Quantity),
          wheels10: parseNumber(row.wheels10),
          wheels10Quantity: parseNumber(row.wheels10Quantity),
          trailer20: parseNumber(row.trailer20),
          trailer20Quantity: parseNumber(row.trailer20Quantity),
          trailer40: parseNumber(row.trailer40),
          trailer40Quantity: parseNumber(row.trailer40Quantity),
        })),
        notes: remarksCustomsCharge,
      },
      triangleOthersCharge: {
        rows: otherRows.map((row) => ({
          ...row,
          rates: {
            20: parseNumber(row.rates[20]),
            40: parseNumber(row.rates[40]),
            45: parseNumber(row.rates[45]),
            LCL: parseNumber(row.rates.LCL),
          },
        })),
      },
      creditTermDays: parseNumber(creditTermDays),
      footerRemark,
      signatureProposed,
      signatureApproved,
    };

    try {
      const { getToken } = await import("../auth");
      const { getProfile } = await import("../api");
      const token = getToken();
      // Decode JWT to get user id
      let owner = undefined;
      let userTeam = undefined;
      if (token) {
        try {
          const base64Url = token.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          }).join(''));
          const payloadObj = JSON.parse(jsonPayload);
          owner = payloadObj.id || payloadObj._id || payloadObj.userId || payloadObj.sub;
        } catch (e) {
          // fallback: owner remains undefined
        }
        try {
          const profile = await getProfile(token);
          userTeam = profile?.userTeam;
        } catch (e) {
          // fallback: userTeam remains undefined
        }
      }
      const payloadWithOwner = {
        ...payload,
        ...(owner ? { owner } : {}),
        ...(userTeam ? { userTeam } : {}),
      };
      const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
      const endpoint = isEdit
        ? `${API_URL}/api/quotations/triangle/${id}`
        : `${API_URL}/api/sea-triangle-quotations`;
      const res = await fetch(endpoint, {
        method: isEdit ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify(payloadWithOwner),
      });
      if (!res.ok) {
        let msg = "Failed to save quotation";
        try {
          const data = await res.json();
          msg = data.error || data.errors?.join(", ") || msg;
        } catch {}
        throw new Error(msg);
      }
      await res.json();
      setSuccess(isEdit ? "Sea Triangle Quotation updated successfully!" : "Sea Triangle Quotation created successfully!");
      Modal.success({
        title: isEdit ? "Quotation Updated" : "Quotation Created",
        content: isEdit
          ? "Sea Triangle Quotation updated and submitted for approval."
          : "Sea Triangle Quotation created successfully!",
        okText: "Ok",
        cancelText: "Close",
        className: "custom-success-modal",
        onOk: () => {
          setSuccess("");
          if (isEdit) {
            navigate("/quotations");
          } else {
            window.location.reload();
          }
        },
        onCancel: () => setSuccess(""),
      });
      // Add custom style for Modal ok button
      const modalStyle = document.createElement("style");
      modalStyle.innerHTML = `
    .custom-success-modal .ant-btn-primary {
      background: #005BAC !important;
      color: #fff !important;
      border-color: #005BAC !important;
    }
    `;
      document.head.appendChild(modalStyle);
    } catch (err) {
      setFail(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="wice-quotation-form"
      style={{
        background: "linear-gradient(180deg, #F8FBFF 0%, #EEF5FB 100%)",
        minHeight: "100vh",
        fontFamily: FONT_FAMILY,
        padding: "24px 16px 48px",
      }}
    >
      <style>
        {`
          @keyframes wice-spin {
            to {
              transform: rotate(360deg);
            }
          }

          .wice-quotation-shell {
            max-width: 1500px !important;
            margin: 0 auto !important;
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }

          .wice-quotation-title {
            margin: 0 0 24px !important;
            color: ${WICE_COLORS.primary} !important;
            font-size: 30px !important;
            font-weight: 800 !important;
            letter-spacing: 0.02em !important;
            text-align: left !important;
          }

          .wice-import-section {
            background: linear-gradient(180deg, #ffffff 0%, #fbfdff 100%) !important;
            border: 1px solid #D8E2EE !important;
            border-radius: 20px !important;
            box-shadow: 0 18px 40px rgba(0, 61, 112, 0.08) !important;
            margin-bottom: 28px !important;
            overflow: hidden !important;
          }

          .wice-table-shell {
            overflow-x: auto !important;
            border: 1px solid #D8E2EE !important;
            border-radius: 18px !important;
            background: #fff !important;
            box-shadow: 0 8px 24px rgba(0, 61, 112, 0.05) !important;
          }

          .wice-quotation-form label {
            color: #1F2A37 !important;
            font-size: 12px !important;
            font-weight: 700 !important;
            letter-spacing: 0.08em !important;
            text-transform: uppercase !important;
            margin-bottom: 8px !important;
          }

          .wice-quotation-form input:not([type="checkbox"]):not([type="radio"]),
          .wice-quotation-form select,
          .wice-quotation-form textarea {
            border-radius: 12px !important;
            border: 1px solid rgba(0, 91, 172, 0.12) !important;
            background: linear-gradient(180deg, rgba(244, 248, 251, 0.72) 0%, #ffffff 100%) !important;
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 1px 2px rgba(15, 23, 42, 0.04) !important;
            color: #1F2A37 !important;
            font-size: 14px !important;
            transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease !important;
          }

          .wice-quotation-form input[readonly] {
            background: linear-gradient(180deg, #f4f8fb 0%, #eef5fb 100%) !important;
            color: #667085 !important;
          }

          .wice-quotation-form input:not([readonly]):focus,
          .wice-quotation-form select:focus,
          .wice-quotation-form textarea:focus {
            outline: none !important;
            border-color: ${WICE_COLORS.secondary} !important;
            box-shadow: 0 0 0 4px rgba(0, 91, 172, 0.14) !important;
          }

          .wice-quotation-form thead tr {
            background: #EEF5FB !important;
          }

          .wice-quotation-form th {
            color: ${WICE_COLORS.primary} !important;
            font-size: 12px !important;
            font-weight: 700 !important;
            letter-spacing: 0.01em !important;
            text-transform: none !important;
          }

          .wice-add-row-button {
            background: linear-gradient(135deg, ${WICE_COLORS.primary} 0%, ${WICE_COLORS.secondary} 100%) !important;
            color: #ffffff !important;
            border: none !important;
            border-radius: 12px !important;
            box-shadow: 0 12px 28px rgba(0, 91, 172, 0.18) !important;
          }

          .wice-submit-row {
            text-align: left !important;
          }

          .wice-submit-button {
            border: none !important;
            border-radius: 14px !important;
            box-shadow: 0 14px 32px rgba(0, 91, 172, 0.24) !important;
            min-width: 220px !important;
            letter-spacing: 0.04em !important;
          }

          @media (max-width: 960px) {
            .wice-quotation-shell {
              max-width: 100% !important;
            }

            .wice-quotation-title {
              font-size: 26px !important;
            }

            .wice-quotation-form [style*="grid-template-columns: 1fr 1fr"] {
              grid-template-columns: 1fr !important;
            }
          }
        `}
      </style>
      <div
        className="wice-quotation-shell"
        style={{
          maxWidth: 1500,
          margin: "0 auto",
          background: "transparent",
          borderRadius: 0,
          boxShadow: "none",
          padding: 0,
          border: "none",
        }}
      >
        <h1
          className="wice-quotation-title"
          style={{
            color: WICE_COLORS.primary,
            fontWeight: 800,
            fontSize: 30,
            marginBottom: 24,
            letterSpacing: 0.2,
            textAlign: "left",
            fontFamily: FONT_FAMILY,
          }}
        >
          {isEdit ? "SEA Triangle Form" : "SEA Triangle Form"}
        </h1>
        <datalist id={SEAPORT_DATALIST_ID}>
          {seaportOptions.map((port) => (
            <option
              key={`${port.portCode || "port"}-${port.portName || ""}`}
              value={port.portCode || ""}
              label={port.portCode || ""}
            />
          ))}
        </datalist>
        <datalist id={SHIPPING_LINE_DATALIST_ID}>
          {shippingLineOptions.map((line) => (
            <option
              key={line.value}
              value={line.value}
              label={line.label || line.value}
            />
          ))}
        </datalist>
        <datalist id={LOCATION_DATALIST_ID}>
          {locationOptions.map((location) => {
            const value = formatLocationLabel(location);
            if (!value) return null;
            return (
              <option
                key={`${location.locationCode || location.name || "loc"}-${location.countryCode || ""}`}
                value={value}
                label={location.name || ""}
              />
            );
          })}
        </datalist>
        <datalist id={CHARGE_CODE_DATALIST_ID}>
          {chargeCodeOptions.map((item) => {
            const code = String(item?.itemCode || "").trim();
            if (!code) return null;
            const description = String(item?.itemDescription || "").trim();
            const label = description ? `${code} - ${description}` : code;
            return (
              <option
                key={`${code}-${description}`}
                value={code}
                label={label}
              />
            );
          })}
        </datalist>

        {fail && (
          <div
            style={{
              background: `${WICE_COLORS.error}15`,
              border: `1px solid ${WICE_COLORS.error}`,
              color: WICE_COLORS.error,
              padding: "12px 16px",
              borderRadius: 8,
              marginBottom: 24,
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            {fail}
          </div>
        )}

        {triangleHeader.rejectionReason && (
          <div
            style={{
              background: "#FFF4F4",
              border: "1px solid #F5C2C7",
              color: "#B42318",
              padding: "12px 16px",
              borderRadius: 8,
              marginBottom: 24,
              fontWeight: 500,
            }}
          >
            <span style={{ fontWeight: 700 }}>Revision Required:</span>{" "}
            {triangleHeader.rejectionReason}
          </div>
        )}

        {/* Success notification handled by Modal.success */}

        <form onSubmit={handleSubmit}>
          <SectionCard title="Quotation Details">
            <div style={{ display: "grid", gap: 18 }}>
              <SubsectionCard
                title="Document Setup"
                description="Core quotation metadata and commercial flags."
              >
                <FieldShell label="Date of Issue" required error={errors.dateOfIssue}>
                  <FieldControl
                    as="input"
                    type="date"
                    value={triangleHeader.dateOfIssue}
                    readOnly
                    data-field="dateOfIssue"
                    hasError={Boolean(errors.dateOfIssue)}
                    preview={triangleHeader.dateOfIssue}
                  />
                </FieldShell>
                <FieldShell label="Time of Issue" required error={errors.timeOfIssue}>
                  <FieldControl
                    as="input"
                    value={triangleHeader.timeOfIssue}
                    readOnly
                    data-field="timeOfIssue"
                    hasError={Boolean(errors.timeOfIssue)}
                    preview={triangleHeader.timeOfIssue}
                  />
                </FieldShell>
                <FieldShell label="Quotation No." error={errors.quotationNo}>
                  <FieldControl
                    as="input"
                    value={triangleHeader.quotationNo}
                    readOnly
                    data-field="quotationNo"
                    hasError={Boolean(errors.quotationNo)}
                    preview={triangleHeader.quotationNo}
                  />
                </FieldShell>
                <FieldShell label="Revision No." error={errors.subQuotationNo}>
                  <FieldControl
                    as="input"
                    value={triangleHeader.subQuotationNo}
                    readOnly
                    data-field="subQuotationNo"
                    hasError={Boolean(errors.subQuotationNo)}
                    preview={triangleHeader.subQuotationNo}
                  />
                </FieldShell>
                <FieldShell
                  label="Quotation Status"
                  required
                  error={errors.quotationStatus}
                >
                  <FieldControl
                    as="select"
                    value={triangleHeader.quotationStatus}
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
                  required
                  error={errors.quotationEffective}
                >
                  <FieldControl
                    as="input"
                    type="date"
                    value={triangleHeader.quotationEffective}
                    onChange={(event) =>
                      setHeaderField("quotationEffective", event.target.value)
                    }
                    data-field="quotationEffective"
                    hasError={Boolean(errors.quotationEffective)}
                  />
                </FieldShell>
                <FieldShell
                  label="Quotation Valid"
                  required
                  error={errors.quotationValid}
                >
                  <FieldControl
                    as="input"
                    type="date"
                    value={triangleHeader.quotationValid}
                    onChange={(event) =>
                      setHeaderField("quotationValid", event.target.value)
                    }
                    data-field="quotationValid"
                    hasError={Boolean(errors.quotationValid)}
                  />
                </FieldShell>
                <FieldShell label="Incoterm" required error={errors.incoterm}>
                  <FieldControl
                    as="select"
                    value={triangleHeader.incoterm}
                    onChange={(event) =>
                      setHeaderField("incoterm", event.target.value)
                    }
                    data-field="incoterm"
                    hasError={Boolean(errors.incoterm)}
                  >
                    <option value="">Select</option>
                    {INCOTERM_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </FieldControl>
                </FieldShell>
                <FieldShell
                  label="Load Type"
                  required
                  error={errors.shipmentType}
                >
                  <FieldControl
                    as="select"
                    value={triangleHeader.shipmentType}
                    onChange={(event) =>
                      setTriangleHeader((prev) => ({
                        ...prev,
                        shipmentType: event.target.value,
                        loadType: event.target.value,
                      }))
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
                <FieldShell
                  label="Shipment Type"
                  required
                  error={errors.shipmentType2}
                >
                  <FieldControl
                    as="select"
                    value={triangleHeader.shipmentType2 || ""}
                    onChange={(event) =>
                      setHeaderField("shipmentType2", event.target.value)
                    }
                    data-field="shipmentType2"
                    hasError={Boolean(errors.shipmentType2)}
                  >
                    <option value="">Select</option>
                    {SEA_SHIPMENT_TYPE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </FieldControl>
                </FieldShell>
              </SubsectionCard>

              <SubsectionCard
                title="Customer Setup"
                description="Customer master data and vertical details with Rate Runner lookups."
              >
                <FieldShell label="Customer" required error={errors.customerName}>
                  <FieldControl
                    as="input"
                    value={triangleHeader.customerName}
                    readOnly
                    data-field="customerName"
                    hasError={Boolean(errors.customerName)}
                    preview={triangleHeader.customerName}
                  />
                </FieldShell>
                <FieldShell
                  label="Consigned Shipment By"
                  loading={
                    rrCustomersLoading &&
                    Boolean(String(triangleHeader.consignedShipmentBy || "").trim())
                  }
                  hint="Rate Runner"
                >
                  <FieldControl
                    as="input"
                    list={RR_CUSTOMER_DATALIST_ID}
                    value={triangleHeader.consignedShipmentBy}
                    onChange={handleConsignedCustomerChange}
                    loading={
                      rrCustomersLoading &&
                      Boolean(String(triangleHeader.consignedShipmentBy || "").trim())
                    }
                    placeholder={
                      rrCustomersLoading ? "Loading customers..." : "Select customer"
                    }
                  />
                </FieldShell>
                <FieldShell
                  label="Actual Customer"
                  loading={
                    rrCustomersLoading &&
                    Boolean(String(triangleHeader.actualCustomer || "").trim())
                  }
                  hint="Rate Runner"
                >
                  <FieldControl
                    as="input"
                    list={RR_CUSTOMER_DATALIST_ID}
                    value={triangleHeader.actualCustomer}
                    onChange={handleActualCustomerChange}
                    loading={
                      rrCustomersLoading &&
                      Boolean(String(triangleHeader.actualCustomer || "").trim())
                    }
                    placeholder={
                      rrCustomersLoading ? "Loading customers..." : "Select customer"
                    }
                  />
                </FieldShell>
                <FieldShell label="Vertical Customer">
                  <FieldControl
                    as="input"
                    value={triangleHeader.verticalCustomer}
                    readOnly
                    preview={triangleHeader.verticalCustomer}
                  />
                </FieldShell>
                <FieldShell label="Vertical Consigned">
                  <FieldControl
                    as="input"
                    value={triangleHeader.verticalConsigned}
                    readOnly
                    preview={triangleHeader.verticalConsigned}
                  />
                </FieldShell>
                <FieldShell label="Vertical Actual">
                  <FieldControl
                    as="input"
                    value={triangleHeader.verticalActual}
                    readOnly
                    preview={triangleHeader.verticalActual}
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
                  title={buildPreviewTitle(
                    buildAttentionDisplayName(triangleHeader),
                    "Attention Preview",
                  )}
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
                    {buildAttentionDisplayName(triangleHeader) ||
                      "No attention details yet"}
                  </div>
                </div>
                <FieldShell label="Attention Title">
                  <FieldControl
                    as="input"
                    value={triangleHeader.attentionTitle}
                    onChange={(event) =>
                      setHeaderField("attentionTitle", event.target.value)
                    }
                  />
                </FieldShell>
                <FieldShell
                  label="Attention Name"
                  loading={
                    rrContactsLoading &&
                    Boolean(triangleHeader.consignedShipmentById)
                  }
                  hint={
                    triangleHeader.consignedShipmentById
                      ? "Rate Runner contact"
                      : "Pick consigned customer first"
                  }
                >
                  <FieldControl
                    as="input"
                    list={RR_CONTACT_DATALIST_ID}
                    value={triangleHeader.attentionName}
                    onChange={handleAttentionNameChange}
                    loading={
                      rrContactsLoading &&
                      Boolean(triangleHeader.consignedShipmentById)
                    }
                    disabled={
                      rrContactsLoading || !triangleHeader.consignedShipmentById
                    }
                    placeholder={
                      rrContactsLoading
                        ? "Loading contacts..."
                        : triangleHeader.consignedShipmentById
                          ? "Select contact"
                          : "Select consigned customer first"
                    }
                  />
                </FieldShell>
                <FieldShell label="Attention Surname">
                  <FieldControl
                    as="input"
                    value={triangleHeader.attentionSurname}
                    onChange={(event) =>
                      setHeaderField("attentionSurname", event.target.value)
                    }
                  />
                </FieldShell>
                <FieldShell label="Attention Nickname">
                  <FieldControl
                    as="input"
                    value={triangleHeader.attentionNickname}
                    onChange={(event) =>
                      setHeaderField("attentionNickname", event.target.value)
                    }
                  />
                </FieldShell>
                <FieldShell label="Phone Number">
                  <FieldControl
                    as="input"
                    value={triangleHeader.phoneNumber}
                    onChange={(event) =>
                      setHeaderField("phoneNumber", event.target.value)
                    }
                  />
                </FieldShell>
                <FieldShell label="Office Number">
                  <FieldControl
                    as="input"
                    value={triangleHeader.officeNumber}
                    onChange={(event) =>
                      setHeaderField("officeNumber", event.target.value)
                    }
                  />
                </FieldShell>
                <FieldShell label="Ext">
                  <FieldControl
                    as="input"
                    value={triangleHeader.ext}
                    onChange={(event) =>
                      setHeaderField("ext", event.target.value)
                    }
                  />
                </FieldShell>
              </SubsectionCard>
            </div>
          </SectionCard>

          {/* Header Section */}
          <div
            className="wice-import-section"
            style={{
              display: "none",
              background: "linear-gradient(135deg, #F4F8FB 0%, #E8F0F8 100%)",
              border: `1px solid ${WICE_COLORS.border}`,
              borderRadius: 12,
              padding: 24,
              marginBottom: 32,
            }}
          >
            <h3
              style={{
                color: WICE_COLORS.primary,
                fontWeight: 600,
                fontSize: 18,
                marginBottom: 16,
                borderBottom: `2px solid ${WICE_COLORS.secondary}`,
                paddingBottom: 8,
              }}
            >
              Quotation Details
            </h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 24,
              }}
            >
              {/* Left Column */}
              <div>
                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Date of Issue *
                  </label>
                  <input
                    type="date"
                    value={triangleHeader.dateOfIssue}
                    readOnly
                    data-field="dateOfIssue"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${errors.dateOfIssue ? WICE_COLORS.error : WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#F5F7FA",
                      color: WICE_COLORS.text,
                      boxShadow: errors.dateOfIssue ? "0 0 0 2px rgba(229, 57, 53, 0.15)" : "none",
                    }}
                  />
                  {errors.dateOfIssue && (
                    <span
                      style={{
                        color: WICE_COLORS.error,
                        fontSize: 12,
                        marginTop: 4,
                        display: "block",
                      }}
                    >
                      {errors.dateOfIssue}
                    </span>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Time of Issue *
                  </label>
                  <input
                    value={triangleHeader.timeOfIssue}
                    readOnly
                    data-field="timeOfIssue"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${errors.timeOfIssue ? WICE_COLORS.error : WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#F5F7FA",
                      color: WICE_COLORS.text,
                      boxShadow: errors.timeOfIssue ? "0 0 0 2px rgba(229, 57, 53, 0.15)" : "none",
                    }}
                  />
                  {errors.timeOfIssue && (
                    <span
                      style={{
                        color: WICE_COLORS.error,
                        fontSize: 12,
                        marginTop: 4,
                        display: "block",
                      }}
                    >
                      {errors.timeOfIssue}
                    </span>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Quotation No *
                  </label>
                  <input
                    value={triangleHeader.quotationNo}
                    readOnly
                    data-field="quotationNo"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${errors.quotationNo ? WICE_COLORS.error : WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#F5F7FA",
                      boxShadow: errors.quotationNo ? "0 0 0 2px rgba(229, 57, 53, 0.15)" : "none",
                    }}
                  />
                  {errors.quotationNo && (
                    <span
                      style={{
                        color: WICE_COLORS.error,
                        fontSize: 12,
                        marginTop: 4,
                        display: "block",
                      }}
                    >
                      {errors.quotationNo}
                    </span>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Revision No. *
                  </label>
                  <input
                    value={triangleHeader.subQuotationNo}
                    readOnly
                    data-field="subQuotationNo"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${errors.subQuotationNo ? WICE_COLORS.error : WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#F5F7FA",
                      boxShadow: errors.subQuotationNo ? "0 0 0 2px rgba(229, 57, 53, 0.15)" : "none",
                    }}
                  />
                  {errors.subQuotationNo && (
                    <span
                      style={{
                        color: WICE_COLORS.error,
                        fontSize: 12,
                        marginTop: 4,
                        display: "block",
                      }}
                    >
                      {errors.subQuotationNo}
                    </span>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Quotation Status *
                  </label>
                  <select
                    value={triangleHeader.quotationStatus}
                    onChange={(e) =>
                      setTriangleHeader((h) => ({
                        ...h,
                        quotationStatus: e.target.value,
                      }))
                    }
                    data-field="quotationStatus"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${errors.quotationStatus ? WICE_COLORS.error : WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                      boxShadow: errors.quotationStatus ? "0 0 0 2px rgba(229, 57, 53, 0.15)" : "none",
                    }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Postponed">Postponed</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="Won">Won</option>
                    <option value="Lost">Lost</option>
                  </select>
                  {errors.quotationStatus && (
                    <span
                      style={{
                        color: WICE_COLORS.error,
                        fontSize: 12,
                        marginTop: 4,
                        display: "block",
                      }}
                    >
                      {errors.quotationStatus}
                    </span>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Quotation Effective *
                  </label>
                  <input
                    type="date"
                    value={triangleHeader.quotationEffective}
                    onChange={(e) =>
                      setTriangleHeader((h) => ({
                        ...h,
                        quotationEffective: e.target.value,
                      }))
                    }
                    data-field="quotationEffective"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${errors.quotationEffective ? WICE_COLORS.error : WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                      boxShadow: errors.quotationEffective ? "0 0 0 2px rgba(229, 57, 53, 0.15)" : "none",
                    }}
                  />
                  {errors.quotationEffective && (
                    <span
                      style={{
                        color: WICE_COLORS.error,
                        fontSize: 12,
                        marginTop: 4,
                        display: "block",
                      }}
                    >
                      {errors.quotationEffective}
                    </span>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Quotation Valid *
                  </label>
                  <input
                    type="date"
                    value={triangleHeader.quotationValid}
                    onChange={(e) =>
                      setTriangleHeader((h) => ({
                        ...h,
                        quotationValid: e.target.value,
                      }))
                    }
                    data-field="quotationValid"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${errors.quotationValid ? WICE_COLORS.error : WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                      boxShadow: errors.quotationValid ? "0 0 0 2px rgba(229, 57, 53, 0.15)" : "none",
                    }}
                  />
                  {errors.quotationValid && (
                    <span
                      style={{
                        color: WICE_COLORS.error,
                        fontSize: 12,
                        marginTop: 4,
                        display: "block",
                      }}
                    >
                      {errors.quotationValid}
                    </span>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Incoterm *
                  </label>
                  <select
                    value={triangleHeader.incoterm}
                    onChange={(e) =>
                      setTriangleHeader((h) => ({
                        ...h,
                        incoterm: e.target.value,
                      }))
                    }
                    data-field="incoterm"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${errors.incoterm ? WICE_COLORS.error : WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                      boxShadow: errors.incoterm ? "0 0 0 2px rgba(229, 57, 53, 0.15)" : "none",
                    }}
                  >
                    <option value="">Select Incoterm</option>
                    <option value="DDP">DDP</option>
                    <option value="EXW">EXW</option>
                    <option value="FCA">FCA</option>
                    <option value="FAS">FAS</option>
                    <option value="FOB">FOB</option>
                    <option value="CFR">CFR</option>
                    <option value="CIF">CIF</option>
                    <option value="CPT">CPT</option>
                    <option value="CIP">CIP</option>
                    <option value="DAT">DAT</option>
                    <option value="DAP">DAP</option>
                    <option value="DDP">DDP</option>
                  </select>
                  {errors.incoterm && (
                    <span
                      style={{
                        color: WICE_COLORS.error,
                        fontSize: 12,
                        marginTop: 4,
                        display: "block",
                      }}
                    >
                      {errors.incoterm}
                    </span>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Load Type *
                  </label>
                  <select
                    value={triangleHeader.shipmentType}
                    onChange={(e) =>
                      setTriangleHeader((h) => ({
                        ...h,
                        shipmentType: e.target.value,
                        loadType: e.target.value,
                      }))
                    }
                    data-field="shipmentType"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${errors.shipmentType ? WICE_COLORS.error : WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                      boxShadow: errors.shipmentType ? "0 0 0 2px rgba(229, 57, 53, 0.15)" : "none",
                    }}
                  >
                    <option value="">Select Load Type</option>
                    {LOAD_TYPE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {errors.shipmentType && (
                    <span
                      style={{
                        color: WICE_COLORS.error,
                        fontSize: 12,
                        marginTop: 4,
                        display: "block",
                      }}
                    >
                      {errors.shipmentType}
                    </span>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Shipment Type *
                  </label>
                  <select
                    value={triangleHeader.shipmentType2 || ""}
                    onChange={(e) =>
                      setTriangleHeader((h) => ({
                        ...h,
                        shipmentType2: e.target.value,
                      }))
                    }
                    data-field="shipmentType2"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${errors.shipmentType2 ? WICE_COLORS.error : WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                      boxShadow: errors.shipmentType2 ? "0 0 0 2px rgba(229, 57, 53, 0.15)" : "none",
                    }}
                  >
                    <option value="">Select Shipment Type</option>
                    {SEA_SHIPMENT_TYPE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {errors.shipmentType2 && (
                    <span
                      style={{
                        color: WICE_COLORS.error,
                        fontSize: 12,
                        marginTop: 4,
                        display: "block",
                      }}
                    >
                      {errors.shipmentType2}
                    </span>
                  )}
                </div>
              </div>

              {/* Right Column */}
              <div>
                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Customer Name *
                  </label>
                  <input
                    required
                    value={triangleHeader.customerName}
                    data-field="customerName"
                    readOnly
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${errors.customerName ? WICE_COLORS.error : WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                      boxShadow: errors.customerName ? "0 0 0 2px rgba(229, 57, 53, 0.15)" : "none",
                    }}
                  />
                  {errors.customerName && (
                    <span
                      style={{
                        color: WICE_COLORS.error,
                        fontSize: 12,
                        marginTop: 4,
                        display: "block",
                      }}
                    >
                      {errors.customerName}
                    </span>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Consigned Shipment By
                  </label>
                  <input
                    list={RR_CUSTOMER_DATALIST_ID}
                    value={triangleHeader.consignedShipmentBy}
                    onChange={handleConsignedCustomerChange}
                    disabled={rrCustomersLoading}
                    placeholder={
                      rrCustomersLoading ? "Loading customers..." : "Select customer"
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                  {rrCustomersError && (
                    <span
                      style={{
                        color: WICE_COLORS.error,
                        fontSize: 12,
                        marginTop: 4,
                        display: "block",
                      }}
                    >
                      {rrCustomersError}
                    </span>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Actual Customer
                  </label>
                  <input
                    list={RR_CUSTOMER_DATALIST_ID}
                    value={triangleHeader.actualCustomer}
                    onChange={handleActualCustomerChange}
                    disabled={rrCustomersLoading}
                    placeholder={
                      rrCustomersLoading ? "Loading customers..." : "Select customer"
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>
                <datalist id={RR_CUSTOMER_DATALIST_ID}>
                  {rrCustomers.map((customer) => (
                    <option
                      key={String(customer?.cus_id ?? customer?.cus_name ?? "")}
                      value={customer?.cus_name || ""}
                    />
                  ))}
                </datalist>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Vertical Customer
                  </label>
                  <input
                    value={triangleHeader.verticalCustomer}
                    readOnly
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Vertical (Consigned Shipment By)
                  </label>
                  <input
                    value={triangleHeader.verticalConsigned}
                    readOnly
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Vertical Actual
                  </label>
                  <input
                    value={triangleHeader.verticalActual}
                    readOnly
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Attention Name
                  </label>
                  <input
                    list={RR_CONTACT_DATALIST_ID}
                    value={triangleHeader.attentionName}
                    onChange={handleAttentionNameChange}
                    disabled={rrContactsLoading || !triangleHeader.consignedShipmentById}
                    placeholder={
                      rrContactsLoading
                        ? "Loading contacts..."
                        : triangleHeader.consignedShipmentById
                          ? "Select contact"
                          : "Select consigned customer first"
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                  {rrContactsError && (
                    <span
                      style={{
                        color: WICE_COLORS.error,
                        fontSize: 12,
                        marginTop: 4,
                        display: "block",
                      }}
                    >
                      {rrContactsError}
                    </span>
                  )}
                </div>
                <datalist id={RR_CONTACT_DATALIST_ID}>
                  {rrContacts.map((contact) => (
                    <option
                      key={String(contact?.ct_uuid ?? contact?.ct_name ?? "")}
                      value={contact?.ct_name || ""}
                    />
                  ))}
                </datalist>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Phone Number
                  </label>
                  <input
                    value={triangleHeader.phoneNumber}
                    onChange={(e) =>
                      setTriangleHeader((h) => ({
                        ...h,
                        phoneNumber: e.target.value,
                      }))
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label
                    style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    Office Number
                  </label>
                  <input
                    value={triangleHeader.officeNumber}
                    onChange={(e) =>
                      setTriangleHeader((h) => ({
                        ...h,
                        officeNumber: e.target.value,
                      }))
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>

              </div>
            </div>
          </div>

          <SectionCard
            title="Triangle Sea Freight's Quotation"
            headerBackground="#ED1C24"
            subtitle={TRIANGLE_INTRO_TEXT}
            hideBody
          />

          {/* Introduction */}
          <div
            style={{
              display: "none",
              marginBottom: 32,
              padding: 20,
              background: "linear-gradient(135deg, #F4F8FB 0%, #E8F0F8 100%)",
              border: `1px solid ${WICE_COLORS.border}`,
              borderRadius: 12,
              textAlign: "center",
            }}
          >
            <h2
              style={{
                color: WICE_COLORS.secondary,
                fontWeight: 600,
                fontSize: 20,
                marginBottom: 12,
                fontFamily: FONT_FAMILY,
              }}
            >
              Import Sea Freight's Quotation
            </h2>
            <p
              style={{
                color: WICE_COLORS.text,
                fontSize: 15,
                lineHeight: 1.6,
                fontFamily: FONT_FAMILY,
              }}
            >
              Firstly, we really appreciate you so much for your inquiry. We
              would like to offer you our import rate as per the following
              details:
            </p>
          </div>

          {/* Ocean Freight Table */}
          <SectionCard
            title="Ocean Freight Charge (Triangle)"
            titleFontSize={16}
            headerPadding="12px 18px"
          >
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginBottom: 16,
              }}
            >
              <ActionButton
                variant="ghost"
                onClick={() => addRow(setOceanRows, emptyOceanRow)}
              >
                Add Row
              </ActionButton>
            </div>

            <div
              className="wice-table-shell"
              style={{
                overflowX: "auto",
                border: `1px solid ${WICE_COLORS.border}`,
                borderRadius: 8,
              }}
            >
              <table
                style={{
                  minWidth: 1600,
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background:
                        "linear-gradient(135deg, #005BAC 0%, #00ADEF 100%)",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Origin Port Code
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Origin Port Name
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Destination Port Code
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Destination Port Name
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Via
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Final Destination
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Currency
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      20'
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      40'
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      45'
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      LCL
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Container Type
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Shipping Line
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Transit Time (T/T)
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      DEM
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      DET
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Effective Rate
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Validity Rate
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Inquiry No.
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                      }}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {oceanRows.map((row, i) => (
                    <tr
                      key={i}
                      style={{
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                        background: i % 2 === 0 ? "#fff" : "#F9FAFC",
                      }}
                    >
                      <td style={{ padding: "8px" }}>
                        <input
                          list={SEAPORT_DATALIST_ID}
                          value={row.originPortCode}
                          onChange={(e) => {
                            const nextValue = e.target.value;
                            updateCell(setOceanRows, i, "originPortCode", nextValue);
                            handleSeaportInputChange(nextValue);
                            const match = findSeaportByCode(extractSeaportQuery(nextValue));
                            if (match) {
                              updateCell(
                                setOceanRows,
                                i,
                                "originPortName",
                                match.portName || "",
                              );
                            }
                          }}
                          onBlur={(e) =>
                            handlePortCodeBlur(i, "originPortCode", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          value={row.originPortName}
                          onChange={(e) =>
                            updateCell(
                              setOceanRows,
                              i,
                              "originPortName",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          list={SEAPORT_DATALIST_ID}
                          value={row.destinationPortCode}
                          onChange={(e) => {
                            const nextValue = e.target.value;
                            updateCell(
                              setOceanRows,
                              i,
                              "destinationPortCode",
                              nextValue,
                            );
                            handleSeaportInputChange(nextValue);
                            const match = findSeaportByCode(extractSeaportQuery(nextValue));
                            if (match) {
                              updateCell(
                                setOceanRows,
                                i,
                                "destinationPortName",
                                match.portName || "",
                              );
                            }
                          }}
                          onBlur={(e) =>
                            handlePortCodeBlur(i, "destinationPortCode", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          value={row.destinationPortName}
                          onChange={(e) =>
                            updateCell(
                              setOceanRows,
                              i,
                              "destinationPortName",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          list={SEAPORT_DATALIST_ID}
                          value={row.via}
                          onChange={(e) => {
                            const nextValue = e.target.value;
                            updateCell(setOceanRows, i, "via", nextValue);
                            handleSeaportInputChange(nextValue);
                            const match = findSeaportByCode(extractSeaportQuery(nextValue));
                            if (match) {
                              const formatted = formatSeaportLabel(match);
                              if (formatted && formatted !== nextValue) {
                                updateCell(setOceanRows, i, "via", formatted);
                              }
                            }
                          }}
                          onBlur={(e) => handlePortLabelBlur(i, "via", e.target.value)}
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          list={SEAPORT_DATALIST_ID}
                          value={row.finalDestination}
                          onChange={(e) => {
                            const nextValue = e.target.value;
                            updateCell(setOceanRows, i, "finalDestination", nextValue);
                            handleSeaportInputChange(nextValue);
                            const match = findSeaportByCode(extractSeaportQuery(nextValue));
                            if (match) {
                              const formatted = formatSeaportLabel(match);
                              if (formatted && formatted !== nextValue) {
                                updateCell(
                                  setOceanRows,
                                  i,
                                  "finalDestination",
                                  formatted,
                                );
                              }
                            }
                          }}
                          onBlur={(e) =>
                            handlePortLabelBlur(i, "finalDestination", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <select
                          value={row.currency}
                          onChange={(e) =>
                            updateCell(
                              setOceanRows,
                              i,
                              "currency",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          {CURRENCIES.map((currency) => (
                            <option key={currency} value={currency}>
                              {currency}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["20"]}
                          onChange={(e) =>
                            updateRate(setOceanRows, i, "20", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["40"]}
                          onChange={(e) =>
                            updateRate(setOceanRows, i, "40", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["45"]}
                          onChange={(e) =>
                            updateRate(setOceanRows, i, "45", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["LCL"]}
                          onChange={(e) =>
                            updateRate(setOceanRows, i, "LCL", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <select
                          value={row.containerType}
                          onChange={(e) =>
                            updateCell(
                              setOceanRows,
                              i,
                              "containerType",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          <option value=""></option>
                          {CONTAINER_TYPE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          value={row.shippingLine}
                          list={SHIPPING_LINE_DATALIST_ID}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const nextValue = raw.includes(" - ")
                              ? applyShippingLineSelection(raw)
                              : raw;
                            updateCell(
                              setOceanRows,
                              i,
                              "shippingLine",
                              nextValue,
                            );
                            handleShippingLineInput(raw);
                          }}
                          onBlur={(e) => {
                            const formatted = applyShippingLineSelection(e.target.value);
                            updateCell(
                              setOceanRows,
                              i,
                              "shippingLine",
                              formatted,
                            );
                            handleShippingLineInput(e.target.value);
                          }}
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          value={row.transitTime}
                          onChange={(e) =>
                            updateCell(
                              setOceanRows,
                              i,
                              "transitTime",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          value={row.freetimeDEM}
                          onChange={(e) =>
                            updateCell(
                              setOceanRows,
                              i,
                              "freetimeDEM",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          value={row.freetimeDET}
                          onChange={(e) =>
                            updateCell(
                              setOceanRows,
                              i,
                              "freetimeDET",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          type="date"
                          value={row.effectiveRate}
                          readOnly
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#F5F7FA",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          type="date"
                          value={row.validityRate}
                          readOnly
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#F5F7FA",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <input
                          value={row.inquiryNo}
                          onChange={(e) =>
                            updateCell(
                              setOceanRows,
                              i,
                              "inquiryNo",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => removeRow(setOceanRows, i)}
                          disabled={oceanRows.length === 1}
                          style={{
                            background:
                              oceanRows.length === 1 ? "#f5f5f5" : "#fff",
                            color:
                              oceanRows.length === 1
                                ? "#999"
                                : WICE_COLORS.error,
                            border: `1px solid ${oceanRows.length === 1 ? "#ddd" : WICE_COLORS.error}`,
                            padding: "4px 12px",
                            borderRadius: 4,
                            cursor:
                              oceanRows.length === 1
                                ? "not-allowed"
                                : "pointer",
                            fontSize: 13,
                          }}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Ocean Freight Remarks */}
            <div
              style={{
                marginTop: 16,
                padding: 16,
                background: "#F8FBFF",
                border: `1px solid ${WICE_COLORS.border}`,
                borderRadius: 8,
                fontSize: 14,
              }}
            >
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: 8,
                  color: WICE_COLORS.primary,
                }}
              >
                Remarks:
              </div>
              <div>
                ***Any cancellation/ amend/ no show is subject to additional
                charges once booking is made***
              </div>
            </div>
          </SectionCard>

          {/* Local Charge Table */}
          <SectionCard
            title="Local Charge"
            titleFontSize={16}
            headerPadding="12px 18px"
          >
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginBottom: 16,
              }}
            >
              <ActionButton
                variant="ghost"
                onClick={() => addRow(setLocalRows, emptyChargeRow)}
              >
                Add Row
              </ActionButton>
            </div>

            <div
              className="wice-table-shell"
              style={{
                overflowX: "auto",
                border: `1px solid ${WICE_COLORS.border}`,
                borderRadius: 8,
              }}
            >
              <table
                style={{
                  minWidth: 1200,
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background:
                        "linear-gradient(135deg, #005BAC 0%, #00ADEF 100%)",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Item Charge Code
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Item Charge Name
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Currency
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>20'</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>40'</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>45'</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>LCL</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Container Type
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Unit</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Remarks
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {localRows.map((row, i) => (
                    <tr
                      key={i}
                      style={{
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                        background: i % 2 === 0 ? "#fff" : "#F9FAFC",
                      }}
                    >
                      <td style={{ padding: "8px" }}>
                        <input
                          list={CHARGE_CODE_DATALIST_ID}
                          value={row.code}
                          onChange={(e) =>
                            handleChargeCodeInputChange(
                              setLocalRows,
                              i,
                              "code",
                              "name",
                              e.target.value,
                            )
                          }
                          onBlur={(e) =>
                            handleChargeCodeBlur(
                              setLocalRows,
                              i,
                              "code",
                              "name",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          value={row.name}
                          onChange={(e) =>
                            updateCell(setLocalRows, i, "name", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <select
                          value={row.currency}
                          onChange={(e) =>
                            updateCell(
                              setLocalRows,
                              i,
                              "currency",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          {CURRENCIES.map((currency) => (
                            <option key={currency} value={currency}>
                              {currency}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["20"]}
                          onChange={(e) =>
                            updateRate(setLocalRows, i, "20", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={row.wheels4Quantity || ""}
                          onChange={(e) =>
                            updateCell(
                              setTransportRows,
                              i,
                              "wheels4Quantity",
                              normalizePositiveIntegerInput(e.target.value),
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["40"]}
                          onChange={(e) =>
                            updateRate(setLocalRows, i, "40", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={row.wheels6Quantity || ""}
                          onChange={(e) =>
                            updateCell(
                              setTransportRows,
                              i,
                              "wheels6Quantity",
                              normalizePositiveIntegerInput(e.target.value),
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["45"]}
                          onChange={(e) =>
                            updateRate(setLocalRows, i, "45", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={row.wheels10Quantity || ""}
                          onChange={(e) =>
                            updateCell(
                              setTransportRows,
                              i,
                              "wheels10Quantity",
                              normalizePositiveIntegerInput(e.target.value),
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["LCL"]}
                          onChange={(e) =>
                            updateRate(setLocalRows, i, "LCL", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <select
                          value={row.containerType}
                          onChange={(e) =>
                            updateCell(
                              setLocalRows,
                              i,
                              "containerType",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          <option value=""></option>
                          {CONTAINER_TYPE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "8px" }}>
                        <select
                          value={row.unit}
                          onChange={(e) =>
                            updateCell(setLocalRows, i, "unit", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          <option value=""></option>
                          {UNIT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          value={row.remarks || ""}
                          onChange={(e) =>
                            updateCell(
                              setLocalRows,
                              i,
                              "remarks",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                          placeholder="Remarks"
                        />
                      </td>
                      <td style={{ padding: "8px", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => removeRow(setLocalRows, i)}
                          disabled={localRows.length === 1}
                          style={{
                            background:
                              localRows.length === 1 ? "#f5f5f5" : "#fff",
                            color:
                              localRows.length === 1
                                ? "#999"
                                : WICE_COLORS.error,
                            border: `1px solid ${localRows.length === 1 ? "#ddd" : WICE_COLORS.error}`,
                            padding: "4px 12px",
                            borderRadius: 4,
                            cursor:
                              localRows.length === 1
                                ? "not-allowed"
                                : "pointer",
                            fontSize: 13,
                          }}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Local Charge Remarks */}
            <div
              style={{
                marginTop: 16,
                padding: 16,
                background: "#F8FBFF",
                border: `1px solid ${WICE_COLORS.border}`,
                borderRadius: 8,
                fontSize: 14,
              }}
            >
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: 8,
                  color: WICE_COLORS.primary,
                }}
              >
                Remarks:
              </div>
              <div>***Subject to VAT 7%***</div>
            </div>
          </SectionCard>

          {/* Customs Clearance Charge Table */}
          <SectionCard
            title="Customs Clearance Charge"
            titleFontSize={16}
            headerPadding="12px 18px"
          >
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginBottom: 16,
              }}
            >
              <ActionButton
                variant="ghost"
                onClick={() => addRow(setCustomsRows, emptyChargeRow)}
              >
                Add Row
              </ActionButton>
            </div>

            <div
              className="wice-table-shell"
              style={{
                overflowX: "auto",
                border: `1px solid ${WICE_COLORS.border}`,
                borderRadius: 8,
              }}
            >
              <table
                style={{
                  minWidth: 1200,
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background:
                        "linear-gradient(135deg, #005BAC 0%, #00ADEF 100%)",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Item Charge Code
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Item Charge Name
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Currency
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>20'</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>40'</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>45'</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>LCL</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Container Type
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Unit</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Remarks
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {customsRows.map((row, i) => (
                    <tr
                      key={i}
                      style={{
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                        background: i % 2 === 0 ? "#fff" : "#F9FAFC",
                      }}
                    >
                      <td style={{ padding: "8px" }}>
                        <input
                          list={CHARGE_CODE_DATALIST_ID}
                          value={row.code}
                          onChange={(e) =>
                            handleChargeCodeInputChange(
                              setCustomsRows,
                              i,
                              "code",
                              "name",
                              e.target.value,
                            )
                          }
                          onBlur={(e) =>
                            handleChargeCodeBlur(
                              setCustomsRows,
                              i,
                              "code",
                              "name",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          value={row.name}
                          onChange={(e) =>
                            updateCell(
                              setCustomsRows,
                              i,
                              "name",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <select
                          value={row.currency}
                          onChange={(e) =>
                            updateCell(
                              setCustomsRows,
                              i,
                              "currency",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          {CURRENCIES.map((currency) => (
                            <option key={currency} value={currency}>
                              {currency}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["20"]}
                          onChange={(e) =>
                            updateRate(setCustomsRows, i, "20", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={row.trailer20Quantity || ""}
                          onChange={(e) =>
                            updateCell(
                              setTransportRows,
                              i,
                              "trailer20Quantity",
                              normalizePositiveIntegerInput(e.target.value),
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["40"]}
                          onChange={(e) =>
                            updateRate(setCustomsRows, i, "40", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={row.trailer40Quantity || ""}
                          onChange={(e) =>
                            updateCell(
                              setTransportRows,
                              i,
                              "trailer40Quantity",
                              normalizePositiveIntegerInput(e.target.value),
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["45"]}
                          onChange={(e) =>
                            updateRate(setCustomsRows, i, "45", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["LCL"]}
                          onChange={(e) =>
                            updateRate(setCustomsRows, i, "LCL", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <select
                          value={row.containerType}
                          onChange={(e) =>
                            updateCell(
                              setCustomsRows,
                              i,
                              "containerType",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          <option value=""></option>
                          {CONTAINER_TYPE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "8px" }}>
                        <select
                          value={row.unit}
                          onChange={(e) =>
                            updateCell(
                              setCustomsRows,
                              i,
                              "unit",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          <option value=""></option>
                          {UNIT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          value={row.remarks || ""}
                          onChange={(e) =>
                            updateCell(
                              setCustomsRows,
                              i,
                              "remarks",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                          placeholder="Remarks"
                        />
                      </td>
                      <td style={{ padding: "8px", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => removeRow(setCustomsRows, i)}
                          disabled={customsRows.length === 1}
                          style={{
                            background:
                              customsRows.length === 1 ? "#f5f5f5" : "#fff",
                            color:
                              customsRows.length === 1
                                ? "#999"
                                : WICE_COLORS.error,
                            border: `1px solid ${customsRows.length === 1 ? "#ddd" : WICE_COLORS.error}`,
                            padding: "4px 12px",
                            borderRadius: 4,
                            cursor:
                              customsRows.length === 1
                                ? "not-allowed"
                                : "pointer",
                            fontSize: 13,
                          }}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          {/* Transport Charge Table */}
          <SectionCard
            title="Transport Charge"
            titleFontSize={16}
            headerPadding="12px 18px"
          >
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginBottom: 16,
              }}
            >
              <ActionButton
                variant="ghost"
                onClick={() => addRow(setTransportRows, emptyTransportRow)}
              >
                Add Row
              </ActionButton>
            </div>

            <div
              className="wice-table-shell"
              style={{
                overflowX: "auto",
                border: `1px solid ${WICE_COLORS.border}`,
                borderRadius: 8,
              }}
            >
              <table
                style={{
                  minWidth: 1900,
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background:
                        "linear-gradient(135deg, #005BAC 0%, #00ADEF 100%)",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Item Charge Code
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Item Charge Name
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Origin City
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Pickup Address
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Destination City
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Delivery Address
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Currency
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      4 Wheels Rate
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      4 Wheels Qty
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      6 Wheels Rate
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      6 Wheels Qty
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      10 Wheels Rate
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      10 Wheels Qty
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Trailer 20' Rate
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Trailer 20' Qty
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Trailer 40' Rate
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Trailer 40' Qty
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Container Type
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Unit
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Remarks
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transportRows.map((row, i) => (
                    <tr
                      key={i}
                      style={{
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                        background: i % 2 === 0 ? "#fff" : "#F9FAFC",
                      }}
                    >
                      <td style={{ padding: "8px" }}>
                        <input
                          list={CHARGE_CODE_DATALIST_ID}
                          value={row.code}
                          onChange={(e) =>
                            handleChargeCodeInputChange(
                              setTransportRows,
                              i,
                              "code",
                              "name",
                              e.target.value,
                            )
                          }
                          onBlur={(e) =>
                            handleChargeCodeBlur(
                              setTransportRows,
                              i,
                              "code",
                              "name",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          value={row.name}
                          onChange={(e) =>
                            updateCell(
                              setTransportRows,
                              i,
                              "name",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          list={LOCATION_DATALIST_ID}
                          value={row.originCity}
                          onChange={(e) =>
                            handleLocationInputChange(
                              setTransportRows,
                              i,
                              "originCity",
                              e.target.value,
                            )
                          }
                          onBlur={(e) =>
                            handleLocationBlur(
                              setTransportRows,
                              i,
                              "originCity",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          value={row.pickupAddress}
                          onChange={(e) =>
                            updateCell(
                              setTransportRows,
                              i,
                              "pickupAddress",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          list={LOCATION_DATALIST_ID}
                          value={row.destinationCity}
                          onChange={(e) =>
                            handleLocationInputChange(
                              setTransportRows,
                              i,
                              "destinationCity",
                              e.target.value,
                            )
                          }
                          onBlur={(e) =>
                            handleLocationBlur(
                              setTransportRows,
                              i,
                              "destinationCity",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          value={row.deliveryAddress}
                          onChange={(e) =>
                            updateCell(
                              setTransportRows,
                              i,
                              "deliveryAddress",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <select
                          value={row.currency}
                          onChange={(e) =>
                            updateCell(
                              setTransportRows,
                              i,
                              "currency",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          {CURRENCIES.map((currency) => (
                            <option key={currency} value={currency}>
                              {currency}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.wheels4}
                          onChange={(e) => {
                            const nextValue = normalizePositiveNumberInput(
                              e.target.value,
                            );
                            updateCell(
                              setTransportRows,
                              i,
                              "wheels4",
                              nextValue,
                            );
                          }}
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.wheels6}
                          onChange={(e) => {
                            const nextValue = normalizePositiveNumberInput(
                              e.target.value,
                            );
                            updateCell(
                              setTransportRows,
                              i,
                              "wheels6",
                              nextValue,
                            );
                          }}
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.wheels10}
                          onChange={(e) => {
                            const nextValue = normalizePositiveNumberInput(
                              e.target.value,
                            );
                            updateCell(
                              setTransportRows,
                              i,
                              "wheels10",
                              nextValue,
                            );
                          }}
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.trailer20}
                          onChange={(e) => {
                            const nextValue = normalizePositiveNumberInput(
                              e.target.value,
                            );
                            updateCell(
                              setTransportRows,
                              i,
                              "trailer20",
                              nextValue,
                            );
                          }}
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.trailer40}
                          onChange={(e) => {
                            const nextValue = normalizePositiveNumberInput(
                              e.target.value,
                            );
                            updateCell(
                              setTransportRows,
                              i,
                              "trailer40",
                              nextValue,
                            );
                          }}
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <select
                          value={row.containerType}
                          onChange={(e) =>
                            updateCell(
                              setTransportRows,
                              i,
                              "containerType",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          <option value=""></option>
                          {CONTAINER_TYPE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "8px" }}>
                        <select
                          value={row.unit}
                          onChange={(e) =>
                            updateCell(
                              setTransportRows,
                              i,
                              "unit",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          <option value=""></option>
                          {UNIT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          value={row.remarks || ""}
                          onChange={(e) =>
                            updateCell(
                              setTransportRows,
                              i,
                              "remarks",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                          placeholder="Remarks"
                        />
                      </td>
                      <td style={{ padding: "8px", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => removeRow(setTransportRows, i)}
                          disabled={transportRows.length === 1}
                          style={{
                            background:
                              transportRows.length === 1 ? "#f5f5f5" : "#fff",
                            color:
                              transportRows.length === 1
                                ? "#999"
                                : WICE_COLORS.error,
                            border: `1px solid ${transportRows.length === 1 ? "#ddd" : WICE_COLORS.error}`,
                            padding: "4px 12px",
                            borderRadius: 4,
                            cursor:
                              transportRows.length === 1
                                ? "not-allowed"
                                : "pointer",
                            fontSize: 13,
                          }}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Transport Charge Notes */}
            <div
              style={{
                marginTop: 16,
                padding: 16,
                background: "#F8FBFF",
                border: `1px solid ${WICE_COLORS.border}`,
                borderRadius: 8,
                fontSize: 14,
              }}
            >
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: 8,
                  color: WICE_COLORS.primary,
                }}
              >
                If Any:
              </div>
              <div style={{ marginBottom: 4 }}>Chassis Detention</div>
              <div>
                *** Exclude any customs inspection, inspection for lift on/off
                and any additional charges if incurred which will be advised
                case by case or as per official receipt***
              </div>
            </div>
          </SectionCard>

          {/* Others Charge Table */}
          <SectionCard
            title="Others Charge"
            titleFontSize={16}
            headerPadding="12px 18px"
          >
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginBottom: 16,
              }}
            >
              <ActionButton
                variant="ghost"
                onClick={() => addRow(setOtherRows, emptyChargeRow)}
              >
                Add Row
              </ActionButton>
            </div>

            <div
              className="wice-table-shell"
              style={{
                overflowX: "auto",
                border: `1px solid ${WICE_COLORS.border}`,
                borderRadius: 8,
              }}
            >
              <table
                style={{
                  minWidth: 1200,
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background:
                        "linear-gradient(135deg, #005BAC 0%, #00ADEF 100%)",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Item Charge Code
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Item Charge Name
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Currency
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>20'</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>40'</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>45'</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>LCL</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Container Type
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Unit</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Remarks
                    </th>
                    <th style={{ padding: "12px", textAlign: "left" }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {otherRows.map((row, i) => (
                    <tr
                      key={i}
                      style={{
                        borderBottom: `1px solid ${WICE_COLORS.border}`,
                        background: i % 2 === 0 ? "#fff" : "#F9FAFC",
                      }}
                    >
                      <td style={{ padding: "8px" }}>
                        <input
                          list={CHARGE_CODE_DATALIST_ID}
                          value={row.code}
                          onChange={(e) =>
                            handleChargeCodeInputChange(
                              setOtherRows,
                              i,
                              "code",
                              "name",
                              e.target.value,
                            )
                          }
                          onBlur={(e) =>
                            handleChargeCodeBlur(
                              setOtherRows,
                              i,
                              "code",
                              "name",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          value={row.name}
                          onChange={(e) =>
                            updateCell(setOtherRows, i, "name", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td
                        style={{
                          padding: "8px",
                          borderRight: `1px solid ${WICE_COLORS.border}`,
                        }}
                      >
                        <select
                          value={row.currency}
                          onChange={(e) =>
                            updateCell(
                              setOtherRows,
                              i,
                              "currency",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          {CURRENCIES.map((currency) => (
                            <option key={currency} value={currency}>
                              {currency}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["20"]}
                          onChange={(e) =>
                            updateRate(setOtherRows, i, "20", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["40"]}
                          onChange={(e) =>
                            updateRate(setOtherRows, i, "40", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["45"]}
                          onChange={(e) =>
                            updateRate(setOtherRows, i, "45", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={row.rates["LCL"]}
                          onChange={(e) =>
                            updateRate(setOtherRows, i, "LCL", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            textAlign: "right",
                            background: "#fff",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px" }}>
                        <select
                          value={row.containerType || ""}
                          onChange={(e) =>
                            updateCell(
                              setOtherRows,
                              i,
                              "containerType",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          <option value=""></option>
                          {CONTAINER_TYPE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "8px" }}>
                        <select
                          value={row.unit || ""}
                          onChange={(e) =>
                            updateCell(setOtherRows, i, "unit", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                        >
                          <option value=""></option>
                          {UNIT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "8px" }}>
                        <input
                          value={row.remarks || ""}
                          onChange={(e) =>
                            updateCell(
                              setOtherRows,
                              i,
                              "remarks",
                              e.target.value,
                            )
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            border: `1px solid ${WICE_COLORS.border}`,
                            borderRadius: 4,
                            fontSize: 13,
                            background: "#fff",
                          }}
                          placeholder="Remarks"
                        />
                      </td>
                      <td style={{ padding: "8px", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => removeRow(setOtherRows, i)}
                          disabled={otherRows.length === 1}
                          style={{
                            background:
                              otherRows.length === 1 ? "#f5f5f5" : "#fff",
                            color:
                              otherRows.length === 1
                                ? "#999"
                                : WICE_COLORS.error,
                            border: `1px solid ${otherRows.length === 1 ? "#ddd" : WICE_COLORS.error}`,
                            padding: "4px 12px",
                            borderRadius: 4,
                            cursor:
                              otherRows.length === 1
                                ? "not-allowed"
                                : "pointer",
                            fontSize: 13,
                          }}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          <SectionCard hideHeader>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 16,
                marginBottom: 20,
              }}
            >
              <FieldShell label="Credit Term (Days)">
                <FieldControl
                  as="select"
                  value={creditTermDays}
                  onChange={(event) => setCreditTermDays(event.target.value)}
                >
                  <option value={0}>Cash</option>
                  <option value={7}>7 Days</option>
                  <option value={15}>15 Days</option>
                  <option value={30}>30 Days</option>
                  <option value={60}>60 Days</option>
                  <option value={90}>90 Days</option>
                  <option value={120}>120 Days</option>
                </FieldControl>
              </FieldShell>
              <div style={{ gridColumn: "1 / -1" }}>
                <FieldShell label="Footer Remark">
                  <FieldControl
                    as="textarea"
                    value={footerRemark}
                    onChange={(event) => setFooterRemark(event.target.value)}
                    rows={3}
                    style={{ resize: "vertical" }}
                  />
                </FieldShell>
              </div>
            </div>

            <div
              style={{
                padding: "12px 16px",
                borderRadius: 12,
                background: WICE_COLORS.surfaceAlt,
                color: WICE_COLORS.text,
                lineHeight: 1.7,
                fontWeight: 500,
              }}
            >
              Hope the above offer is of interest to you and should you have
              any inquiry, please feel free to contact us. Look forward to
              serving you soon.
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                gap: 20,
                marginTop: 20,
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
                      <FieldControl
                        as="input"
                        value={signatureProposed[field]}
                        onChange={(event) =>
                          markSignatureTouched(
                            proposedTouchedRef,
                            field,
                            setSignatureProposed,
                            event.target.value,
                          )
                        }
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
                      <FieldControl
                        as="input"
                        value={signatureApproved[field]}
                        onChange={(event) =>
                          markSignatureTouched(
                            approvedTouchedRef,
                            field,
                            setSignatureApproved,
                            event.target.value,
                          )
                        }
                      />
                    </FieldShell>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Footer Section */}
          <div
            className="wice-import-section"
            style={{
              display: "none",
              border: `1px solid ${WICE_COLORS.border}`,
              borderRadius: 12,
              padding: 24,
              marginBottom: 32,
              background: "#F8FBFF",
            }}
          >
            <div style={{ marginBottom: 24 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <span
                  style={{
                    fontWeight: 600,
                    color: WICE_COLORS.primary,
                    marginRight: 12,
                    fontSize: 16,
                  }}
                >
                  Credit Term:
                </span>
                <select
                  value={creditTermDays}
                  onChange={(e) => setCreditTermDays(e.target.value)}
                  style={{
                    width: 140,
                    padding: "8px 12px",
                    border: `1px solid ${WICE_COLORS.border}`,
                    borderRadius: 6,
                    marginRight: 8,
                    fontSize: 14,
                    background: "#FFF8E1",
                  }}
                >
                  <option value={0}>Cash</option>
                  <option value={7}>7 Days</option>
                  <option value={15}>15 Days</option>
                  <option value={30}>30 Days</option>
                  <option value={60}>60 Days</option>
                  <option value={90}>90 Days</option>
                  <option value={120}>120 Days</option>
                </select>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div
                  style={{
                    fontWeight: 600,
                    color: WICE_COLORS.primary,
                    marginBottom: 8,
                    fontSize: 16,
                  }}
                >
                  Footer Remark:
                </div>
                <textarea
                  value={footerRemark}
                  onChange={(e) => setFooterRemark(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: `1px solid ${WICE_COLORS.border}`,
                    borderRadius: 8,
                    fontSize: 14,
                    background: "#fff",
                    minHeight: 80,
                    resize: "vertical",
                  }}
                  rows={2}
                />
              </div>

              <div
                style={{
                  background: "#F4F8FB",
                  border: `1px solid ${WICE_COLORS.border}`,
                  borderRadius: 8,
                  padding: 16,
                  fontSize: 14,
                  color: WICE_COLORS.text,
                  lineHeight: 1.6,
                }}
              >
                Hope the above offer is of interest to you and should you have
                any inquiry, please feel free to contact us. Look forward to
                serving you soon.
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 32,
                borderTop: `1px solid ${WICE_COLORS.border}`,
                paddingTop: 24,
              }}
            >
              <div>
                <div
                  style={{
                    fontWeight: 600,
                    color: WICE_COLORS.primary,
                    marginBottom: 16,
                    fontSize: 16,
                  }}
                >
                  Proposed by
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: WICE_COLORS.text }}>
                    Name
                  </div>
                  <input
                    placeholder="Name"
                    value={signatureProposed.name}
                    onChange={(e) => {
                      proposedTouchedRef.current.name = true;
                      setSignatureProposed({
                        ...signatureProposed,
                        name: e.target.value,
                      });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: WICE_COLORS.text }}>
                    Company
                  </div>
                  <input
                    placeholder="Company"
                    value={signatureProposed.company}
                    onChange={(e) => {
                      proposedTouchedRef.current.company = true;
                      setSignatureProposed({
                        ...signatureProposed,
                        company: e.target.value,
                      });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: WICE_COLORS.text }}>
                    Phone No.
                  </div>
                  <input
                    placeholder="Phone No."
                    value={signatureProposed.phoneNo}
                    onChange={(e) => {
                      proposedTouchedRef.current.phoneNo = true;
                      setSignatureProposed({
                        ...signatureProposed,
                        phoneNo: e.target.value,
                      });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: WICE_COLORS.text }}>
                    Office No.
                  </div>
                  <input
                    placeholder="Office No."
                    value={signatureProposed.officeNo}
                    onChange={(e) => {
                      proposedTouchedRef.current.officeNo = true;
                      setSignatureProposed({
                        ...signatureProposed,
                        officeNo: e.target.value,
                      });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: WICE_COLORS.text }}>
                    Extension
                  </div>
                  <input
                    placeholder="Extension"
                    value={signatureProposed.ext}
                    onChange={(e) => {
                      proposedTouchedRef.current.ext = true;
                      setSignatureProposed({
                        ...signatureProposed,
                        ext: e.target.value,
                      });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontWeight: 600,
                    color: WICE_COLORS.primary,
                    marginBottom: 16,
                    fontSize: 16,
                  }}
                >
                  Approved by
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: WICE_COLORS.text }}>
                    Name
                  </div>
                  <input
                    placeholder="Name"
                    value={signatureApproved.name}
                    onChange={(e) => {
                      approvedTouchedRef.current.name = true;
                      setSignatureApproved({
                        ...signatureApproved,
                        name: e.target.value,
                      });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: WICE_COLORS.text }}>
                    Company
                  </div>
                  <input
                    placeholder="Company"
                    value={signatureApproved.company}
                    onChange={(e) => {
                      approvedTouchedRef.current.company = true;
                      setSignatureApproved({
                        ...signatureApproved,
                        company: e.target.value,
                      });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: WICE_COLORS.text }}>
                    Phone No.
                  </div>
                  <input
                    placeholder="Phone No."
                    value={signatureApproved.phoneNo}
                    onChange={(e) => {
                      approvedTouchedRef.current.phoneNo = true;
                      setSignatureApproved({
                        ...signatureApproved,
                        phoneNo: e.target.value,
                      });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: WICE_COLORS.text }}>
                    Office No.
                  </div>
                  <input
                    placeholder="Office No."
                    value={signatureApproved.officeNo}
                    onChange={(e) => {
                      approvedTouchedRef.current.officeNo = true;
                      setSignatureApproved({
                        ...signatureApproved,
                        officeNo: e.target.value,
                      });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: WICE_COLORS.text }}>
                    Extension
                  </div>
                  <input
                    placeholder="Extension"
                    value={signatureApproved.ext}
                    onChange={(e) => {
                      approvedTouchedRef.current.ext = true;
                      setSignatureApproved({
                        ...signatureApproved,
                        ext: e.target.value,
                      });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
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
      </div>
    </div>
  );
}
