import React, { useEffect, useRef, useState } from "react";
import { Modal } from "antd";
import { getToken } from "../auth";
import { getAirportByCode, getNextQuotationNumber, getProfile } from "../api";
import airlinesData from "../data/airlines.json";
import { useNavigate, useParams } from "react-router-dom";

// Wice Logistics color palette and font
const WICE_COLORS = {
  primary: "#005BAC",
  secondary: "#00ADEF",
  accent: "#F9B233",
  background: "#F4F8FB",
  border: "#E0E6ED",
  text: "#222B45",
  error: "#E53935",
  success: "#4CAF50"
};
const PROPOSED_COMPANY = "WICE Logistics Public Company Limited";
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
const FONT_FAMILY = 'Inter, "Segoe UI", Arial, sans-serif';
const CONTAINER_TYPE_OPTIONS = ["DC", "DG", "HC", "RF", "OT"];
const UNIT_OPTIONS = ["Per Container", "Per CBM", "Per Shipment", "Per Set"];
const CHARGE_CODE_DATALIST_ID = "charge-code-options";
const CHARGE_CODE_API_URL =
  "https://masterdata-api.azurewebsites.net/api/chargecodes";
const CHARGE_CODE_API_KEY = "7mK9pL3xR8wQ2vN6fJ4hT1yB5zC0aE8dG7sU9iO6mP3";
const AIRPORT_DATALIST_ID = "airport-options";
const AIRLINE_DATALIST_ID = "airline-options";

// Excel-like column widths for all tables
const columnWidths = {
  airFreight: [90, 140, 90, 140, 80, 120, 70, 70, 70, 70, 70, 70, 80, 80, 80, 100, 100, 100, 100],
  localCharge: [120, 180, 80, 100, 100, 80, 120],
  customs: [120, 180, 80, 120, 80, 120],
  transport: [120, 180, 80, 80, 80, 80, 100, 100, 120, 80, 120],
  others: [120, 180, 80, 120, 80, 120],
};

const defaultHeader = {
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
  customerName: "",
  verticalCustomer: "",
  consignedShipmentBy: "",
  verticalConsigned: "",
  actualCustomer: "",
  verticalActual: "",
  attentionTitle: "",
  attentionName: "",
  attentionSurname: "",
  attentionNickname: "",
  phoneNumber: "",
  officeNumber: "",
  ext: "",
};

const emptyAirFreightRow = {
  originAirportCode: "",
  originAirportName: "",
  destinationAirportCode: "",
  destinationAirportName: "",
  transfer: "",
  placeOfReceive: "",
  currency: "USD",
  min: "",
  rateMinus45Kg: "",
  ratePlus45Kg: "",
  ratePlus100Kg: "",
  ratePlus300Kg: "",
  ratePlus500Kg: "",
  ratePlus1000Kg: "",
  ssc: "",
  fsc: "",
  airline: "",
  frequency: "",
  effectiveRate: "",
  validityRate: "",
  inquiryNo: "",
};
const emptyLocalChargeRow = { code: "", name: "", currency: "", minimum: "", overMinimum: "", unit: "", remarks: "" };
const emptyCustomsRow = { code: "", name: "", currency: "", chargeRate: "", unit: "", remarks: "" };
const emptyTransportRow = { code: "", name: "", currency: "", wheels4: "", wheels6: "", wheels10: "", trailer20: "", trailer40: "", containerType: "", unit: "", remarks: "" };
const emptyOthersRow = { code: "", name: "", currency: "", chargeRate: "", unit: "", remarks: "" };

export default function AirImportQuotationPage() {
  const [header, setHeader] = useState(defaultHeader);
  const [airFreightRows, setAirFreightRows] = useState([{ ...emptyAirFreightRow }]);
  const [localChargeRows, setLocalChargeRows] = useState([{ ...emptyLocalChargeRow }]);
  const [customsRows, setCustomsRows] = useState([{ ...emptyCustomsRow }]);
  const [transportRows, setTransportRows] = useState([{ ...emptyTransportRow }]);
  const [othersRows, setOthersRows] = useState([{ ...emptyOthersRow }]);
  const [creditTermDays, setCreditTermDays] = useState(30);
  const [fhlFwbAmount, setFhlFwbAmount] = useState("");
  const [airFreightAdditionalRemark, setAirFreightAdditionalRemark] = useState("");
  const [signatureProposed, setSignatureProposed] = useState({ name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
  const [signatureApproved, setSignatureApproved] = useState({ name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
  const [isSales, setIsSales] = useState(false);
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
  const airportCacheRef = useRef(new Map());
  const airportInflightRef = useRef(new Map());
  const [airportOptions, setAirportOptions] = useState([]);
  const [airlineOptions, setAirlineOptions] = useState([]);
  const airportQueryRef = useRef("");
  const airportOptionsCacheRef = useRef(new Map());
  const airportOptionsInflightRef = useRef(new Map());
  const [chargeCodeOptions, setChargeCodeOptions] = useState([]);
  const chargeCodeQueryRef = useRef("");
  const chargeCodeCacheRef = useRef(new Map());
  const chargeCodeInflightRef = useRef(new Map());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    const loadRole = async () => {
      try {
        const token = getToken();
        if (!token) return;
        const profile = await getProfile(token);
        if (cancelled) return;
        setIsSales(["Sales", "Marketing"].includes(profile?.userRole));
      } catch {
        // ignore role fetch failures
      }
    };
    loadRole();
    return () => {
      cancelled = true;
    };
  }, []);

  function normalizeDateInput(value) {
    if (!value) return "";
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? String(value) : d.toISOString().slice(0, 10);
  }

  function buildAttentionDisplayName(hdr) {
    const title = (hdr?.attentionTitle || "").trim();
    const surname = (hdr?.attentionSurname || "").trim();
    const name = (hdr?.attentionName || "").trim();
    const nickname = (hdr?.attentionNickname || "").trim();
    const main = [title, surname, name].filter(Boolean).join(" ").trim();
    const nicknamePart = nickname ? [title, nickname].filter(Boolean).join(" ").trim() : "";
    if (nicknamePart && main) return `${main} (${nicknamePart})`;
    return main || nicknamePart;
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

  function normalizeAirportCode(value) {
    return String(value || "").trim().toUpperCase();
  }

  function extractAirportCode(value) {
    const raw = String(value || "");
    const base = raw.split(" - ")[0];
    return normalizeAirportCode(base);
  }

  function formatAirportLabel(code, name) {
    const cleaned = normalizeAirportCode(code);
    if (!cleaned) return "";
    const cleanedName = String(name || "").trim();
    return cleanedName ? `${cleaned} - (${cleanedName})` : cleaned;
  }

  function normalizeAirportQuery(value) {
    return extractAirportCode(value);
  }

  function filterAirportList(list, query) {
    const normalized = normalizeAirportCode(query);
    if (!normalized) return [];
    return list.filter((item) =>
      normalizeAirportCode(item?.iatacode).startsWith(normalized),
    );
  }

  async function loadAirportOptions(value) {
    const query = normalizeAirportQuery(value);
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
      if (airportQueryRef.current === query) {
        setAirportOptions(list);
      }
      return list;
    }
    const request = (async () => {
      try {
        const data = await getAirportByCode(query);
        const list = Array.isArray(data) ? data : [];
        return filterAirportList(list, query);
      } catch {
        return [];
      } finally {
        airportOptionsInflightRef.current.delete(query);
      }
    })();
    airportOptionsInflightRef.current.set(query, request);
    const filtered = await request;
    airportOptionsCacheRef.current.set(query, filtered);
    if (airportQueryRef.current === query) {
      setAirportOptions(filtered);
    }
    return filtered;
  }

  function findAirportByCode(code, options = airportOptions) {
    const normalized = normalizeAirportCode(code);
    if (!normalized) return null;
    return (
      options.find(
        (item) => normalizeAirportCode(item?.iatacode) === normalized,
      ) || null
    );
  }

  async function resolveAirport(code) {
    const trimmed = normalizeAirportCode(code);
    if (!trimmed) return null;
    if (airportCacheRef.current.has(trimmed)) {
      return airportCacheRef.current.get(trimmed);
    }
    if (airportInflightRef.current.has(trimmed)) {
      return airportInflightRef.current.get(trimmed);
    }
    const request = (async () => {
      try {
        const data = await getAirportByCode(trimmed);
        const list = Array.isArray(data) ? data : [];
        const match =
          list.find(
            (item) => normalizeAirportCode(item?.iatacode) === trimmed,
          ) || list[0];
        if (!match) return null;
        const result = {
          code: normalizeAirportCode(match?.iatacode || trimmed),
          name: String(match?.name || "").trim(),
        };
        airportCacheRef.current.set(trimmed, result);
        return result;
      } catch {
        return null;
      } finally {
        airportInflightRef.current.delete(trimmed);
      }
    })();
    airportInflightRef.current.set(trimmed, request);
    return request;
  }

  async function handleAirportCodeInput(rowIndex, field, value) {
    const code = extractAirportCode(value);
    const nameField =
      field === "originAirportCode"
        ? "originAirportName"
        : "destinationAirportName";
    if (!code) {
      setAirportOptions([]);
      setAirFreightRows((rows) =>
        rows.map((row, idx) =>
          idx === rowIndex ? { ...row, [nameField]: "" } : row,
        ),
      );
      return;
    }
    void loadAirportOptions(code);
    if (code.length < 3) return;
    let match = findAirportByCode(code);
    if (!match) {
      const list = await loadAirportOptions(code);
      match = findAirportByCode(code, list);
    }
    const airport = match
      ? {
          code: normalizeAirportCode(match?.iatacode || code),
          name: String(match?.name || "").trim(),
        }
      : await resolveAirport(code);
    if (!airport) return;
    setAirFreightRows((rows) =>
      rows.map((row, idx) =>
        idx === rowIndex
          ? {
              ...row,
              [field]: airport.code || code,
              [nameField]: airport.name || "",
            }
          : row,
      ),
    );
  }

  async function handleFinalDestinationInput(rowIndex, field, value) {
    const code = extractAirportCode(value);
    if (!code) return;
    void loadAirportOptions(code);
    if (code.length < 3) return;
    let match = findAirportByCode(code);
    if (!match) {
      const list = await loadAirportOptions(code);
      match = findAirportByCode(code, list);
    }
    const airport = match
      ? {
          code: normalizeAirportCode(match?.iatacode || code),
          name: String(match?.name || "").trim(),
        }
      : await resolveAirport(code);
    if (!airport) return;
    const label = formatAirportLabel(airport.code || code, airport.name);
    setAirFreightRows((rows) =>
      rows.map((row, idx) =>
        idx === rowIndex ? { ...row, [field]: label } : row,
      ),
    );
  }

  const formatAirlineOptionLabel = (airline) => {
    const code = String(airline?.id || "").trim();
    const name = String(airline?.name || "").trim();
    if (!code && !name) return "";
    if (!name) return code;
    return `${code} - ${name}`;
  };

  const formatAirlineValue = (airline) => {
    const code = String(airline?.id || "").trim();
    const name = String(airline?.name || "").trim();
    if (!code && !name) return "";
    if (!name) return code;
    return `${code} - (${name})`;
  };

  const extractAirlineCode = (value) => {
    const raw = String(value || "");
    return raw.split("-")[0].trim();
  };

  const findAirlineByCode = (code) => {
    const normalized = extractAirlineCode(code).toLowerCase();
    if (!normalized) return null;
    return (
      (airlinesData || []).find(
        (item) => String(item?.id || "").toLowerCase() === normalized,
      ) || null
    );
  };

  const applyAirlineSelection = (value) => {
    const match = findAirlineByCode(value);
    return match ? formatAirlineValue(match) : value;
  };

  const handleAirlineInput = (value) => {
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
        const label = formatAirlineOptionLabel(item);
        return {
          value: label,
          label,
        };
      })
      .filter((item) => item.value);
    setAirlineOptions(matches);
  };

  function updateRowField(setter, rowIndex, field, value) {
    setter((rows) =>
      rows.map((row, idx) =>
        idx === rowIndex ? { ...row, [field]: value } : row,
      ),
    );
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
    updateRowField(setter, rowIndex, codeField, normalized);
    void loadChargeCodeOptions(normalized);
    const match = findChargeCodeByCode(normalized);
    if (match?.itemDescription) {
      updateRowField(setter, rowIndex, nameField, match.itemDescription);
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
    updateRowField(setter, rowIndex, codeField, match.itemCode || normalized);
    if (match.itemDescription) {
      updateRowField(setter, rowIndex, nameField, match.itemDescription);
    }
  }

  useEffect(() => {
    const now = new Date();
    const dateOfIssue = now.toISOString().slice(0, 10);
    const timeOfIssue = now.toISOString().slice(11, 16);
    setHeader((h) => ({
      ...h,
      dateOfIssue: h.dateOfIssue || dateOfIssue,
      timeOfIssue: h.timeOfIssue || timeOfIssue,
    }));

    if (isEdit) return;

    const fetchQuotationNo = async () => {
      if (header.quotationNo) return;
      try {
        const token = getToken();
        const result = await getNextQuotationNumber(token, "AirImport");
        if (result?.quotationNo) {
          setHeader((h) => ({
            ...h,
            quotationNo: h.quotationNo || result.quotationNo,
            subQuotationNo: h.subQuotationNo || result.quotationNo,
          }));
        }
      } catch {
        // fallback: keep empty if API fails; backend will generate on submit
      }
    };
    fetchQuotationNo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit]);

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    const fetchExisting = async () => {
      setLoading(true);
      setError("");
      try {
        const token = getToken();
        const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
        const res = await fetch(`${API_URL}/api/quotations/air-import/${id}/preview`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error("Failed to load quotation");
        const data = await res.json();
        if (cancelled) return;
        const hdr = data.header || {};
        setHeader((h) => ({
          ...h,
          ...hdr,
          dateOfIssue: normalizeDateInput(hdr.dateOfIssue || h.dateOfIssue),
          quotationEffective: normalizeDateInput(hdr.quotationEffective || h.quotationEffective),
          quotationValid: normalizeDateInput(hdr.quotationValid || h.quotationValid),
          quotationNo: hdr.quotationNo || h.quotationNo,
          quotationStatus: hdr.quotationStatus || h.quotationStatus,
          rejectionReason: hdr.rejectionReason || "",
        }));
        const rows = data.airFreightCharge?.rows || [];
        const mappedRows = rows.map((row) => ({
          ...row,
          ratePlus300Kg: row.ratePlus300Kg ?? "",
          frequency: row.frequency ?? "",
          effectiveRate: normalizeDateInput(row.effectiveRate),
          validityRate: normalizeDateInput(row.validityRate),
        }));
        setAirFreightRows(mappedRows.length ? mappedRows : [{ ...emptyAirFreightRow }]);
        setLocalChargeRows(data.localCharge?.rows?.length ? data.localCharge.rows : [{ ...emptyLocalChargeRow }]);
        setCustomsRows(data.customsClearance?.rows?.length ? data.customsClearance.rows : [{ ...emptyCustomsRow }]);
        setTransportRows(data.transportCharge?.rows?.length ? data.transportCharge.rows : [{ ...emptyTransportRow }]);
        setOthersRows(data.othersCharge?.rows?.length ? data.othersCharge.rows : [{ ...emptyOthersRow }]);
        setCreditTermDays(data.creditTermDays ?? 30);
        setFhlFwbAmount(data.airFreightCharge?.remarks?.fhlFwbAmount ?? "");
        setAirFreightAdditionalRemark(data.airFreightCharge?.remarks?.additionalRemark || "");
        setSignatureProposed(data.signatureProposed || { name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
        setSignatureApproved(data.signatureApproved || { name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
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
    const nextEffective = header.quotationEffective || "";
    const nextValid = header.quotationValid || "";
    setAirFreightRows((rows) =>
      rows.map((row) => ({
        ...row,
        effectiveRate: nextEffective,
        validityRate: nextValid,
      })),
    );
  }, [header.quotationEffective, header.quotationValid]);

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
    const nextName = buildAttentionDisplayName(header);
    if (!nextName) return;
    setSignatureApproved((prev) =>
      prev.name === nextName ? prev : { ...prev, name: nextName },
    );
  }, [
    header.attentionTitle,
    header.attentionSurname,
    header.attentionName,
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
    header.phoneNumber,
    header.officeNumber,
    header.ext,
    header.consignedShipmentBy,
  ]);

  // Add/Remove/Update row handlers
  const addRow = (rows, setRows, emptyRow) => setRows([...rows, { ...emptyRow }]);
  const removeRow = (rows, setRows, idx) => setRows(rows.length > 1 ? rows.filter((_, i) => i !== idx) : rows);
  const updateRow = (rows, setRows, idx, field, value) => setRows(rows.map((row, i) => i === idx ? { ...row, [field]: value } : row));

  function parseNumber(val) {
    if (val === null || val === undefined || val === "") return undefined;
    const n = Number(val);
    return isNaN(n) ? undefined : n;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    const token = getToken();

    // No required fields, so just send as-is (convert empty string to undefined for numbers)
    const airFreightRowsNum = airFreightRows.map(row => ({
      ...row,
      min: row.min === "" ? undefined : Number(row.min),
      rateMinus45Kg: row.rateMinus45Kg === "" ? undefined : Number(row.rateMinus45Kg),
      ratePlus45Kg: row.ratePlus45Kg === "" ? undefined : Number(row.ratePlus45Kg),
      ratePlus100Kg: row.ratePlus100Kg === "" ? undefined : Number(row.ratePlus100Kg),
      ratePlus300Kg: row.ratePlus300Kg === "" ? undefined : Number(row.ratePlus300Kg),
      ratePlus500Kg: row.ratePlus500Kg === "" ? undefined : Number(row.ratePlus500Kg),
      ratePlus1000Kg: row.ratePlus1000Kg === "" ? undefined : Number(row.ratePlus1000Kg),
      ssc: row.ssc === "" ? undefined : row.ssc,
      fsc: row.fsc === "" ? undefined : row.fsc,
      effectiveRate: row.effectiveRate || undefined,
      validityRate: row.validityRate || undefined,
    }));
    const localChargeRowsNum = localChargeRows.map(row => ({
      ...row,
      minimum: row.minimum === "" ? undefined : Number(row.minimum),
      overMinimum: row.overMinimum === "" ? undefined : Number(row.overMinimum),
    }));
    const customsRowsNum = customsRows.map(row => ({
      ...row,
      chargeRate: row.chargeRate === "" ? undefined : Number(row.chargeRate),
    }));
    const transportRowsNum = transportRows.map(row => ({
      ...row,
      wheels4: row.wheels4 === "" ? undefined : Number(row.wheels4),
      wheels6: row.wheels6 === "" ? undefined : Number(row.wheels6),
      wheels10: row.wheels10 === "" ? undefined : Number(row.wheels10),
      trailer20: row.trailer20 === "" ? undefined : Number(row.trailer20),
      trailer40: row.trailer40 === "" ? undefined : Number(row.trailer40),
    }));
    const othersRowsNum = othersRows.map(row => ({
      ...row,
      chargeRate: row.chargeRate === "" ? undefined : Number(row.chargeRate),
    }));
    const headerForSubmit = isEdit
      ? {
          ...header,
          quotationStatus: "Pending",
          rejectionReason: "",
        }
      : header;
    const payload = {
      type: "AirImport",
      header: headerForSubmit,
      airFreightCharge: {
        rows: airFreightRowsNum,
        remarks: {
          cancellationRemarkText: "***Any cancellation/ amend/ no show is subject to additional charges once booking is made***",
          sscFscRemarkText: "- Above SSC & FSC is subject to change per Airline's announcement.",
          fhlFwbCurrency: "THB",
          fhlFwbAmount: fhlFwbAmount === "" ? undefined : Number(fhlFwbAmount),
          fhlFwbPerText: "per HAWB.",
          additionalRemark: airFreightAdditionalRemark === "" ? undefined : airFreightAdditionalRemark,
        }
      },
      localCharge: { rows: localChargeRowsNum },
      customsClearance: { rows: customsRowsNum },
      transportCharge: { rows: transportRowsNum },
      othersCharge: { rows: othersRowsNum },
      creditTermDays: creditTermDays === "" ? undefined : Number(creditTermDays),
      signatureProposed,
      signatureApproved,
    };

    try {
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
        ? `${API_URL}/api/quotations/air-import/${id}`
        : `${API_URL}/api/air-import-quotations`;
      const res = await fetch(endpoint, {
        method: isEdit ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payloadWithOwner)
      });
      if (!res.ok) throw new Error("Failed to save quotation");
      setSuccess(isEdit ? "Air Import Quotation updated successfully!" : "Air Import Quotation saved successfully!");
      Modal.success({
        title: isEdit ? "Quotation Updated" : "Quotation Created",
        content: isEdit
          ? "Air Import Quotation updated and submitted for approval."
          : "Air Import Quotation saved successfully!",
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
      setError(err.message || "Failed to save quotation");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="wice-quotation-form"
      style={{
        background: WICE_COLORS.background,
        minHeight: "100vh",
        fontFamily: FONT_FAMILY,
        padding: "32px 0",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          background: "#fff",
          borderRadius: 18,
          boxShadow: "0 4px 24px 0 rgba(0,0,0,0.07)",
          padding: 40,
          border: `1px solid ${WICE_COLORS.border}`,
        }}
      >
        <h1
          style={{
            color: WICE_COLORS.primary,
            fontWeight: 700,
            fontSize: 30,
            marginBottom: 32,
            letterSpacing: 0.5,
            textAlign: "center",
            fontFamily: FONT_FAMILY,
          }}
        >
          {isEdit ? "Edit Air Import Quotation" : "Air Import Quotation Form"}
        </h1>
        <datalist id={AIRPORT_DATALIST_ID}>
          {airportOptions.map((airport) => {
            const code = normalizeAirportCode(airport?.iatacode || "");
            if (!code) return null;
            return (
              <option
                key={`${code}-${airport?.name || ""}`}
                value={code}
                label={code}
              />
            );
          })}
        </datalist>
        <datalist id={AIRLINE_DATALIST_ID}>
          {airlineOptions.map((airline) => (
            <option
              key={airline.value}
              value={airline.value}
              label={airline.label || airline.value}
            />
          ))}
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

        {error && (
          <div style={{
            background: `${WICE_COLORS.error}15`,
            border: `1px solid ${WICE_COLORS.error}`,
            color: WICE_COLORS.error,
            padding: "12px 16px",
            borderRadius: 8,
            marginBottom: 24,
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        {header.rejectionReason && (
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
            {header.rejectionReason}
          </div>
        )}

        {/* Success notification handled by Modal.success */}

        <form onSubmit={handleSubmit}>
          {/* Header Block */}
          <div style={{
            background: "linear-gradient(135deg, #F4F8FB 0%, #E8F0F8 100%)",
            border: `1px solid ${WICE_COLORS.border}`,
            borderRadius: 12,
            padding: 24,
            marginBottom: 32
          }}>
            <h3 style={{
              color: WICE_COLORS.primary,
              fontWeight: 600,
              fontSize: 18,
              marginBottom: 16,
              borderBottom: `2px solid ${WICE_COLORS.secondary}`,
              paddingBottom: 8
            }}>
              Quotation Details
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <div>
                {[
                  ["Date of Issue (Quotation)", "dateOfIssue", "date"],
                  ["Time of Issue (Quotation)", "timeOfIssue", "time"],
                  ["Quotation No.", "quotationNo"],
                  ["Revision No.", "subQuotationNo"],
                  ["Quotation Status", "quotationStatus"],
                  ["Incoterm", "incoterm"],
                  ["Quotation Effective", "quotationEffective", "date"],
                  ["Quotation Valid", "quotationValid", "date"],
                  ["Shipment Type", "shipmentType"],
                ].map(([label, key, type]) => {
                  const isAutoField = ["dateOfIssue", "timeOfIssue", "quotationNo", "subQuotationNo"].includes(key);
                  const isReadOnly = isAutoField;
                  return (
                  <div key={key} style={{ marginBottom: 12 }}>
                    <label style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4
                    }}>
                      {label}
                    </label>
                    {key === "quotationStatus" ? (
                      <select
                        value={header[key] || "Pending"}
                        onChange={e => setHeader({ ...header, [key]: e.target.value })}
                        disabled={isSales}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: `1px solid ${WICE_COLORS.border}`,
                          borderRadius: 6,
                          fontSize: 14,
                          transition: "all 0.2s",
                          background: isSales ? "#F5F7FA" : "#fff"
                        }}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Postponed">Postponed</option>
                        <option value="Cancelled">Cancelled</option>
                        <option value="Won">Won</option>
                        <option value="Lost">Lost</option>
                      </select>
                    ) : key === "incoterm" ? (
                      <select
                        value={header[key] || ""}
                        onChange={e => setHeader({ ...header, [key]: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: `1px solid ${WICE_COLORS.border}`,
                          borderRadius: 6,
                          fontSize: 14,
                          transition: "all 0.2s",
                          background: "#fff"
                        }}
                      >
                        <option value="">Select</option>
                        <option value="EXW">EXW</option>
                        <option value="FCA">FCA</option>
                        <option value="FAS">FAS</option>
                        <option value="FOB">FOB</option>
                        <option value="CFR">CFR</option>
                        <option value="CIF">CIF</option>
                        <option value="CPT">CPT</option>
                        <option value="CIP">CIP</option>
                        <option value="DAP">DAP</option>
                        <option value="DPU">DPU</option>
                        <option value="DDP">DDP</option>
                      </select>
                    ) : key === "shipmentType" ? (
                      <select
                        value={header[key]}
                        onChange={e => setHeader({ ...header, [key]: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: `1px solid ${WICE_COLORS.border}`,
                          borderRadius: 6,
                          fontSize: 14,
                          transition: "all 0.2s",
                          background: "#fff"
                        }}
                      >
                        <option value="">Select</option>
                        <option value="FCL">FCL</option>
                        <option value="LCL">LCL</option>
                        <option value="HA">HA</option>
                      </select>
                    ) : (
                      <input
                        type={type || "text"}
                        value={header[key]}
                        onChange={e => setHeader({ ...header, [key]: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: `1px solid ${WICE_COLORS.border}`,
                          borderRadius: 6,
                          fontSize: 14,
                          transition: "all 0.2s",
                          background: isReadOnly ? "#F5F7FA" : "#fff"
                        }}
                        readOnly={isReadOnly}
                      />
                    )}
                  </div>
                );
                })}
              </div>
              <div>
                {[
                  ["Customer Name", "customerName"],
                  ["Vertical", "verticalCustomer"],
                  ["Consigned Shipment By", "consignedShipmentBy"],
                  ["Vertical (Consigned Shipment By)", "verticalConsigned"],
                  ["Actual Customer", "actualCustomer"],
                  ["Vertical", "verticalActual"],
                  ["Attention Title", "attentionTitle"],
                  ["Attention Name", "attentionName"],
                  ["Attention Surname", "attentionSurname"],
                  ["Attention Nickname", "attentionNickname"],
                ].map(([label, key]) => (
                  <div key={key} style={{ marginBottom: 12 }}>
                    <label style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4
                    }}>
                      {label}
                    </label>
                    {key === "attentionTitle" ? (
                      <select
                        value={header[key]}
                        onChange={e => setHeader({ ...header, [key]: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: `1px solid ${WICE_COLORS.border}`,
                          borderRadius: 6,
                          fontSize: 14,
                          transition: "all 0.2s",
                          background: "#fff"
                        }}
                      >
                        <option value=""></option>
                        <option value="Mr.">Mr.</option>
                        <option value="Ms">Ms</option>
                        <option value="Mrs.">Mrs.</option>
                        <option value="K.">K.</option>
                      </select>
                    ) : (
                      <input
                        value={header[key]}
                        onChange={e => setHeader({ ...header, [key]: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: `1px solid ${WICE_COLORS.border}`,
                          borderRadius: 6,
                          fontSize: 14,
                          transition: "all 0.2s",
                          background: "#fff"
                        }}
                      />
                    )}
                  </div>
                ))}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4
                    }}>
                      Phone Number
                    </label>
                    <input
                      value={header.phoneNumber}
                      onChange={e => setHeader({ ...header, phoneNumber: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        border: `1px solid ${WICE_COLORS.border}`,
                        borderRadius: 6,
                        fontSize: 14,
                        background: "#fff"
                      }}
                    />
                  </div>
                  <div>
                    <label style={{
                      display: "block",
                      color: WICE_COLORS.text,
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 4
                    }}>
                      Office Number
                    </label>
                    <input
                      value={header.officeNumber}
                      onChange={e => setHeader({ ...header, officeNumber: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        border: `1px solid ${WICE_COLORS.border}`,
                        borderRadius: 6,
                        fontSize: 14,
                        background: "#fff"
                      }}
                    />
                  </div>
                </div>
                <div style={{ marginTop: 12 }}>
                  <label style={{
                    display: "block",
                    color: WICE_COLORS.text,
                    fontSize: 14,
                    fontWeight: 500,
                    marginBottom: 4
                  }}>
                    Extension
                  </label>
                  <input
                    value={header.ext}
                    onChange={e => setHeader({ ...header, ext: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff"
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <p style={{
              color: WICE_COLORS.text,
              fontSize: 15,
              lineHeight: 1.6,
              fontFamily: FONT_FAMILY
            }}>
              Firstly, we really appreciate you so much for your inquiry. We would like to offer you our import rate as per the following details:
            </p>
          </div>

          {/* Air Freight Charge Table */}
          <div style={{ marginBottom: 32 }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16
            }}>
              <h3 style={{
                color: WICE_COLORS.primary,
                fontWeight: 600,
                fontSize: 20,
                margin: 0
              }}>
                1) Air Freight Charge
              </h3>
              <button
                type="button"
                onClick={() => addRow(airFreightRows, setAirFreightRows, emptyAirFreightRow)}
                style={{
                  background: WICE_COLORS.primary,
                  color: "#fff",
                  border: "none",
                  padding: "8px 20px",
                  borderRadius: 6,
                  fontWeight: 500,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: 14,
                  transition: "all 0.2s"
                }}
                onMouseOver={(e) => e.target.style.background = WICE_COLORS.secondary}
                onMouseOut={(e) => e.target.style.background = WICE_COLORS.primary}
              >
                <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Add Row
              </button>
            </div>
            <div style={{ overflowX: "auto", border: `1px solid ${WICE_COLORS.border}`, borderRadius: 8 }}>
              <table style={{ minWidth: 1700, width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{
                    background: "linear-gradient(135deg, #005BAC 0%, #00ADEF 100%)",
                    color: "#fff",
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: 0.5
                  }}>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Origin Code</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Origin Name</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Dest. Code</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Dest. Name</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Transit</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Place of Receive</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Currency</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Min</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>-45 Kg</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>+45 Kg</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>+100 Kg</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>+300 Kg</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>+500 Kg</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>+1,000 Kg</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>SSC/KG</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>FSC/KG</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Airline</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Frequency</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Effective Date</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Valid Date</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Inquiry No</th>
                    <th style={{ padding: "12px", textAlign: "left", borderBottom: `1px solid ${WICE_COLORS.border}` }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {airFreightRows.map((row, i) => (
                    <tr key={i} style={{
                      borderBottom: `1px solid ${WICE_COLORS.border}`,
                      background: i % 2 === 0 ? "#fff" : "#F9FAFC"
                    }}>
                      {Object.keys(emptyAirFreightRow).map((field) => {
                        const isRateField = [
                          "min",
                          "rateMinus45Kg",
                          "ratePlus45Kg",
                          "ratePlus100Kg",
                          "ratePlus300Kg",
                          "ratePlus500Kg",
                          "ratePlus1000Kg",
                        ].includes(field);
                        const isAirportCodeField =
                          field === "originAirportCode" ||
                          field === "destinationAirportCode";
                        const isFinalDestinationField =
                          field === "finalDestination" || field === "placeOfReceive";
                        const isAirlineField = field === "airline";
                        const listId =
                          isAirportCodeField || isFinalDestinationField
                            ? AIRPORT_DATALIST_ID
                            : isAirlineField
                              ? AIRLINE_DATALIST_ID
                            : undefined;
                        return (
                          <td key={field} style={{ padding: "8px" }}>
                            {field === "effectiveRate" || field === "validityRate" ? (
                              <input
                                type="date"
                                value={row[field]}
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
                            ) : field === "currency" ? (
                              <select
                                value={row[field]}
                                onChange={(e) =>
                                  updateRow(
                                    airFreightRows,
                                    setAirFreightRows,
                                    i,
                                    field,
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
                            ) : (
                              <input
                                type={isRateField ? "number" : "text"}
                                {...(isRateField ? { min: 0, step: "any" } : {})}
                                value={row[field]}
                                list={listId}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  const sanitized = isRateField
                                    ? normalizePositiveNumberInput(raw)
                                    : raw;
                                  const value = isAirportCodeField
                                    ? extractAirportCode(raw)
                                    : sanitized;
                                  const nextValue =
                                    isAirlineField && raw.includes(" - ")
                                      ? applyAirlineSelection(raw)
                                      : value;
                                  updateRow(airFreightRows, setAirFreightRows, i, field, nextValue);
                                  if (isAirportCodeField) {
                                    handleAirportCodeInput(i, field, value);
                                  }
                                  if (isFinalDestinationField) {
                                    handleFinalDestinationInput(i, field, value);
                                  }
                                  if (isAirlineField) {
                                    handleAirlineInput(raw);
                                  }
                                }}
                                onBlur={(e) => {
                                  if (isAirportCodeField) {
                                    handleAirportCodeInput(i, field, e.target.value);
                                  }
                                  if (isFinalDestinationField) {
                                    handleFinalDestinationInput(i, field, e.target.value);
                                  }
                                  if (isAirlineField) {
                                    const formatted = applyAirlineSelection(e.target.value);
                                    updateRow(
                                      airFreightRows,
                                      setAirFreightRows,
                                      i,
                                      field,
                                      formatted,
                                    );
                                    handleAirlineInput(e.target.value);
                                  }
                                }}
                                style={{
                                  width: "100%",
                                  padding: "6px 8px",
                                  border: `1px solid ${WICE_COLORS.border}`,
                                  borderRadius: 4,
                                  fontSize: 13,
                                  textAlign: isRateField ? "right" : "left",
                                  background: "#fff",
                                }}
                              />
                            )}
                          </td>
                        );
                      })}
                      <td style={{ padding: "8px", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => removeRow(airFreightRows, setAirFreightRows, i)}
                          disabled={airFreightRows.length === 1}
                          style={{
                            background: airFreightRows.length === 1 ? "#f5f5f5" : "#fff",
                            color: airFreightRows.length === 1 ? "#999" : WICE_COLORS.error,
                            border: `1px solid ${airFreightRows.length === 1 ? "#ddd" : WICE_COLORS.error}`,
                            padding: "4px 12px",
                            borderRadius: 4,
                            cursor: airFreightRows.length === 1 ? "not-allowed" : "pointer",
                            fontSize: 13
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

            {/* Air Freight Remarks */}
            <div style={{
              marginTop: 16,
              padding: 16,
              background: "#F8FBFF",
              border: `1px solid ${WICE_COLORS.border}`,
              borderRadius: 8,
              fontSize: 14
            }}>
              <div style={{ fontWeight: 600, marginBottom: 8, color: WICE_COLORS.primary }}>
                Remarks:
              </div>
              <div style={{ marginBottom: 4 }}>
                ***Any cancellation/ amend/ no show is subject to additional charges once booking is made***
              </div>
              <div style={{ marginBottom: 8 }}>
                - Above SSC & FSC is subject to change per Airline's announcement.
              </div>
              <div style={{ display: "flex", alignItems: "center" }}>
                <span>- Rate subject to FHL / FWB:</span>
                <span style={{ fontWeight: 600, margin: "0 4px 0 8px" }}>THB</span>
                <input
                  value={fhlFwbAmount}
                  onChange={e => setFhlFwbAmount(e.target.value)}
                  style={{
                    width: 80,
                    padding: "4px 8px",
                    border: `1px solid ${WICE_COLORS.border}`,
                    borderRadius: 4,
                    margin: "0 4px",
                    fontSize: 14,
                    background: "#FFF8E1"
                  }}
                />
                <span>per HAWB.</span>
              </div>
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6, color: WICE_COLORS.text }}>
                  Additional Remark
                </div>
                <textarea
                  value={airFreightAdditionalRemark}
                  onChange={(e) => setAirFreightAdditionalRemark(e.target.value)}
                  rows={2}
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    border: `1px solid ${WICE_COLORS.border}`,
                    borderRadius: 6,
                    fontSize: 13,
                    background: "#fff",
                    resize: "vertical",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Local Charge Table */}
          <div style={{ marginBottom: 32 }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16
            }}>
              <h3 style={{
                color: WICE_COLORS.primary,
                fontWeight: 600,
                fontSize: 20,
                margin: 0
              }}>
                2) Local Charge
              </h3>
              <button
                type="button"
                onClick={() => addRow(localChargeRows, setLocalChargeRows, emptyLocalChargeRow)}
                style={{
                  background: WICE_COLORS.primary,
                  color: "#fff",
                  border: "none",
                  padding: "8px 20px",
                  borderRadius: 6,
                  fontWeight: 500,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: 14
                }}
                onMouseOver={(e) => e.target.style.background = WICE_COLORS.secondary}
                onMouseOut={(e) => e.target.style.background = WICE_COLORS.primary}
              >
                <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Add Row
              </button>
            </div>
            <div style={{ overflowX: "auto", border: `1px solid ${WICE_COLORS.border}`, borderRadius: 8 }}>
              <table style={{ minWidth: 900, width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{
                    background: "linear-gradient(135deg, #005BAC 0%, #00ADEF 100%)",
                    color: "#fff",
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: 0.5
                  }}>
                    <th style={{ padding: "12px", textAlign: "left" }}>Item Charge Code</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Item Charge Name</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Currency</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Minimum</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Over minimum</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Unit</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Remarks</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {localChargeRows.map((row, i) => (
                    <tr key={i} style={{
                      borderBottom: `1px solid ${WICE_COLORS.border}`,
                      background: i % 2 === 0 ? "#fff" : "#F9FAFC"
                    }}>
                      {Object.keys(emptyLocalChargeRow).map((field) => (
                        <td key={field} style={{ padding: "8px" }}>
                          {field === "code" ? (
                            <input
                              list={CHARGE_CODE_DATALIST_ID}
                              value={row[field] || ""}
                              onChange={(e) =>
                                handleChargeCodeInputChange(
                                  setLocalChargeRows,
                                  i,
                                  "code",
                                  "name",
                                  e.target.value,
                                )
                              }
                              onBlur={(e) =>
                                handleChargeCodeBlur(
                                  setLocalChargeRows,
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
                          ) : field === "currency" ? (
                            <select
                              value={row[field]}
                              onChange={e =>
                                updateRow(localChargeRows, setLocalChargeRows, i, field, e.target.value)
                              }
                              style={{
                                width: "100%",
                                padding: "6px 8px",
                                border: `1px solid ${WICE_COLORS.border}`,
                                borderRadius: 4,
                                fontSize: 13,
                                background: "#fff"
                              }}
                            >
                              {CURRENCIES.map((currency) => (
                                <option key={currency} value={currency}>
                                  {currency}
                                </option>
                              ))}
                            </select>
                          ) : field === "unit" ? (
                            <select
                              value={row[field]}
                              onChange={e => updateRow(localChargeRows, setLocalChargeRows, i, field, e.target.value)}
                              style={{
                                width: "100%",
                                padding: "6px 8px",
                                border: `1px solid ${WICE_COLORS.border}`,
                                borderRadius: 4,
                                fontSize: 13,
                                background: "#fff"
                              }}
                            >
                              <option value=""></option>
                              {UNIT_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              value={row[field]}
                              onChange={e => updateRow(localChargeRows, setLocalChargeRows, i, field, e.target.value)}
                              style={{
                                width: "100%",
                                padding: "6px 8px",
                                border: `1px solid ${WICE_COLORS.border}`,
                                borderRadius: 4,
                                fontSize: 13,
                                textAlign: ["minimum","overMinimum"].includes(field) ? "right" : "left",
                                background: "#fff"
                              }}
                            />
                          )}
                        </td>
                      ))}
                      <td style={{ padding: "8px", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => removeRow(localChargeRows, setLocalChargeRows, i)}
                          disabled={localChargeRows.length === 1}
                          style={{
                            background: localChargeRows.length === 1 ? "#f5f5f5" : "#fff",
                            color: localChargeRows.length === 1 ? "#999" : WICE_COLORS.error,
                            border: `1px solid ${localChargeRows.length === 1 ? "#ddd" : WICE_COLORS.error}`,
                            padding: "4px 12px",
                            borderRadius: 4,
                            cursor: localChargeRows.length === 1 ? "not-allowed" : "pointer",
                            fontSize: 13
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
          </div>

          {/* Customs Clearance Charge Table */}
          <div style={{ marginBottom: 32 }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16
            }}>
              <h3 style={{
                color: WICE_COLORS.primary,
                fontWeight: 600,
                fontSize: 20,
                margin: 0
              }}>
                3) Customs Clearance Charge
              </h3>
              <button
                type="button"
                onClick={() => addRow(customsRows, setCustomsRows, emptyCustomsRow)}
                style={{
                  background: WICE_COLORS.primary,
                  color: "#fff",
                  border: "none",
                  padding: "8px 20px",
                  borderRadius: 6,
                  fontWeight: 500,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: 14
                }}
                onMouseOver={(e) => e.target.style.background = WICE_COLORS.secondary}
                onMouseOut={(e) => e.target.style.background = WICE_COLORS.primary}
              >
                <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Add Row
              </button>
            </div>
            <div style={{ overflowX: "auto", border: `1px solid ${WICE_COLORS.border}`, borderRadius: 8 }}>
              <table style={{ minWidth: 900, width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{
                    background: "linear-gradient(135deg, #005BAC 0%, #00ADEF 100%)",
                    color: "#fff",
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: 0.5
                  }}>
                    <th style={{ padding: "12px", textAlign: "left" }}>Item Charge Code</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Item Charge Name</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Currency</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Charge Rate</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Unit</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Remarks</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customsRows.map((row, i) => (
                    <tr key={i} style={{
                      borderBottom: `1px solid ${WICE_COLORS.border}`,
                      background: i % 2 === 0 ? "#fff" : "#F9FAFC"
                    }}>
                      {Object.keys(emptyCustomsRow).map((field) => (
                        <td key={field} style={{ padding: "8px" }}>
                          {field === "code" ? (
                            <input
                              list={CHARGE_CODE_DATALIST_ID}
                              value={row[field] || ""}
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
                          ) : field === "currency" ? (
                            <select
                              value={row[field]}
                              onChange={e => updateRow(customsRows, setCustomsRows, i, field, e.target.value)}
                              style={{
                                width: "100%",
                                padding: "6px 8px",
                                border: `1px solid ${WICE_COLORS.border}`,
                                borderRadius: 4,
                                fontSize: 13,
                                background: "#fff"
                              }}
                            >
                              {CURRENCIES.map((currency) => (
                                <option key={currency} value={currency}>
                                  {currency}
                                </option>
                              ))}
                            </select>
                          ) : field === "unit" ? (
                            <select
                              value={row[field]}
                              onChange={e => updateRow(customsRows, setCustomsRows, i, field, e.target.value)}
                              style={{
                                width: "100%",
                                padding: "6px 8px",
                                border: `1px solid ${WICE_COLORS.border}`,
                                borderRadius: 4,
                                fontSize: 13,
                                background: "#fff"
                              }}
                            >
                              <option value=""></option>
                              {UNIT_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              value={row[field]}
                              onChange={e => updateRow(customsRows, setCustomsRows, i, field, e.target.value)}
                              style={{
                                width: "100%",
                                padding: "6px 8px",
                                border: `1px solid ${WICE_COLORS.border}`,
                                borderRadius: 4,
                                fontSize: 13,
                                textAlign: field === "chargeRate" ? "right" : "left",
                                background: "#fff"
                              }}
                            />
                          )}
                        </td>
                      ))}
                      <td style={{ padding: "8px", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => removeRow(customsRows, setCustomsRows, i)}
                          disabled={customsRows.length === 1}
                          style={{
                            background: customsRows.length === 1 ? "#f5f5f5" : "#fff",
                            color: customsRows.length === 1 ? "#999" : WICE_COLORS.error,
                            border: `1px solid ${customsRows.length === 1 ? "#ddd" : WICE_COLORS.error}`,
                            padding: "4px 12px",
                            borderRadius: 4,
                            cursor: customsRows.length === 1 ? "not-allowed" : "pointer",
                            fontSize: 13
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
          </div>

          {/* Transport Charge Table */}
          <div style={{ marginBottom: 32 }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16
            }}>
              <h3 style={{
                color: WICE_COLORS.primary,
                fontWeight: 600,
                fontSize: 20,
                margin: 0
              }}>
                4) Transport Charge
              </h3>
              <button
                type="button"
                onClick={() => addRow(transportRows, setTransportRows, emptyTransportRow)}
                style={{
                  background: WICE_COLORS.primary,
                  color: "#fff",
                  border: "none",
                  padding: "8px 20px",
                  borderRadius: 6,
                  fontWeight: 500,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: 14
                }}
                onMouseOver={(e) => e.target.style.background = WICE_COLORS.secondary}
                onMouseOut={(e) => e.target.style.background = WICE_COLORS.primary}
              >
                <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Add Row
              </button>
            </div>
            <div style={{ overflowX: "auto", border: `1px solid ${WICE_COLORS.border}`, borderRadius: 8 }}>
              <table style={{ minWidth: 1200, width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{
                    background: "linear-gradient(135deg, #005BAC 0%, #00ADEF 100%)",
                    color: "#fff",
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: 0.5
                  }}>
                    <th style={{ padding: "12px", textAlign: "left" }}>Item Charge Code</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Item Charge Name</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Currency</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>4 Wheels</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>6 Wheels</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>10 Wheels</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Trailer 20'</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Trailer 40'</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Container Type</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Unit</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Remarks</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Actions</th>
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
                      {Object.keys(emptyTransportRow).map((field) => {
                        const isTransportNumberField = [
                          "wheels4",
                          "wheels6",
                          "wheels10",
                          "trailer20",
                          "trailer40",
                        ].includes(field);
                        return (
                          <td key={field} style={{ padding: "8px" }}>
                            {field === "code" ? (
                              <input
                                list={CHARGE_CODE_DATALIST_ID}
                                value={row[field] || ""}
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
                            ) : field === "currency" ? (
                              <select
                                value={row[field]}
                                onChange={(e) =>
                                  updateRow(
                                    transportRows,
                                    setTransportRows,
                                    i,
                                    field,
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
                            ) : field === "containerType" ? (
                              <select
                                value={row[field]}
                                onChange={(e) =>
                                  updateRow(
                                    transportRows,
                                    setTransportRows,
                                    i,
                                    field,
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
                            ) : field === "unit" ? (
                              <select
                                value={row[field]}
                                onChange={(e) =>
                                  updateRow(
                                    transportRows,
                                    setTransportRows,
                                    i,
                                    field,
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
                            ) : (
                              <input
                                type={isTransportNumberField ? "number" : "text"}
                                {...(isTransportNumberField
                                  ? { min: 0, step: "any" }
                                  : {})}
                                value={row[field]}
                                onChange={(e) => {
                                  const nextValue = isTransportNumberField
                                    ? normalizePositiveNumberInput(e.target.value)
                                    : e.target.value;
                                  updateRow(
                                    transportRows,
                                    setTransportRows,
                                    i,
                                    field,
                                    nextValue,
                                  );
                                }}
                                style={{
                                  width: "100%",
                                  padding: "6px 8px",
                                  border: `1px solid ${WICE_COLORS.border}`,
                                  borderRadius: 4,
                                  fontSize: 13,
                                  textAlign: isTransportNumberField
                                    ? "right"
                                    : "left",
                                  background: "#fff",
                                }}
                              />
                            )}
                          </td>
                        );
                      })}
                      <td style={{ padding: "8px", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => removeRow(transportRows, setTransportRows, i)}
                          disabled={transportRows.length === 1}
                          style={{
                            background: transportRows.length === 1 ? "#f5f5f5" : "#fff",
                            color: transportRows.length === 1 ? "#999" : WICE_COLORS.error,
                            border: `1px solid ${transportRows.length === 1 ? "#ddd" : WICE_COLORS.error}`,
                            padding: "4px 12px",
                            borderRadius: 4,
                            cursor: transportRows.length === 1 ? "not-allowed" : "pointer",
                            fontSize: 13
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
            <div style={{
              marginTop: 16,
              padding: 16,
              background: "#F8FBFF",
              border: `1px solid ${WICE_COLORS.border}`,
              borderRadius: 8,
              fontSize: 14
            }}>
              <div style={{ fontWeight: 600, marginBottom: 8, color: WICE_COLORS.primary }}>
                If Any:
              </div>
              <div style={{ marginBottom: 4 }}>Chassis Detention</div>
              <div>
                *** Exclude any customs inspection, inspection for lift on/off and any additional charges if incurred which will be advised case by case or as per official receipt***
              </div>
            </div>
          </div>

          {/* Others Charge Table */}
          <div style={{ marginBottom: 32 }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16
            }}>
              <h3 style={{
                color: WICE_COLORS.primary,
                fontWeight: 600,
                fontSize: 20,
                margin: 0
              }}>
                5) Others Charge
              </h3>
              <button
                type="button"
                onClick={() => addRow(othersRows, setOthersRows, emptyOthersRow)}
                style={{
                  background: WICE_COLORS.primary,
                  color: "#fff",
                  border: "none",
                  padding: "8px 20px",
                  borderRadius: 6,
                  fontWeight: 500,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: 14
                }}
                onMouseOver={(e) => e.target.style.background = WICE_COLORS.secondary}
                onMouseOut={(e) => e.target.style.background = WICE_COLORS.primary}
              >
                <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Add Row
              </button>
            </div>
            <div style={{ overflowX: "auto", border: `1px solid ${WICE_COLORS.border}`, borderRadius: 8 }}>
              <table style={{ minWidth: 900, width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{
                    background: "linear-gradient(135deg, #005BAC 0%, #00ADEF 100%)",
                    color: "#fff",
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: 0.5
                  }}>
                    <th style={{ padding: "12px", textAlign: "left" }}>Item Charge Code</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Item Charge Name</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Currency</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Charge Rate</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Unit</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Remarks</th>
                    <th style={{ padding: "12px", textAlign: "left" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {othersRows.map((row, i) => (
                    <tr key={i} style={{
                      borderBottom: `1px solid ${WICE_COLORS.border}`,
                      background: i % 2 === 0 ? "#fff" : "#F9FAFC"
                    }}>
                      {Object.keys(emptyOthersRow).map((field) => (
                        <td key={field} style={{ padding: "8px" }}>
                          {field === "code" ? (
                            <input
                              list={CHARGE_CODE_DATALIST_ID}
                              value={row[field] || ""}
                              onChange={(e) =>
                                handleChargeCodeInputChange(
                                  setOthersRows,
                                  i,
                                  "code",
                                  "name",
                                  e.target.value,
                                )
                              }
                              onBlur={(e) =>
                                handleChargeCodeBlur(
                                  setOthersRows,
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
                          ) : field === "currency" ? (
                            <select
                              value={row[field]}
                              onChange={e => updateRow(othersRows, setOthersRows, i, field, e.target.value)}
                              style={{
                                width: "100%",
                                padding: "6px 8px",
                                border: `1px solid ${WICE_COLORS.border}`,
                                borderRadius: 4,
                                fontSize: 13,
                                background: "#fff"
                              }}
                            >
                              {CURRENCIES.map((currency) => (
                                <option key={currency} value={currency}>
                                  {currency}
                                </option>
                              ))}
                            </select>
                          ) : field === "unit" ? (
                            <select
                              value={row[field]}
                              onChange={e => updateRow(othersRows, setOthersRows, i, field, e.target.value)}
                              style={{
                                width: "100%",
                                padding: "6px 8px",
                                border: `1px solid ${WICE_COLORS.border}`,
                                borderRadius: 4,
                                fontSize: 13,
                                background: "#fff"
                              }}
                            >
                              <option value=""></option>
                              {UNIT_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              value={row[field]}
                              onChange={e => updateRow(othersRows, setOthersRows, i, field, e.target.value)}
                              style={{
                                width: "100%",
                                padding: "6px 8px",
                                border: `1px solid ${WICE_COLORS.border}`,
                                borderRadius: 4,
                                fontSize: 13,
                                textAlign: field === "chargeRate" ? "right" : "left",
                                background: "#fff"
                              }}
                            />
                          )}
                        </td>
                      ))}
                      <td style={{ padding: "8px", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => removeRow(othersRows, setOthersRows, i)}
                          disabled={othersRows.length === 1}
                          style={{
                            background: othersRows.length === 1 ? "#f5f5f5" : "#fff",
                            color: othersRows.length === 1 ? "#999" : WICE_COLORS.error,
                            border: `1px solid ${othersRows.length === 1 ? "#ddd" : WICE_COLORS.error}`,
                            padding: "4px 12px",
                            borderRadius: 4,
                            cursor: othersRows.length === 1 ? "not-allowed" : "pointer",
                            fontSize: 13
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
          </div>

          {/* Footer Section */}
          <div style={{
            border: `1px solid ${WICE_COLORS.border}`,
            borderRadius: 12,
            padding: 24,
            marginBottom: 32,
            background: "#F8FBFF"
          }}>
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
                <span style={{
                  fontWeight: 600,
                  color: WICE_COLORS.primary,
                  marginRight: 12,
                  fontSize: 16
                }}>
                  Credit Term:
                </span>
                <select
                  value={creditTermDays}
                  onChange={e => setCreditTermDays(e.target.value)}
                  style={{
                    width: 140,
                    padding: "8px 12px",
                    border: `1px solid ${WICE_COLORS.border}`,
                    borderRadius: 6,
                    marginRight: 8,
                    fontSize: 14,
                    background: "#FFF8E1"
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
                <div style={{
                  fontWeight: 600,
                  color: WICE_COLORS.primary,
                  marginBottom: 8,
                  fontSize: 16
                }}>
                  Remarks:
                </div>
                <div style={{ marginBottom: 8, fontSize: 14, color: WICE_COLORS.text }}>
                  - Rate are subject to Customs Fee/ OT, WICE Overtime, Storage Charge and excluding to any irregularity charge which will advise case by case, also subject to other charge as per receipt.
                </div>
              </div>

              <div style={{ fontSize: 14, color: WICE_COLORS.text, marginBottom: 24 }}>
                Hope the above offer is of interest to you and should you have any inquiry, please feel free to contact us. Look forward to serving you soon.
              </div>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 32,
              borderTop: `1px solid ${WICE_COLORS.border}`,
              paddingTop: 24
            }}>
              <div>
                <div style={{
                  fontWeight: 600,
                  color: WICE_COLORS.primary,
                  marginBottom: 16,
                  fontSize: 16
                }}>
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
                      setSignatureProposed({ ...signatureProposed, name: e.target.value });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff"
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
                      setSignatureProposed({ ...signatureProposed, company: e.target.value });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff"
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
                      setSignatureProposed({ ...signatureProposed, phoneNo: e.target.value });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff"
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
                      setSignatureProposed({ ...signatureProposed, officeNo: e.target.value });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff"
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
                      setSignatureProposed({ ...signatureProposed, ext: e.target.value });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff"
                    }}
                  />
                </div>
              </div>

              <div>
                <div style={{
                  fontWeight: 600,
                  color: WICE_COLORS.primary,
                  marginBottom: 16,
                  fontSize: 16
                }}>
                  Approved by
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: WICE_COLORS.text }}>
                    Name
                  </div>
                  <input
                    placeholder="Name"
                    value={signatureApproved.name}
                    onChange={e => {
                      approvedTouchedRef.current.name = true;
                      setSignatureApproved({ ...signatureApproved, name: e.target.value });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff"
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
                    onChange={e => {
                      approvedTouchedRef.current.company = true;
                      setSignatureApproved({ ...signatureApproved, company: e.target.value });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff"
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
                    onChange={e => {
                      approvedTouchedRef.current.phoneNo = true;
                      setSignatureApproved({ ...signatureApproved, phoneNo: e.target.value });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff"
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
                    onChange={e => {
                      approvedTouchedRef.current.officeNo = true;
                      setSignatureApproved({ ...signatureApproved, officeNo: e.target.value });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff"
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
                    onChange={e => {
                      approvedTouchedRef.current.ext = true;
                      setSignatureApproved({ ...signatureApproved, ext: e.target.value });
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: `1px solid ${WICE_COLORS.border}`,
                      borderRadius: 6,
                      fontSize: 14,
                      background: "#fff"
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div style={{ textAlign: "center" }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                background: loading ? "#ccc" : "linear-gradient(135deg, #005BAC 0%, #00ADEF 100%)",
                color: "#fff",
                border: "none",
                padding: "16px 48px",
                borderRadius: 8,
                fontWeight: 600,
                fontSize: 16,
                cursor: loading ? "not-allowed" : "pointer",
                transition: "all 0.3s",
                minWidth: 200,
                letterSpacing: 0.5
              }}
              onMouseOver={(e) => !loading && (e.target.style.transform = "translateY(-2px)", e.target.style.boxShadow = "0 8px 25px rgba(0, 91, 172, 0.3)")}
              onMouseOut={(e) => !loading && (e.target.style.transform = "translateY(0)", e.target.style.boxShadow = "none")}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <svg style={{ width: 20, height: 20, animation: "spin 1s linear infinite" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </span>
              ) : (isEdit ? "Update Quotation" : "Create Quotation")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
