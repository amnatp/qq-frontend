import React, { useState } from "react";

// Wice Logistics color palette and font
const WICE_COLORS = {
  primary: "#005BAC",
  secondary: "#00ADEF",
  accent: "#F9B233",
  background: "#F4F8FB",
  border: "#E0E6ED",
  text: "#222B45",
  error: "#E53935",
};
const FONT_FAMILY = 'Inter, "Segoe UI", Arial, sans-serif';

const emptyOceanRow = {
  originPortCode: "",
  originPortName: "",
  destinationPortCode: "",
  destinationPortName: "",
  via: "",
  placeOfReceive: "",
  currency: "USD",
  rates: { 20: "", 40: "", 45: "", LCL: "" },
  containerType: "",
  shippingLine: "",
  transitTime: "",
  freetimeDEM: "",
  freetimeDET: "",
  effectiveRateDate: "",
  validityRateDate: "",
  inquiryNo: "",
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
  wheels6: "",
  wheels10: "",
  trailer20: "",
  trailer40: "",
  containerType: "",
  unit: "",
  remarks: "",
};

function RatesCells({ rates, onChange }) {
  return ["20", "40", "45", "LCL"].map((type) => (
    <td key={type} style={{ width: 80, padding: 0 }}>
      <input
        type="number"
        min="0"
        value={rates[type] ?? ""}
        onChange={(e) => onChange(type, e.target.value)}
        className="w-full px-2 py-1 text-right border border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-wice-accent"
        style={{ textAlign: "right" }}
      />
    </td>
  ));
}

function OceanFreightRow({ row, onChange, onRemove, canRemove }) {
  return (
    <tr>
      <td>
          <input
            value={row.originPortCode}
            onChange={e => updateCell(setOceanRows, i, "originPortCode", e.target.value)}
            className="w-full px-4 py-2 border border-blue-400 focus:border-blue-600 rounded-lg bg-blue-50 focus:bg-white transition-all duration-150"
            placeholder="Origin Port Code"
          />
      </td>
      <td>
          <input
            value={row.originPortName}
            onChange={e => updateCell(setOceanRows, i, "originPortName", e.target.value)}
            className="w-full px-4 py-2 border border-blue-400 focus:border-blue-600 rounded-lg bg-blue-50 focus:bg-white transition-all duration-150"
            placeholder="Origin Port Name"
          />
      </td>
      <td>
          <input
            value={row.destinationPortCode}
            onChange={e => updateCell(setOceanRows, i, "destinationPortCode", e.target.value)}
            className="w-full px-4 py-2 border border-blue-400 focus:border-blue-600 rounded-lg bg-blue-50 focus:bg-white transition-all duration-150"
            placeholder="Destination Port Code"
          />
      </td>
      <td>
          <input
            value={row.destinationPortName}
            onChange={e => updateCell(setOceanRows, i, "destinationPortName", e.target.value)}
            className="w-full px-4 py-2 border border-blue-400 focus:border-blue-600 rounded-lg bg-blue-50 focus:bg-white transition-all duration-150"
            placeholder="Destination Port Name"
          />
      </td>
      <td>
        <input
          value={row.via}
          onChange={(e) => onChange("via", e.target.value)}
          className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
        />
      </td>
      <td>
        <input
          value={row.currency}
          onChange={(e) => onChange("currency", e.target.value)}
          className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
        />
      </td>
      <RatesCells
        rates={row.rates}
        onChange={(type, value) =>
          onChange("rates", { ...row.rates, [type]: value })
        }
      />
      <td>
        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50"
        >
          🗑
        </button>
      </td>
    </tr>
  );
}

function ChargeRow({ row, onChange, onRemove, canRemove }) {
  return (
    <tr>
      <td>
        <input
          value={row.code}
          onChange={(e) => onChange("code", e.target.value)}
          className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
        />
      </td>
      <td>
        <input
          value={row.name}
          onChange={(e) => onChange("name", e.target.value)}
          className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
        />
      </td>
      <td>
        <input
          value={row.currency}
          onChange={(e) => onChange("currency", e.target.value)}
          className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
        />
      </td>
      <RatesCells
        rates={row.rates}
        onChange={(type, value) =>
          onChange("rates", { ...row.rates, [type]: value })
        }
      />
      <td>
        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50"
        >
          🗑
        </button>
      </td>
    </tr>
  );
}

export default function SeaImportQuotationForm() {
  function getCurrentTimeString() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours.toString().padStart(2, "0")}.${minutes} ${ampm}`;
  }
  const [importHeader, setImportHeader] = useState({
    dateOfIssue: "",
    timeOfIssue: getCurrentTimeString(),
    quotationNo: "",
    subQuotationNo: "",
    quotationStatus: "Pending",
    incoterm: "",
    quotationEffective: "",
    quotationValid: "",
    shipmentType: "",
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
  const [success, setSuccess] = useState("");
  const [fail, setFail] = useState("");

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
  function updateRate(setter, idx, key, value) {
    setter((rows) =>
      rows.map((row, i) =>
        i === idx ? { ...row, rates: { ...row.rates, [key]: value } } : row,
      ),
    );
  }

  function validateHeader(header) {
    const required = [
      "timeOfIssue",
      "quotationNo",
      "subQuotationNo",
      "quotationStatus",
      "quotationEffective",
      "quotationValid",
      "shipmentType",
      "customerName",
    ];
    const errs = {};
    required.forEach((f) => {
      if (
        !header[f] ||
        (typeof header[f] === "string" && header[f].trim() === "")
      ) {
        errs[f] = "Required";
      }
    });
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccess("");
    setFail("");
    const headerErrs = validateHeader(importHeader);
    setErrors(headerErrs);
    if (Object.keys(headerErrs).length > 0) return;
    // Compose payload for backend
    const payload = {
      importHeader,
      oceanFreight: { rows: oceanRows, remarks: remarksOceanFreight },
      localCharge: { rows: localRows, remarks: remarksLocalCharge },
      customsClearance: { rows: customsRows },
      transportCharge: { rows: transportRows, notes: remarksCustomsCharge },
      othersCharge: { rows: otherRows },
      creditTermDays,
      footerRemark,
      signatureProposed,
      signatureApproved,
    };
    try {
      const { getToken } = await import("../auth");
      const token = getToken();
      const res = await fetch("http://localhost:4000/api/quotations/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        let msg = "Failed to save";
        try {
          const data = await res.json();
          msg = data.error || data.errors?.join(", ") || msg;
        } catch {}
        throw new Error(msg);
      }
      await res.json();
      setSuccess("Quotation created successfully!");
    } catch (err) {
      setFail(err.message);
    }
  }

  return (
    <div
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
          Sea Import Quotation Form
        </h1>
        <form className="max-w-full p-4" onSubmit={handleSubmit}>
      {/* SEA IMPORT HEADER SECTION */}
      <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-4 bg-blue-50 border border-blue-200 rounded-xl p-4">
        {/* 1. Quotation Basic Info */}
        <div className="col-span-4 font-semibold text-blue-900 mb-2">
          Quotation Basic Info
        </div>
        <div>
          <label className="block text-xs font-semibold">Time of Issue *</label>
          <input
            name="timeOfIssue"
            value={importHeader.timeOfIssue}
            readOnly
            className="border px-2 py-1 w-full bg-gray-100 cursor-not-allowed"
            placeholder="e.g. 08.30 am"
          />
          {errors.timeOfIssue && (
            <span className="text-red-500 text-xs">{errors.timeOfIssue}</span>
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold">Quotation No *</label>
          <input
            name="quotationNo"
            value={importHeader.quotationNo}
            onChange={(e) =>
              setImportHeader((h) => ({ ...h, quotationNo: e.target.value }))
            }
            className="border px-2 py-1 w-full"
          />
          {errors.quotationNo && (
            <span className="text-red-500 text-xs">{errors.quotationNo}</span>
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold">
            Sub Quotation No *
          </label>
          <input
            name="subQuotationNo"
            value={importHeader.subQuotationNo}
            onChange={(e) =>
              setImportHeader((h) => ({ ...h, subQuotationNo: e.target.value }))
            }
            className="border px-2 py-1 w-full"
          />
          {errors.subQuotationNo && (
            <span className="text-red-500 text-xs">
              {errors.subQuotationNo}
            </span>
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold">
            Quotation Status *
          </label>
          <select
            name="quotationStatus"
            value={importHeader.quotationStatus}
            onChange={(e) =>
              setImportHeader((h) => ({
                ...h,
                quotationStatus: e.target.value,
              }))
            }
            className="border px-2 py-1 w-full"
          >
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          {errors.quotationStatus && (
            <span className="text-red-500 text-xs">
              {errors.quotationStatus}
            </span>
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold">
            Quotation Effective *
          </label>
          <input
            type="date"
            name="quotationEffective"
            value={importHeader.quotationEffective}
            onChange={(e) =>
              setImportHeader((h) => ({
                ...h,
                quotationEffective: e.target.value,
              }))
            }
            className="border px-2 py-1 w-full"
          />
          {errors.quotationEffective && (
            <span className="text-red-500 text-xs">
              {errors.quotationEffective}
            </span>
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold">
            Quotation Valid *
          </label>
          <input
            type="date"
            name="quotationValid"
            value={importHeader.quotationValid}
            onChange={(e) =>
              setImportHeader((h) => ({ ...h, quotationValid: e.target.value }))
            }
            className="border px-2 py-1 w-full"
          />
          {errors.quotationValid && (
            <span className="text-red-500 text-xs">
              {errors.quotationValid}
            </span>
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold">Incoterm *</label>
          <input
            name="incoterm"
            value={importHeader.incoterm}
            onChange={(e) =>
              setImportHeader((h) => ({ ...h, incoterm: e.target.value }))
            }
            className="border px-2 py-1 w-full"
            placeholder="e.g. FOB, CIF, EXW"
          />
          {errors.incoterm && (
            <span className="text-red-500 text-xs">{errors.incoterm}</span>
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold">Shipment Type *</label>
          <select
            name="shipmentType"
            value={importHeader.shipmentType}
            onChange={(e) =>
              setImportHeader((h) => ({ ...h, shipmentType: e.target.value }))
            }
            className="border px-2 py-1 w-full"
          >
            <option value="">Select</option>
            <option value="HA">HA</option>
            <option value="HB">HB</option>
            <option value="HC">HC</option>
          </select>
          {errors.shipmentType && (
            <span className="text-red-500 text-xs">{errors.shipmentType}</span>
          )}
        </div>
        {/* 2. Customer section */}
        <div className="col-span-4 font-semibold text-blue-900 mt-4 mb-2">
          Customer
        </div>
        <div>
          <label className="block text-xs font-semibold">Customer Name *</label>
          <input
            name="customerName"
            value={importHeader.customerName}
            onChange={(e) =>
              setImportHeader((h) => ({ ...h, customerName: e.target.value }))
            }
            className="border px-2 py-1 w-full"
          />
          {errors.customerName && (
            <span className="text-red-500 text-xs">{errors.customerName}</span>
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold">
            Consigned Shipment By
          </label>
          <input
            name="consignedShipmentBy"
            value={importHeader.consignedShipmentBy}
            onChange={(e) =>
              setImportHeader((h) => ({
                ...h,
                consignedShipmentBy: e.target.value,
              }))
            }
            className="border px-2 py-1 w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold">Actual Customer</label>
          <input
            name="actualCustomer"
            value={importHeader.actualCustomer}
            onChange={(e) =>
              setImportHeader((h) => ({ ...h, actualCustomer: e.target.value }))
            }
            className="border px-2 py-1 w-full"
          />
        </div>
        {/* Vertical fields */}
        <div>
          <label className="block text-xs font-semibold">
            Vertical Customer
          </label>
          <input
            name="verticalCustomer"
            value={importHeader.verticalCustomer}
            onChange={(e) =>
              setImportHeader((h) => ({
                ...h,
                verticalCustomer: e.target.value,
              }))
            }
            className="border px-2 py-1 w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold">
            Vertical Consigned
          </label>
          <input
            name="verticalConsigned"
            value={importHeader.verticalConsigned}
            onChange={(e) =>
              setImportHeader((h) => ({
                ...h,
                verticalConsigned: e.target.value,
              }))
            }
            className="border px-2 py-1 w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold">Vertical Actual</label>
          <input
            name="verticalActual"
            value={importHeader.verticalActual}
            onChange={(e) =>
              setImportHeader((h) => ({ ...h, verticalActual: e.target.value }))
            }
            className="border px-2 py-1 w-full"
          />
        </div>
        {/* 3. Attention To */}
        <div className="col-span-4 font-semibold text-blue-900 mt-4 mb-2">
          Attention To
        </div>
        <div>
          <label className="block text-xs font-semibold">Title</label>
          <select
            name="attentionTitle"
            value={importHeader.attentionTitle}
            onChange={(e) =>
              setImportHeader((h) => ({ ...h, attentionTitle: e.target.value }))
            }
            className="border px-2 py-1 w-full"
          >
            <option value="">Select</option>
            <option value="Miss">Miss</option>
            <option value="Mr">Mr</option>
            <option value="Mrs">Mrs</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold">Name</label>
          <input
            name="attentionName"
            value={importHeader.attentionName}
            onChange={(e) =>
              setImportHeader((h) => ({ ...h, attentionName: e.target.value }))
            }
            className="border px-2 py-1 w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold">Surname</label>
          <input
            name="attentionSurname"
            value={importHeader.attentionSurname}
            onChange={(e) =>
              setImportHeader((h) => ({
                ...h,
                attentionSurname: e.target.value,
              }))
            }
            className="border px-2 py-1 w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold">Nickname</label>
          <input
            name="attentionNickname"
            value={importHeader.attentionNickname}
            onChange={(e) =>
              setImportHeader((h) => ({
                ...h,
                attentionNickname: e.target.value,
              }))
            }
            className="border px-2 py-1 w-full"
          />
        </div>
        {/* 4. Contact Information */}
        <div className="col-span-4 font-semibold text-blue-900 mt-4 mb-2">
          Contact Information
        </div>
        <div>
          <label className="block text-xs font-semibold">Phone Number</label>
          <input
            name="phoneNumber"
            value={importHeader.phoneNumber}
            onChange={(e) =>
              setImportHeader((h) => ({ ...h, phoneNumber: e.target.value }))
            }
            className="border px-2 py-1 w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold">Office Number</label>
          <input
            name="officeNumber"
            value={importHeader.officeNumber}
            onChange={(e) =>
              setImportHeader((h) => ({ ...h, officeNumber: e.target.value }))
            }
            className="border px-2 py-1 w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold">Ext</label>
          <input
            name="ext"
            value={importHeader.ext}
            onChange={(e) =>
              setImportHeader((h) => ({ ...h, ext: e.target.value }))
            }
            className="border px-2 py-1 w-full"
          />
        </div>
      </div>
        {/* Title and Description */}
        <div
          className="w-full text-center font-semibold text-lg mb-2"
          style={{ color: WICE_COLORS.secondary, fontFamily: FONT_FAMILY }}
        >
          Import Sea Freight's Quotation
        </div>
        <div
          className="w-full text-left text-base mb-3 mt-4"
          style={{ color: WICE_COLORS.text, fontFamily: FONT_FAMILY }}
        >
          Firstly, we really appreciate you so much for your inquiry. We would
          like to offer you our import rate as per the following details:
        </div>

      {/* Ocean Freight Table */}
      <section className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-lg mb-0">
            Ocean Freight Charge (Import)
          </h3>
          <button
            type="button"
            onClick={() => addRow(setOceanRows, emptyOceanRow)}
            className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent"
          >
            + Add Row
          </button>
        </div>
        <div className="overflow-x-auto">
          <table
            className="w-full border border-gray-300 text-sm"
            style={{
              tableLayout: "fixed",
              borderCollapse: "collapse",
              minWidth: 1600,
            }}
          >
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th style={{ width: 110, padding: '10px 8px' }}>Origin Port Code</th>
                <th style={{ width: 160, padding: '10px 8px' }}>Origin Port Name</th>
                <th style={{ width: 110, padding: '10px 8px' }}>Destination Port Code</th>
                <th style={{ width: 160, padding: '10px 8px' }}>Destination Port Name</th>
                <th style={{ width: 90, padding: '10px 8px' }}>Via</th>
                <th style={{ width: 140, padding: '10px 8px' }}>Place of Receive</th>
                <th style={{ width: 80, padding: '10px 8px' }}>Currency</th>
                <th style={{ width: 70, padding: '10px 8px' }}>20'</th>
                <th style={{ width: 70, padding: '10px 8px' }}>40'</th>
                <th style={{ width: 70, padding: '10px 8px' }}>45'</th>
                <th style={{ width: 70, padding: '10px 8px' }}>LCL</th>
                <th style={{ width: 120, padding: '10px 8px' }}>Container Type</th>
                <th style={{ width: 140, padding: '10px 8px' }}>Shipping Line</th>
                <th style={{ width: 110, padding: '10px 8px' }}>Transit Time</th>
                <th style={{ width: 70, padding: '10px 8px' }}>DEM</th>
                <th style={{ width: 70, padding: '10px 8px' }}>DET</th>
                <th style={{ width: 120, padding: '10px 8px' }}>Effective Rate</th>
                <th style={{ width: 120, padding: '10px 8px' }}>Validity Rate</th>
                <th style={{ width: 120, padding: '10px 8px' }}>Inquiry No.</th>
                <th style={{ width: 180, padding: '10px 8px' }}>Remarks</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {oceanRows.map((row, i) => (
                <tr key={i}>
                  <td>
                    <input
                      value={row.originPortCode}
                      onChange={(e) =>
                        updateCell(
                          setOceanRows,
                          i,
                          "originPortCode",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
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
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.destinationPortCode}
                      onChange={(e) =>
                        updateCell(
                          setOceanRows,
                          i,
                          "destinationPortCode",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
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
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.via}
                      onChange={(e) =>
                        updateCell(setOceanRows, i, "via", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.placeOfReceive}
                      onChange={(e) =>
                        updateCell(
                          setOceanRows,
                          i,
                          "placeOfReceive",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.currency}
                      onChange={(e) =>
                        updateCell(setOceanRows, i, "currency", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["20"]}
                      onChange={(e) =>
                        updateCell(setOceanRows, i, "rates", {
                          ...row.rates,
                          20: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["40"]}
                      onChange={(e) =>
                        updateCell(setOceanRows, i, "rates", {
                          ...row.rates,
                          40: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["45"]}
                      onChange={(e) =>
                        updateCell(setOceanRows, i, "rates", {
                          ...row.rates,
                          45: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["LCL"]}
                      onChange={(e) =>
                        updateCell(setOceanRows, i, "rates", {
                          ...row.rates,
                          LCL: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      value={row.containerType}
                      onChange={(e) =>
                        updateCell(
                          setOceanRows,
                          i,
                          "containerType",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.shippingLine}
                      onChange={(e) =>
                        updateCell(
                          setOceanRows,
                          i,
                          "shippingLine",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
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
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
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
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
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
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      type="date"
                      value={row.effectiveRateDate}
                      onChange={(e) =>
                        updateCell(
                          setOceanRows,
                          i,
                          "effectiveRateDate",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      type="date"
                      value={row.validityRateDate}
                      onChange={(e) =>
                        updateCell(
                          setOceanRows,
                          i,
                          "validityRateDate",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.inquiryNo}
                      onChange={(e) =>
                        updateCell(setOceanRows, i, "inquiryNo", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.remarks || ""}
                      onChange={(e) =>
                        updateCell(setOceanRows, i, "remarks", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                      placeholder="Remarks"
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => removeRow(setOceanRows, i)}
                      disabled={oceanRows.length === 1}
                      className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50"
                    >
                      🗑
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Add Row button moved to header */}
      </section>

      <div className="mb-3">Remarks: ***Any cancellation/ amend/ no show is subject to additional charges once booking is made***</div>

      {/* Local Charge Table */}
      <section className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-lg mb-0">Local Charge</h3>
          <button
            type="button"
            onClick={() => addRow(setLocalRows, emptyChargeRow)}
            className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent"
          >
            + Add Row
          </button>
        </div>
        <div className="overflow-x-auto">
          <table
            className="w-full border border-gray-300 text-sm"
            style={{
              tableLayout: "fixed",
              borderCollapse: "collapse",
              minWidth: 950,
            }}
          >
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th style={{ width: 120 }}>Item Charge Code</th>
                <th style={{ width: 180 }}>Item Charge Name</th>
                <th style={{ width: 80 }}>Currency</th>
                <th style={{ width: 80 }}>20'</th>
                <th style={{ width: 80 }}>40'</th>
                <th style={{ width: 80 }}>45'</th>
                <th style={{ width: 80 }}>LCL</th>
                <th style={{ width: 180 }}>Remarks</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {localRows.map((row, i) => (
                <tr key={i}>
                  <td>
                    <input
                      value={row.code}
                      onChange={(e) =>
                        updateCell(setLocalRows, i, "code", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.name}
                      onChange={(e) =>
                        updateCell(setLocalRows, i, "name", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.currency}
                      onChange={(e) =>
                        updateCell(setLocalRows, i, "currency", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["20"]}
                      onChange={(e) =>
                        updateCell(setLocalRows, i, "rates", {
                          ...row.rates,
                          20: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["40"]}
                      onChange={(e) =>
                        updateCell(setLocalRows, i, "rates", {
                          ...row.rates,
                          40: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["45"]}
                      onChange={(e) =>
                        updateCell(setLocalRows, i, "rates", {
                          ...row.rates,
                          45: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["LCL"]}
                      onChange={(e) =>
                        updateCell(setLocalRows, i, "rates", {
                          ...row.rates,
                          LCL: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      value={row.remarks || ""}
                      onChange={(e) =>
                        updateCell(setLocalRows, i, "remarks", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                      placeholder="Remarks"
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => removeRow(setLocalRows, i)}
                      disabled={localRows.length === 1}
                      className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50"
                    >
                      🗑
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Add Row button moved to header */}
      </section>

      {/* Local Charge Remarks */}
      <div className="w-full text-left text-base font-semibold mb-6">
        Remarks:{" "}
        <span className="font-normal text-black">***Subject to VAT 7%***</span>
      </div>

      {/* Customs Clearance Charge Table */}
      <section className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-lg">Customs Clearance Charge</h3>
          <button
            type="button"
            onClick={() => addRow(setCustomsRows, emptyChargeRow)}
            className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent"
          >
            + Add Row
          </button>
        </div>
        <div className="overflow-x-auto">
          <table
            className="w-full border border-black text-sm"
            style={{
              tableLayout: "fixed",
              borderCollapse: "collapse",
              minWidth: 1300,
            }}
          >
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th style={{ width: 120 }}>Item Charge Code</th>
                <th style={{ width: 180 }}>Item Charge Name</th>
                <th style={{ width: 80 }}>Currency</th>
                <th style={{ width: 80 }}>20'</th>
                <th style={{ width: 80 }}>40'</th>
                <th style={{ width: 80 }}>45'</th>
                <th style={{ width: 80 }}>LCL</th>
                <th style={{ width: 100 }}>Container Type</th>
                <th style={{ width: 120 }}>Unit</th>
                <th style={{ width: 180 }}>Remarks</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {customsRows.map((row, i) => (
                <tr key={i}>
                  <td>
                    <input
                      value={row.code}
                      onChange={(e) =>
                        updateCell(setCustomsRows, i, "code", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.name}
                      onChange={(e) =>
                        updateCell(setCustomsRows, i, "name", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.currency}
                      onChange={(e) =>
                        updateCell(
                          setCustomsRows,
                          i,
                          "currency",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["20"]}
                      onChange={(e) =>
                        updateCell(setCustomsRows, i, "rates", {
                          ...row.rates,
                          20: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["40"]}
                      onChange={(e) =>
                        updateCell(setCustomsRows, i, "rates", {
                          ...row.rates,
                          40: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["45"]}
                      onChange={(e) =>
                        updateCell(setCustomsRows, i, "rates", {
                          ...row.rates,
                          45: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["LCL"]}
                      onChange={(e) =>
                        updateCell(setCustomsRows, i, "rates", {
                          ...row.rates,
                          LCL: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      value={row.containerType}
                      onChange={(e) =>
                        updateCell(
                          setCustomsRows,
                          i,
                          "containerType",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.unit}
                      onChange={(e) =>
                        updateCell(setCustomsRows, i, "unit", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.remarks || ""}
                      onChange={(e) =>
                        updateCell(setCustomsRows, i, "remarks", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                      placeholder="Remarks"
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => removeRow(setCustomsRows, i)}
                      disabled={customsRows.length === 1}
                      className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50"
                    >
                      🗑
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {/* Transport Charge Table */}
      <section className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-lg">Transport Charge</h3>
          <button
            type="button"
            onClick={() => addRow(setTransportRows, emptyTransportRow)}
            className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent"
          >
            + Add Row
          </button>
        </div>
        <div className="overflow-x-auto">
          <table
            className="w-full border border-black text-sm"
            style={{
              tableLayout: "fixed",
              borderCollapse: "collapse",
              minWidth: 1400,
            }}
          >
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th style={{ width: 120 }}>Item Charge Code</th>
                <th style={{ width: 180 }}>Item Charge Name</th>
                <th style={{ width: 120 }}>Origin City</th>
                <th style={{ width: 180 }}>Pickup Address</th>
                <th style={{ width: 120 }}>Destination City</th>
                <th style={{ width: 180 }}>Delivery Address</th>
                <th style={{ width: 80 }}>Currency</th>
                <th style={{ width: 80 }}>4 Wheels</th>
                <th style={{ width: 80 }}>6 Wheels</th>
                <th style={{ width: 80 }}>10 Wheels</th>
                <th style={{ width: 100 }}>Trailer 20'</th>
                <th style={{ width: 100 }}>Trailer 40'</th>
                <th style={{ width: 100 }}>Container Type</th>
                <th style={{ width: 120 }}>Unit</th>
                <th style={{ width: 180 }}>Remarks</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {transportRows.map((row, i) => (
                <tr key={i}>
                  <td>
                    <input
                      value={row.code}
                      onChange={(e) =>
                        updateCell(setTransportRows, i, "code", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.name}
                      onChange={(e) =>
                        updateCell(setTransportRows, i, "name", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.originCity}
                      onChange={(e) =>
                        updateCell(
                          setTransportRows,
                          i,
                          "originCity",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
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
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.destinationCity}
                      onChange={(e) =>
                        updateCell(
                          setTransportRows,
                          i,
                          "destinationCity",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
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
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.currency}
                      onChange={(e) =>
                        updateCell(
                          setTransportRows,
                          i,
                          "currency",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.wheels4}
                      onChange={(e) =>
                        updateCell(
                          setTransportRows,
                          i,
                          "wheels4",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.wheels6}
                      onChange={(e) =>
                        updateCell(
                          setTransportRows,
                          i,
                          "wheels6",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.wheels10}
                      onChange={(e) =>
                        updateCell(
                          setTransportRows,
                          i,
                          "wheels10",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.trailer20}
                      onChange={(e) =>
                        updateCell(
                          setTransportRows,
                          i,
                          "trailer20",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.trailer40}
                      onChange={(e) =>
                        updateCell(
                          setTransportRows,
                          i,
                          "trailer40",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.containerType}
                      onChange={(e) =>
                        updateCell(
                          setTransportRows,
                          i,
                          "containerType",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.unit}
                      onChange={(e) =>
                        updateCell(setTransportRows, i, "unit", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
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
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                      placeholder="Remarks"
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => removeRow(setTransportRows, i)}
                      disabled={transportRows.length === 1}
                      className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50"
                    >
                      🗑
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {/* Transport Charge Description */}
      <div className="w-full text-left mb-6">
        <div className="font-bold mb-1">If Any:</div>
        <div>- Chassis Detention</div>
        <div className="">
          *** Exclude any customs unspection, inspection for lift on/ off and
          any additional charges if incurred which will be advised case by case
          or as per official receipt***
        </div>
      </div>
      {/* Others Charge Table */}
      <section className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-lg mb-0">Others Charge</h3>
          <button
            type="button"
            onClick={() => addRow(setOtherRows, emptyChargeRow)}
            className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent"
          >
            + Add Row
          </button>
        </div>
        <div className="overflow-x-auto">
          <table
            className="w-full border border-gray-300 text-sm"
            style={{
              tableLayout: "fixed",
              borderCollapse: "collapse",
              minWidth: 950,
            }}
          >
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th style={{ width: 120 }}>Item Charge Code</th>
                <th style={{ width: 180 }}>Item Charge Name</th>
                <th style={{ width: 80 }}>Currency</th>
                <th style={{ width: 80 }}>20'</th>
                <th style={{ width: 80 }}>40'</th>
                <th style={{ width: 80 }}>45'</th>
                <th style={{ width: 80 }}>LCL</th>
                <th style={{ width: 100 }}>Container Type</th>
                <th style={{ width: 120 }}>Unit</th>
                <th style={{ width: 180 }}>Remarks</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {otherRows.map((row, i) => (
                <tr key={i}>
                  <td>
                    <input
                      value={row.code}
                      onChange={(e) =>
                        updateCell(setOtherRows, i, "code", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.name}
                      onChange={(e) =>
                        updateCell(setOtherRows, i, "name", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      value={row.currency}
                      onChange={(e) =>
                        updateCell(setOtherRows, i, "currency", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["20"]}
                      onChange={(e) =>
                        updateCell(setOtherRows, i, "rates", {
                          ...row.rates,
                          20: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["40"]}
                      onChange={(e) =>
                        updateCell(setOtherRows, i, "rates", {
                          ...row.rates,
                          40: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["45"]}
                      onChange={(e) =>
                        updateCell(setOtherRows, i, "rates", {
                          ...row.rates,
                          45: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.rates["LCL"]}
                      onChange={(e) =>
                        updateCell(setOtherRows, i, "rates", {
                          ...row.rates,
                          LCL: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right"
                    />
                  </td>
                  <td>
                    <input
                      value={row.containerType || ""}
                      onChange={(e) =>
                        updateCell(
                          setOtherRows,
                          i,
                          "containerType",
                          e.target.value,
                        )
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                      placeholder="Container Type"
                    />
                  </td>
                  <td>
                    <input
                      value={row.unit || ""}
                      onChange={(e) =>
                        updateCell(setOtherRows, i, "unit", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                      placeholder="Unit"
                    />
                  </td>
                  <td>
                    <input
                      value={row.remarks || ""}
                      onChange={(e) =>
                        updateCell(setOtherRows, i, "remarks", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600"
                      placeholder="Remarks"
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => removeRow(setOtherRows, i)}
                      disabled={otherRows.length === 1}
                      className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50"
                    >
                      🗑
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {/* Footer block */}
      <section className="w-full bg-blue-50 border border-blue-200 rounded-xl p-4 mt-6 shadow">
        <div className="mb-4 flex items-center gap-4">
          <label className="font-semibold">Credit Term:</label>
          <input
            type="number"
            name="creditTermDays"
            value={creditTermDays}
            onChange={(e) => setCreditTermDays(e.target.value)}
            className="w-24 px-2 py-1 border border-blue-300 rounded"
            min={0}
          />
          <span>Days</span>
        </div>
        <div className="mb-4">
          <label className="font-semibold">Footer Remark:</label>
          <textarea
            name="footerRemark"
            value={footerRemark}
            onChange={(e) => setFooterRemark(e.target.value)}
            className="w-full border border-blue-300 rounded px-2 py-1 mt-1"
            rows={2}
          />
        </div>
        <p className="mb-4 text-gray-700">
          Hope the above offer is of interest to you and should you have any
          inquiry, please feel free to contact us. Look forward to serving you
          soon.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h4 className="font-semibold mb-2">Proposed by</h4>
            <input
              name="proposedBy.name"
              placeholder="Name"
              value={signatureProposed.name}
              onChange={(e) =>
                setSignatureProposed({
                  ...signatureProposed,
                  name: e.target.value,
                })
              }
              className="w-full mb-1 px-2 py-1 border border-blue-300 rounded"
            />
            <input
              name="proposedBy.company"
              placeholder="Company"
              value={signatureProposed.company}
              onChange={(e) =>
                setSignatureProposed({
                  ...signatureProposed,
                  company: e.target.value,
                })
              }
              className="w-full mb-1 px-2 py-1 border border-blue-300 rounded"
            />
            <input
              name="proposedBy.phoneNo"
              placeholder="Phone No."
              value={signatureProposed.phoneNo}
              onChange={(e) =>
                setSignatureProposed({
                  ...signatureProposed,
                  phoneNo: e.target.value,
                })
              }
              className="w-full mb-1 px-2 py-1 border border-blue-300 rounded"
            />
            <input
              name="proposedBy.officeNo"
              placeholder="Office No."
              value={signatureProposed.officeNo}
              onChange={(e) =>
                setSignatureProposed({
                  ...signatureProposed,
                  officeNo: e.target.value,
                })
              }
              className="w-full mb-1 px-2 py-1 border border-blue-300 rounded"
            />
            <input
              name="proposedBy.ext"
              placeholder="Ext."
              value={signatureProposed.ext}
              onChange={(e) =>
                setSignatureProposed({
                  ...signatureProposed,
                  ext: e.target.value,
                })
              }
              className="w-full px-2 py-1 border border-blue-300 rounded"
            />
          </div>
          <div>
            <h4 className="font-semibold mb-2">Approved by</h4>
            <input
              name="approvedBy.name"
              placeholder="Name"
              value={signatureApproved.name}
              onChange={(e) =>
                setSignatureApproved({
                  ...signatureApproved,
                  name: e.target.value,
                })
              }
              className="w-full mb-1 px-2 py-1 border border-blue-300 rounded"
            />
            <input
              name="approvedBy.company"
              placeholder="Company"
              value={signatureApproved.company}
              onChange={(e) =>
                setSignatureApproved({
                  ...signatureApproved,
                  company: e.target.value,
                })
              }
              className="w-full mb-1 px-2 py-1 border border-blue-300 rounded"
            />
            <input
              name="approvedBy.phoneNo"
              placeholder="Phone No."
              value={signatureApproved.phoneNo}
              onChange={(e) =>
                setSignatureApproved({
                  ...signatureApproved,
                  phoneNo: e.target.value,
                })
              }
              className="w-full mb-1 px-2 py-1 border border-blue-300 rounded"
            />
            <input
              name="approvedBy.officeNo"
              placeholder="Office No."
              value={signatureApproved.officeNo}
              onChange={(e) =>
                setSignatureApproved({
                  ...signatureApproved,
                  officeNo: e.target.value,
                })
              }
              className="w-full mb-1 px-2 py-1 border border-blue-300 rounded"
            />
            <input
              name="approvedBy.ext"
              placeholder="Ext."
              value={signatureApproved.ext}
              onChange={(e) =>
                setSignatureApproved({
                  ...signatureApproved,
                  ext: e.target.value,
                })
              }
              className="w-full px-2 py-1 border border-blue-300 rounded"
            />
          </div>
        </div>
      </section>
      {success && (
        <div className="mt-4 text-green-600 font-semibold text-center">
          {success}
        </div>
      )}
      {fail && (
        <div className="mt-4 text-red-600 font-semibold text-center">
          {fail}
        </div>
      )}
      <button
        type="submit"
        style={{
          width: "100%",
          padding: "16px 0",
          marginTop: 32,
          borderRadius: 10,
          fontWeight: 700,
          letterSpacing: 0.5,
          fontSize: 20,
          color: "#fff",
          background: `linear-gradient(90deg, ${WICE_COLORS.primary} 0%, ${WICE_COLORS.secondary} 100%)`,
          boxShadow: "0 2px 8px 0 rgba(0,91,172,0.08)",
          border: "none",
          cursor: "pointer",
          fontFamily: FONT_FAMILY,
          transition: "background 0.2s, box-shadow 0.2s",
        }}
      >
        Create Quotation
      </button>
    </form>
      </div>
      <style>{`
        .max-w-full input,
        .max-w-full select,
        .max-w-full textarea {
          font-family: ${FONT_FAMILY};
          border: 1px solid ${WICE_COLORS.border};
          border-radius: 7px;
          font-size: 1rem;
          background: #f9fbfd;
          color: ${WICE_COLORS.text};
          margin-bottom: 2px;
          transition: border 0.2s;
        }
        .max-w-full input:focus,
        .max-w-full select:focus,
        .max-w-full textarea:focus {
          border-color: ${WICE_COLORS.primary};
          outline: none;
        }
        .max-w-full label {
          color: ${WICE_COLORS.text};
          font-weight: 500;
          font-size: 1rem;
          font-family: ${FONT_FAMILY};
        }
        .max-w-full .font-semibold {
          color: ${WICE_COLORS.primary};
        }
        .max-w-full .text-red-500,
        .max-w-full .text-red-600 {
          color: ${WICE_COLORS.error} !important;
        }
        .max-w-full .bg-blue-50 {
          background: ${WICE_COLORS.background} !important;
        }
        .max-w-full .border-blue-200 {
          border-color: ${WICE_COLORS.border} !important;
        }
        .max-w-full .bg-blue-100 {
          background: #eaf3fb !important;
        }
      `}</style>
    </div>
  );
}
