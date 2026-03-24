export const INQUIRY_TYPE_OPTIONS = ["Bidding", "Regular", "Inquiry", "Spot"];
export const LOAD_TYPE_OPTIONS = ["FCL", "LCL"];
export const CONTAINER_TYPE_OPTIONS = ["DC", "DG", "HC", "RF", "OT"];
export const STACKABLE_OPTIONS = ["Yes", "No"];
export const LCL_UNIT_OPTIONS = ["Pallet", "Crate", "Case"];
export const HAZMAT_CLASS_OPTIONS = [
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
export const UNIT_OPTIONS = [
  "Per Container",
  "Per CBM",
  "Per RT",
  "Per Shipment",
  "Per Set",
];

export const CURRENCIES = [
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

export const DEFAULT_SURCHARGE_REMARK =
  "***Any cancellation/ amend/ no show is subject to additional charges once booking is made***";
export const DEFAULT_TRANSPORT_NOTE =
  "If Any:\n- Chassis Detention\n***Exclude any customs inspection, inspection for lift on/ off and any additional charges if incurred which will be advised case by case or as per official receipt***";
export const ORIGIN_DESCRIPTION =
  "Firstly, we really appreciate you so much for your inquiry. We would like to offer you our export rate as per the following details:";

export function createId(prefix = "row") {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function toNumber(value) {
  if (value === null || value === undefined || value === "") return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function toRoundedNumber(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round(toNumber(value) * factor) / factor;
}

export function formatNumber(value, digits = 2) {
  if (value === null || value === undefined || value === "") return "";
  return toNumber(value).toLocaleString(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function sanitizeDecimalInput(value) {
  const raw = String(value ?? "");
  let next = "";
  let seenDot = false;
  for (const ch of raw) {
    if (ch >= "0" && ch <= "9") {
      next += ch;
      continue;
    }
    if (ch === "." && !seenDot) {
      next += ch;
      seenDot = true;
    }
  }
  return next;
}

export function sanitizeIntegerInput(value) {
  return String(value ?? "").replace(/\D+/g, "");
}

export function sanitizeUNNumber(value) {
  const upper = String(value ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!upper) return "";
  if (upper === "U") return "U";
  if (upper.startsWith("UN")) {
    return `UN${upper.slice(2).replace(/\D+/g, "").slice(0, 4)}`;
  }
  const digits = upper.replace(/\D+/g, "").slice(0, 4);
  return `UN${digits}`;
}

export function isValidUNNumber(value) {
  const trimmed = String(value || "").trim().toUpperCase();
  if (!trimmed) return true;
  return /^UN\d{4}$/.test(trimmed);
}

export function createEmptyChargeRow(currency = "THB") {
  return {
    id: createId("charge"),
    itemChargeCode: "",
    itemChargeName: "",
    currency,
    rate20: "",
    quantity20: "",
    rate40: "",
    quantity40: "",
    rate45: "",
    quantity45: "",
    rateLCL: "",
    containerType: "",
    unit: "",
    remark: "",
    inquiryNo: "",
  };
}

export function createEmptyTransportRow(currency = "THB") {
  return {
    id: createId("transport"),
    itemChargeCode: "",
    itemChargeName: "",
    fromCity: "",
    fromAddress: "",
    toCity: "",
    toAddress: "",
    currency,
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
    remark: "",
  };
}

export function createEmptyOceanRow(currency = "USD") {
  return {
    id: createId("ocean"),
    placeOfReceiptCode: "",
    placeOfReceiptName: "",
    portOfLoadingCode: "",
    portOfLoadingName: "",
    portOfDischargeCode: "",
    portOfDischargeName: "",
    placeOfDeliveryCode: "",
    placeOfDeliveryName: "",
    finalDestination: "",
    currency,
    rate20: "",
    rate40: "",
    rate45: "",
    rateLCL: "",
    containerType: "",
    dimensionId: "",
    dimension: "",
    volumeCBM: "",
    shippingLine: "",
    etd: "",
    cls: "",
    transitTime: "",
    freetimeDEM: "",
    freetimeDET: "",
    freetimeDay: "",
    inquiryNo: "",
  };
}

export function createEmptyDimensionRow() {
  return {
    id: createId("dimension"),
    width: "",
    length: "",
    height: "",
  };
}

export function getDimensionString(row = {}) {
  const width = sanitizeDecimalInput(row.width);
  const length = sanitizeDecimalInput(row.length);
  const height = sanitizeDecimalInput(row.height);
  if (!width && !length && !height) return "";
  return [width || "0", length || "0", height || "0"].join(" * ");
}

export function calculateDimensionVolume(row = {}) {
  const width = toNumber(row.width);
  const length = toNumber(row.length);
  const height = toNumber(row.height);
  if (!width || !length || !height) return 0;
  return toRoundedNumber((width * length * height) / 1000000, 2);
}

export function getDimensionOptions(rows = []) {
  return rows
    .map((row) => ({
      id: row.id || createId("dimension"),
      dimension: getDimensionString(row),
      volumeCBM: calculateDimensionVolume(row),
    }))
    .filter((row) => row.dimension);
}

export function getContainerQuantities(cargoInformation = {}) {
  const quantities = cargoInformation.quantities || {};
  const quantity20 = toNumber(quantities.quantity20 || quantities["20"]);
  const quantity40 = toNumber(quantities.quantity40 || quantities["40"]);
  const quantity45 = toNumber(quantities.quantity45 || quantities["45"]);
  const total = quantity20 + quantity40 + quantity45;
  return {
    quantity20,
    quantity40,
    quantity45,
    total,
  };
}

export function getTotalVolume(cargoInformation = {}) {
  const rows = cargoInformation.dimensions || [];
  return toRoundedNumber(
    rows.reduce((sum, row) => sum + calculateDimensionVolume(row), 0),
    2,
  );
}

export function calculateChargeRowTotal(
  row = {},
  cargoInformation = {},
  loadType = "FCL",
) {
  const cargoQuantities = getContainerQuantities(cargoInformation);
  const hasRowQuantities =
    row.quantity20 !== undefined && row.quantity20 !== "" ||
    row.quantity40 !== undefined && row.quantity40 !== "" ||
    row.quantity45 !== undefined && row.quantity45 !== "";
  const quantities = hasRowQuantities
    ? {
        quantity20: toNumber(row.quantity20),
        quantity40: toNumber(row.quantity40),
        quantity45: toNumber(row.quantity45),
      }
    : cargoQuantities;
  const rate20 = toNumber(row.rate20 ?? row.rates?.["20"]);
  const rate40 = toNumber(row.rate40 ?? row.rates?.["40"]);
  const rate45 = toNumber(row.rate45 ?? row.rates?.["45"]);
  const rateLCL = toNumber(row.rateLCL ?? row.rates?.LCL);
  const volumeBase = getTotalVolume(cargoInformation);
  let total =
    quantities.quantity20 * rate20 +
    quantities.quantity40 * rate40 +
    quantities.quantity45 * rate45;
  if (String(loadType || "").toUpperCase() === "LCL") {
    total += volumeBase * rateLCL;
  }
  return toRoundedNumber(total, 2);
}

export function calculateTransportRowTotal(row = {}, cargoInformation = {}) {
  const quantities = getContainerQuantities(cargoInformation);
  const hasExplicitQuantity = (value) =>
    value !== undefined && value !== null && value !== "";
  const resolveQuantity = (rateValue, quantityValue, fallbackQuantity) => {
    if (hasExplicitQuantity(quantityValue)) return toNumber(quantityValue);
    return toNumber(rateValue) ? fallbackQuantity : 0;
  };
  const wheels4Quantity = resolveQuantity(row.wheels4, row.wheels4Quantity, 1);
  const wheels6Quantity = resolveQuantity(row.wheels6, row.wheels6Quantity, 1);
  const wheels10Quantity = resolveQuantity(row.wheels10, row.wheels10Quantity, 1);
  const trailer20Quantity = resolveQuantity(
    row.trailer20,
    row.trailer20Quantity,
    quantities.quantity20,
  );
  const trailer40Quantity = resolveQuantity(
    row.trailer40,
    row.trailer40Quantity,
    quantities.quantity40 + quantities.quantity45,
  );
  const total =
    toNumber(row.wheels4) * wheels4Quantity +
    toNumber(row.wheels6) * wheels6Quantity +
    toNumber(row.wheels10) * wheels10Quantity +
    toNumber(row.trailer20) * trailer20Quantity +
    toNumber(row.trailer40) * trailer40Quantity;
  return toRoundedNumber(total, 2);
}

export function calculateOceanRowTotal(
  row = {},
  cargoInformation = {},
  loadType = "FCL",
) {
  const quantities = getContainerQuantities(cargoInformation);
  const rate20 = toNumber(row.rate20 ?? row.rates?.["20"]);
  const rate40 = toNumber(row.rate40 ?? row.rates?.["40"]);
  const rate45 = toNumber(row.rate45 ?? row.rates?.["45"]);
  const rateLCL = toNumber(row.rateLCL ?? row.rates?.LCL);
  const rowVolume = toNumber(row.volumeCBM) || getTotalVolume(cargoInformation);
  let total =
    quantities.quantity20 * rate20 +
    quantities.quantity40 * rate40 +
    quantities.quantity45 * rate45;
  if (String(loadType || "").toUpperCase() === "LCL") {
    total += rowVolume * rateLCL;
  }
  return toRoundedNumber(total, 2);
}

export function groupTotalsByCurrency(rows = [], calculateRowTotal) {
  const totals = new Map();
  rows.forEach((row) => {
    const currency = String(row?.currency || "THB").trim() || "THB";
    const total = toNumber(calculateRowTotal(row));
    if (!total) return;
    totals.set(currency, toRoundedNumber((totals.get(currency) || 0) + total, 2));
  });
  return totals;
}

export function formatCurrencyTotals(totalMapOrObject) {
  const entries =
    totalMapOrObject instanceof Map
      ? [...totalMapOrObject.entries()]
      : Object.entries(totalMapOrObject || {});
  if (!entries.length) return "-";
  return entries
    .filter(([, value]) => toNumber(value) !== 0)
    .map(([currency, value]) => `${currency} ${formatNumber(value)}`)
    .join(" | ");
}

export function mergeCurrencyTotals(...maps) {
  const merged = new Map();
  maps.forEach((map) => {
    if (!(map instanceof Map)) return;
    map.forEach((value, currency) => {
      merged.set(currency, toRoundedNumber((merged.get(currency) || 0) + toNumber(value), 2));
    });
  });
  return merged;
}

export function hasMeaningfulValue(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim() !== "";
  if (Array.isArray(value)) return value.some((item) => hasMeaningfulValue(item));
  if (typeof value === "object") return Object.values(value).some((item) => hasMeaningfulValue(item));
  return true;
}

export function filterFilledRows(rows = []) {
  return rows.filter((row) =>
    Object.entries(row || {}).some(([key, value]) => key !== "id" && hasMeaningfulValue(value)),
  );
}
