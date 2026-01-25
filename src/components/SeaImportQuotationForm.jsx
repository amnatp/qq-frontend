import React, { useState } from "react";

const emptyOceanRow = {
  originPortCode: "",
  originPortName: "",
  destinationPortCode: "",
  destinationPortName: "",
  via: "",
  currency: "USD",
  rates: { "20": "", "40": "", "45": "", "LCL": "" }
};
const emptyChargeRow = {
  code: "",
  name: "",
  currency: "THB",
  rates: { "20": "", "40": "", "45": "", "LCL": "" }
};

function RatesCells({ rates, onChange }) {
  return ["20", "40", "45", "LCL"].map((type) => (
    <td key={type} style={{ width: 80, padding: 0 }}>
      <input
        type="number"
        min="0"
        value={rates[type] ?? ""}
        onChange={e => onChange(type, e.target.value)}
        className="w-full px-2 py-1 text-right border border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-wice-accent"
        style={{ textAlign: "right" }}
      />
    </td>
  ));
}

function OceanFreightRow({ row, onChange, onRemove, canRemove }) {
  return (
    <tr>
      <td><input value={row.originPortCode} onChange={e => onChange("originPortCode", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.originPortName} onChange={e => onChange("originPortName", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.destinationPortCode} onChange={e => onChange("destinationPortCode", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.destinationPortName} onChange={e => onChange("destinationPortName", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.via} onChange={e => onChange("via", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.currency} onChange={e => onChange("currency", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <RatesCells rates={row.rates} onChange={(type, value) => onChange("rates", { ...row.rates, [type]: value })} />
      <td><button type="button" onClick={onRemove} disabled={!canRemove} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50">🗑</button></td>
    </tr>
  );
}

function ChargeRow({ row, onChange, onRemove, canRemove }) {
  return (
    <tr>
      <td><input value={row.code} onChange={e => onChange("code", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.name} onChange={e => onChange("name", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.currency} onChange={e => onChange("currency", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <RatesCells rates={row.rates} onChange={(type, value) => onChange("rates", { ...row.rates, [type]: value })} />
      <td><button type="button" onClick={onRemove} disabled={!canRemove} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50">🗑</button></td>
    </tr>
  );
}

export default function SeaImportQuotationForm() {
  function getCurrentTimeString() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours.toString().padStart(2, '0')}.${minutes} ${ampm}`;
  }
  const [importHeader, setImportHeader] = useState({
    timeOfIssue: getCurrentTimeString(),
    quotationNo: "",
    subQuotationNo: "",
    quotationStatus: "Pending",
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
    ext: ""
  });
  const [errors, setErrors] = useState({});
  const [oceanRows, setOceanRows] = useState([{ ...emptyOceanRow }]);
  const [localRows, setLocalRows] = useState([{ ...emptyChargeRow }]);
  const [customsRows, setCustomsRows] = useState([{ ...emptyChargeRow }]);
  const [otherRows, setOtherRows] = useState([{ ...emptyChargeRow }]);
  const [remarksOceanFreight, setRemarksOceanFreight] = useState("");
  const [remarksLocalCharge, setRemarksLocalCharge] = useState("");
  const [remarksCustomsCharge, setRemarksCustomsCharge] = useState("");
  const [remarksOthersCharge, setRemarksOthersCharge] = useState("");
  const [footer, setFooter] = useState({ creditTermDays: 30, proposedBy: {}, approvedBy: {} });
  const [success, setSuccess] = useState("");
  const [fail, setFail] = useState("");

  function addRow(setter, emptyRow) {
    setter(rows => [...rows, { ...emptyRow }]);
  }
  function removeRow(setter, idx) {
    setter(rows => rows.length > 1 ? rows.filter((_, i) => i !== idx) : rows);
  }
  function updateCell(setter, idx, field, value) {
    setter(rows => rows.map((row, i) => i === idx ? { ...row, [field]: value } : row));
  }
  function updateRate(setter, idx, key, value) {
    setter(rows => rows.map((row, i) => i === idx ? { ...row, rates: { ...row.rates, [key]: value } } : row));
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
      "customerName"
    ];
    const errs = {};
    required.forEach(f => {
      if (!header[f] || (typeof header[f] === "string" && header[f].trim() === "")) {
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
      oceanFreightRows: oceanRows,
      localChargeRows: localRows,
      customsTransportRows: customsRows,
      otherChargeRows: otherRows,
      remarksOceanFreight,
      remarksLocalCharge,
      remarksCustomsTransport: remarksCustomsCharge,
      remarksOtherCharge: remarksOthersCharge,
      footer
    };
    try {
      const { getToken } = await import("../auth");
      const token = getToken();
      const res = await fetch("http://localhost:4000/api/quotations/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        credentials: "include",
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        let msg = "Failed to save";
        try { const data = await res.json(); msg = data.error || data.errors?.join(", ") || msg; } catch {}
        throw new Error(msg);
      }
      await res.json();
      setSuccess("Quotation created successfully!");
    } catch (err) {
      setFail(err.message);
    }
  }

  return (
    <form className="max-w-full p-4" onSubmit={handleSubmit}>
      {/* SEA IMPORT HEADER SECTION */}
      <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-4 bg-blue-50 border border-blue-200 rounded-xl p-4">
        {/* 1. Quotation Basic Info */}
        <div className="col-span-4 font-semibold text-blue-900 mb-2">Quotation Basic Info</div>
        <div>
          <label className="block text-xs font-semibold">Time of Issue *</label>
          <input name="timeOfIssue" value={importHeader.timeOfIssue} readOnly className="border px-2 py-1 w-full bg-gray-100 cursor-not-allowed" placeholder="e.g. 08.30 am" />
          {errors.timeOfIssue && <span className="text-red-500 text-xs">{errors.timeOfIssue}</span>}
        </div>
        <div>
          <label className="block text-xs font-semibold">Quotation No *</label>
          <input name="quotationNo" value={importHeader.quotationNo} onChange={e => setImportHeader(h => ({ ...h, quotationNo: e.target.value }))} className="border px-2 py-1 w-full" />
          {errors.quotationNo && <span className="text-red-500 text-xs">{errors.quotationNo}</span>}
        </div>
        <div>
          <label className="block text-xs font-semibold">Sub Quotation No *</label>
          <input name="subQuotationNo" value={importHeader.subQuotationNo} onChange={e => setImportHeader(h => ({ ...h, subQuotationNo: e.target.value }))} className="border px-2 py-1 w-full" />
          {errors.subQuotationNo && <span className="text-red-500 text-xs">{errors.subQuotationNo}</span>}
        </div>
        <div>
          <label className="block text-xs font-semibold">Quotation Status *</label>
          <select name="quotationStatus" value={importHeader.quotationStatus} onChange={e => setImportHeader(h => ({ ...h, quotationStatus: e.target.value }))} className="border px-2 py-1 w-full">
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          {errors.quotationStatus && <span className="text-red-500 text-xs">{errors.quotationStatus}</span>}
        </div>
        <div>
          <label className="block text-xs font-semibold">Quotation Effective *</label>
          <input type="date" name="quotationEffective" value={importHeader.quotationEffective} onChange={e => setImportHeader(h => ({ ...h, quotationEffective: e.target.value }))} className="border px-2 py-1 w-full" />
          {errors.quotationEffective && <span className="text-red-500 text-xs">{errors.quotationEffective}</span>}
        </div>
        <div>
          <label className="block text-xs font-semibold">Quotation Valid *</label>
          <input type="date" name="quotationValid" value={importHeader.quotationValid} onChange={e => setImportHeader(h => ({ ...h, quotationValid: e.target.value }))} className="border px-2 py-1 w-full" />
          {errors.quotationValid && <span className="text-red-500 text-xs">{errors.quotationValid}</span>}
        </div>
        <div>
          <label className="block text-xs font-semibold">Shipment Type *</label>
          <select name="shipmentType" value={importHeader.shipmentType} onChange={e => setImportHeader(h => ({ ...h, shipmentType: e.target.value }))} className="border px-2 py-1 w-full">
            <option value="">Select</option>
            <option value="HA">HA</option>
            <option value="HB">HB</option>
            <option value="HC">HC</option>
          </select>
          {errors.shipmentType && <span className="text-red-500 text-xs">{errors.shipmentType}</span>}
        </div>
        {/* 2. Customer section */}
        <div className="col-span-4 font-semibold text-blue-900 mt-4 mb-2">Customer</div>
        <div>
          <label className="block text-xs font-semibold">Customer Name *</label>
          <input name="customerName" value={importHeader.customerName} onChange={e => setImportHeader(h => ({ ...h, customerName: e.target.value }))} className="border px-2 py-1 w-full" />
          {errors.customerName && <span className="text-red-500 text-xs">{errors.customerName}</span>}
        </div>
        <div>
          <label className="block text-xs font-semibold">Consigned Shipment By</label>
          <input name="consignedShipmentBy" value={importHeader.consignedShipmentBy} onChange={e => setImportHeader(h => ({ ...h, consignedShipmentBy: e.target.value }))} className="border px-2 py-1 w-full" />
        </div>
        <div>
          <label className="block text-xs font-semibold">Actual Customer</label>
          <input name="actualCustomer" value={importHeader.actualCustomer} onChange={e => setImportHeader(h => ({ ...h, actualCustomer: e.target.value }))} className="border px-2 py-1 w-full" />
        </div>
        {/* Vertical fields */}
        <div>
          <label className="block text-xs font-semibold">Vertical Customer</label>
          <input name="verticalCustomer" value={importHeader.verticalCustomer} onChange={e => setImportHeader(h => ({ ...h, verticalCustomer: e.target.value }))} className="border px-2 py-1 w-full" />
        </div>
        <div>
          <label className="block text-xs font-semibold">Vertical Consigned</label>
          <input name="verticalConsigned" value={importHeader.verticalConsigned} onChange={e => setImportHeader(h => ({ ...h, verticalConsigned: e.target.value }))} className="border px-2 py-1 w-full" />
        </div>
        <div>
          <label className="block text-xs font-semibold">Vertical Actual</label>
          <input name="verticalActual" value={importHeader.verticalActual} onChange={e => setImportHeader(h => ({ ...h, verticalActual: e.target.value }))} className="border px-2 py-1 w-full" />
        </div>
        {/* 3. Attention To */}
        <div className="col-span-4 font-semibold text-blue-900 mt-4 mb-2">Attention To</div>
        <div>
          <label className="block text-xs font-semibold">Title</label>
          <select name="attentionTitle" value={importHeader.attentionTitle} onChange={e => setImportHeader(h => ({ ...h, attentionTitle: e.target.value }))} className="border px-2 py-1 w-full">
            <option value="">Select</option>
            <option value="Miss">Miss</option>
            <option value="Mr">Mr</option>
            <option value="Mrs">Mrs</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold">Name</label>
          <input name="attentionName" value={importHeader.attentionName} onChange={e => setImportHeader(h => ({ ...h, attentionName: e.target.value }))} className="border px-2 py-1 w-full" />
        </div>
        <div>
          <label className="block text-xs font-semibold">Surname</label>
          <input name="attentionSurname" value={importHeader.attentionSurname} onChange={e => setImportHeader(h => ({ ...h, attentionSurname: e.target.value }))} className="border px-2 py-1 w-full" />
        </div>
        <div>
          <label className="block text-xs font-semibold">Nickname</label>
          <input name="attentionNickname" value={importHeader.attentionNickname} onChange={e => setImportHeader(h => ({ ...h, attentionNickname: e.target.value }))} className="border px-2 py-1 w-full" />
        </div>
        {/* 4. Contact Information */}
        <div className="col-span-4 font-semibold text-blue-900 mt-4 mb-2">Contact Information</div>
        <div>
          <label className="block text-xs font-semibold">Phone Number</label>
          <input name="phoneNumber" value={importHeader.phoneNumber} onChange={e => setImportHeader(h => ({ ...h, phoneNumber: e.target.value }))} className="border px-2 py-1 w-full" />
        </div>
        <div>
          <label className="block text-xs font-semibold">Office Number</label>
          <input name="officeNumber" value={importHeader.officeNumber} onChange={e => setImportHeader(h => ({ ...h, officeNumber: e.target.value }))} className="border px-2 py-1 w-full" />
        </div>
        <div>
          <label className="block text-xs font-semibold">Ext</label>
          <input name="ext" value={importHeader.ext} onChange={e => setImportHeader(h => ({ ...h, ext: e.target.value }))} className="border px-2 py-1 w-full" />
        </div>
      </div>
      {/* Ocean Freight Table */}
      <section className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Ocean Freight Charge (Import)</h3>
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 900 }}>
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th style={{ width: 100 }}>Origin Port Code</th>
                <th style={{ width: 120 }}>Origin Port Name</th>
                <th style={{ width: 100 }}>Destination Port Code</th>
                <th style={{ width: 120 }}>Destination Port Name</th>
                <th style={{ width: 80 }}>Via</th>
                <th style={{ width: 80 }}>Currency</th>
                <th style={{ width: 80 }}>20'</th>
                <th style={{ width: 80 }}>40'</th>
                <th style={{ width: 80 }}>45'</th>
                <th style={{ width: 80 }}>LCL</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {oceanRows.map((row, i) => (
                <OceanFreightRow
                  key={i}
                  row={row}
                  canRemove={oceanRows.length > 1}
                  onChange={(field, value) => updateCell(setOceanRows, i, field, value)}
                  onRemove={() => removeRow(setOceanRows, i)}
                />
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" onClick={() => addRow(setOceanRows, emptyOceanRow)} className="mt-2 px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
        <div className="mt-2">
          <label className="font-semibold">Remarks:</label>
          <textarea value={remarksOceanFreight} onChange={e => setRemarksOceanFreight(e.target.value)} className="w-full border border-blue-300 rounded px-2 py-1 mt-1" rows={2} />
        </div>
      </section>
      {/* Local Charge Table */}
      <section className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Local Charge</h3>
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 800 }}>
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th style={{ width: 120 }}>Item Charge Code</th>
                <th style={{ width: 180 }}>Item Charge Name</th>
                <th style={{ width: 80 }}>Currency</th>
                <th style={{ width: 80 }}>20'</th>
                <th style={{ width: 80 }}>40'</th>
                <th style={{ width: 80 }}>45'</th>
                <th style={{ width: 80 }}>LCL</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {localRows.map((row, i) => (
                <ChargeRow
                  key={i}
                  row={row}
                  canRemove={localRows.length > 1}
                  onChange={(field, value) => updateCell(setLocalRows, i, field, value)}
                  onRemove={() => removeRow(setLocalRows, i)}
                />
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" onClick={() => addRow(setLocalRows, emptyChargeRow)} className="mt-2 px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
        <div className="mt-2">
          <label className="font-semibold">Remarks:</label>
          <textarea value={remarksLocalCharge} onChange={e => setRemarksLocalCharge(e.target.value)} className="w-full border border-blue-300 rounded px-2 py-1 mt-1" rows={2} />
        </div>
      </section>
      {/* Customs Broker & Transport Charge Table */}
      <section className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Customs Broker & Transport Charge</h3>
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 800 }}>
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th style={{ width: 120 }}>Item Charge Code</th>
                <th style={{ width: 180 }}>Item Charge Name</th>
                <th style={{ width: 80 }}>Currency</th>
                <th style={{ width: 80 }}>20'</th>
                <th style={{ width: 80 }}>40'</th>
                <th style={{ width: 80 }}>45'</th>
                <th style={{ width: 80 }}>LCL</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {customsRows.map((row, i) => (
                <ChargeRow
                  key={i}
                  row={row}
                  canRemove={customsRows.length > 1}
                  onChange={(field, value) => updateCell(setCustomsRows, i, field, value)}
                  onRemove={() => removeRow(setCustomsRows, i)}
                />
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" onClick={() => addRow(setCustomsRows, emptyChargeRow)} className="mt-2 px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
        <div className="mt-2">
          <label className="font-semibold">Remarks:</label>
          <textarea value={remarksCustomsCharge} onChange={e => setRemarksCustomsCharge(e.target.value)} className="w-full border border-blue-300 rounded px-2 py-1 mt-1" rows={2} />
        </div>
      </section>
      {/* Others Charge Table */}
      <section className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Others Charge</h3>
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 800 }}>
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th style={{ width: 120 }}>Item Charge Code</th>
                <th style={{ width: 180 }}>Item Charge Name</th>
                <th style={{ width: 80 }}>Currency</th>
                <th style={{ width: 80 }}>20'</th>
                <th style={{ width: 80 }}>40'</th>
                <th style={{ width: 80 }}>45'</th>
                <th style={{ width: 80 }}>LCL</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {otherRows.map((row, i) => (
                <ChargeRow
                  key={i}
                  row={row}
                  canRemove={otherRows.length > 1}
                  onChange={(field, value) => updateCell(setOtherRows, i, field, value)}
                  onRemove={() => removeRow(setOtherRows, i)}
                />
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" onClick={() => addRow(setOtherRows, emptyChargeRow)} className="mt-2 px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
        <div className="mt-2">
          <label className="font-semibold">Remarks:</label>
          <textarea value={remarksOthersCharge} onChange={e => setRemarksOthersCharge(e.target.value)} className="w-full border border-blue-300 rounded px-2 py-1 mt-1" rows={2} />
        </div>
      </section>
      {/* Footer block */}
      <section className="w-full bg-blue-50 border border-blue-200 rounded-xl p-4 mt-6 shadow">
        <div className="mb-4 flex items-center gap-4">
          <label className="font-semibold">Credit Term:</label>
          <input type="number" name="creditTermDays" value={footer.creditTermDays || 30} onChange={e => setFooter({ ...footer, creditTermDays: e.target.value })} className="w-24 px-2 py-1 border border-blue-300 rounded" min={0} />
          <span>Days</span>
        </div>
        <p className="mb-4 text-gray-700">Hope the above offer is of interest to you and should you have any inquiry, please feel free to contact us. Look forward to serving you soon.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h4 className="font-semibold mb-2">Proposed by</h4>
            <input name="proposedBy.name" placeholder="Name" value={footer.proposedBy?.name || ""} onChange={e => setFooter({ ...footer, proposedBy: { ...footer.proposedBy, name: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
            <input name="proposedBy.company" placeholder="Company" value={footer.proposedBy?.company || ""} onChange={e => setFooter({ ...footer, proposedBy: { ...footer.proposedBy, company: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
            <input name="proposedBy.phone" placeholder="Phone No." value={footer.proposedBy?.phone || ""} onChange={e => setFooter({ ...footer, proposedBy: { ...footer.proposedBy, phone: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
            <input name="proposedBy.officeNo" placeholder="Office No." value={footer.proposedBy?.officeNo || ""} onChange={e => setFooter({ ...footer, proposedBy: { ...footer.proposedBy, officeNo: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
            <input name="proposedBy.ext" placeholder="Ext." value={footer.proposedBy?.ext || ""} onChange={e => setFooter({ ...footer, proposedBy: { ...footer.proposedBy, ext: e.target.value } })} className="w-full px-2 py-1 border border-blue-300 rounded" />
          </div>
          <div>
            <h4 className="font-semibold mb-2">Approved by</h4>
            <input name="approvedBy.name" placeholder="Name" value={footer.approvedBy?.name || ""} onChange={e => setFooter({ ...footer, approvedBy: { ...footer.approvedBy, name: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
            <input name="approvedBy.company" placeholder="Company" value={footer.approvedBy?.company || ""} onChange={e => setFooter({ ...footer, approvedBy: { ...footer.approvedBy, company: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
            <input name="approvedBy.phone" placeholder="Phone No." value={footer.approvedBy?.phone || ""} onChange={e => setFooter({ ...footer, approvedBy: { ...footer.approvedBy, phone: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
            <input name="approvedBy.officeNo" placeholder="Office No." value={footer.approvedBy?.officeNo || ""} onChange={e => setFooter({ ...footer, approvedBy: { ...footer.approvedBy, officeNo: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
            <input name="approvedBy.ext" placeholder="Ext." value={footer.approvedBy?.ext || ""} onChange={e => setFooter({ ...footer, approvedBy: { ...footer.approvedBy, ext: e.target.value } })} className="w-full px-2 py-1 border border-blue-300 rounded" />
          </div>
        </div>
      </section>
      {success && <div className="mt-4 text-green-600 font-semibold text-center">{success}</div>}
      {fail && <div className="mt-4 text-red-600 font-semibold text-center">{fail}</div>}
      <button type="submit" className="w-full py-3 mt-6 rounded-xl font-bold tracking-wide text-white bg-gradient-to-r from-[#0d1566] to-[#1a237e] shadow-lg hover:from-[#1a237e] hover:to-[#0d1566] transition-all text-lg">Create Quotation</button>
    </form>
  );
}
