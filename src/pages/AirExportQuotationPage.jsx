
import QuotationHeader from "../components/QuotationHeader";
import React, { useState } from "react";
import { getToken } from "../auth";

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

const emptyHeader = {
  dateOfIssue: "",
  timeOfIssue: "",
  quotationNo: "",
  subQuotationNo: "",
  quotationStatus: "",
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


// Table row templates (move above component for use in useState)
const emptyAirFreightRow = {
  originAirportCode: "",
  originAirportName: "",
  destinationAirportCode: "",
  destinationAirportName: "",
  transfer: "",
  finalDestination: "",
  currency: "USD",
  min: "",
  rateMinus45Kg: "",
  ratePlus45Kg: "",
  ratePlus100Kg: "",
  ratePlus500Kg: "",
  ratePlus1000Kg: "",
  ssc: "",
  fsc: "",
  airline: "",
  effectiveRate: "",
  validityRate: "",
  inquiryNo: "",
};
const emptyLocalChargeRow = { code: "", name: "", currency: "", minimum: "", overMinimum: "", unit: "", remarks: "" };
const emptyCustomsRow = { code: "", name: "", currency: "", chargeRate: "", unit: "", remarks: "" };
const emptyTransportRow = { code: "", name: "", currency: "", wheels4: "", wheels6: "", wheels10: "", trailer20: "", trailer40: "", containerType: "", unit: "", remarks: "" };
const emptyOthersRow = { code: "", name: "", currency: "", chargeRate: "", unit: "", remarks: "" };

export default function AirExportQuotationPage() {
  const [header, setHeader] = useState(emptyHeader);
  // Each table starts with one row by default
  const [airFreightRows, setAirFreightRows] = useState([{ ...emptyAirFreightRow }]);
  const [localChargeRows, setLocalChargeRows] = useState([{ ...emptyLocalChargeRow }]);
  const [customsRows, setCustomsRows] = useState([{ ...emptyCustomsRow }]);
  const [transportRows, setTransportRows] = useState([{ ...emptyTransportRow }]);
  const [othersRows, setOthersRows] = useState([{ ...emptyOthersRow }]);
  const [creditTermDays, setCreditTermDays] = useState(0);
  // Remove footerRemarksText state, use static remarks instead
  // Add signature fields for footer section
  const [signatureProposed, setSignatureProposed] = useState({ name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
  const [signatureApproved, setSignatureApproved] = useState({ name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleHeaderChange(e) {
    setHeader({ ...header, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    const token = getToken();
    fetch("http://localhost:4000/api/air-export-quotations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { "Authorization": `Bearer ${token}` } : {})
      },
      body: JSON.stringify({
        airHeader: header,
        airFreight: { rows: airFreightRows },
        localCharge: { rows: localChargeRows },
        customsClearance: { rows: customsRows },
        transportCharge: { rows: transportRows },
        othersCharge: { rows: othersRows },
        creditTermDays,
        // footerRemarksText removed, remarks are static
        signatureProposed,
        signatureApproved,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to save");
        return res.json();
      })
      .then(() => setSuccess("Quotation saved!"))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  // ...existing code...

  // Add/Remove row handlers
  const addRow = (rows, setRows, emptyRow) => setRows([...rows, { ...emptyRow }]);
  const removeRow = (rows, setRows, idx) => setRows(rows.filter((_, i) => i !== idx));
  const updateRow = (rows, setRows, idx, field, value) => setRows(rows.map((row, i) => i === idx ? { ...row, [field]: value } : row));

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
          Air Export Quotation Form
        </h1>
        <form className="max-w-full p-4" onSubmit={handleSubmit}>
          <QuotationHeader header={header} setHeader={setHeader} />

      {/* Air Freight Table */}
      <div className="overflow-x-auto mb-8">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-lg">Air Freight Charge</h3>
          <button type="button" onClick={() => addRow(airFreightRows, setAirFreightRows, emptyAirFreightRow)} className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
        </div>
        <table className="w-full border border-gray-300 text-sm" style={{ minWidth: 1400 }}>
          <thead className="bg-blue-100">
            <tr>
              <th>Origin Code</th><th>Origin Name</th><th>Dest. Code</th><th>Dest. Name</th><th>Transfer</th><th>Final Dest.</th><th>Currency</th><th>Min</th><th>-45 Kg</th><th>+45 Kg</th><th>+100 Kg</th><th>+500 Kg</th><th>+1,000 Kg</th><th>SSC</th><th>FSC</th><th>Airline</th><th>Eff. Rate</th><th>Valid Rate</th><th>Inquiry No</th><th></th>
            </tr>
          </thead>
          <tbody>
            {airFreightRows.map((row, i) => (
              <tr key={i}>
                {Object.keys(emptyAirFreightRow).map((field) => (
                  <td key={field}><input value={row[field]} onChange={e => updateRow(airFreightRows, setAirFreightRows, i, field, e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                ))}
                <td><button type="button" onClick={() => removeRow(airFreightRows, setAirFreightRows, i)} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200">🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Local Charge Table */}
      <div className="overflow-x-auto mb-8">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-lg">Local Charge</h3>
          <button type="button" onClick={() => addRow(localChargeRows, setLocalChargeRows, emptyLocalChargeRow)} className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
        </div>
        <table className="w-full border border-gray-300 text-sm" style={{ minWidth: 900 }}>
          <thead className="bg-blue-100">
            <tr>
              <th>Code</th><th>Name</th><th>Currency</th><th>Minimum</th><th>Over Min</th><th>Unit</th><th>Remarks</th><th></th>
            </tr>
          </thead>
          <tbody>
            {localChargeRows.map((row, i) => (
              <tr key={i}>
                {Object.keys(emptyLocalChargeRow).map((field) => (
                  <td key={field}><input value={row[field]} onChange={e => updateRow(localChargeRows, setLocalChargeRows, i, field, e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                ))}
                <td><button type="button" onClick={() => removeRow(localChargeRows, setLocalChargeRows, i)} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200">🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Customs Clearance Table */}
      <div className="overflow-x-auto mb-8">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-lg">Customs Clearance</h3>
          <button type="button" onClick={() => addRow(customsRows, setCustomsRows, emptyCustomsRow)} className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
        </div>
        <table className="w-full border border-gray-300 text-sm" style={{ minWidth: 900 }}>
          <thead className="bg-blue-100">
            <tr>
              <th>Code</th><th>Name</th><th>Currency</th><th>Charge Rate</th><th>Unit</th><th>Remarks</th><th></th>
            </tr>
          </thead>
          <tbody>
            {customsRows.map((row, i) => (
              <tr key={i}>
                {Object.keys(emptyCustomsRow).map((field) => (
                  <td key={field}><input value={row[field]} onChange={e => updateRow(customsRows, setCustomsRows, i, field, e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                ))}
                <td><button type="button" onClick={() => removeRow(customsRows, setCustomsRows, i)} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200">🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Transport Charge Table */}
      <div className="overflow-x-auto mb-8">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-lg">Transport Charge</h3>
          <button type="button" onClick={() => addRow(transportRows, setTransportRows, emptyTransportRow)} className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
        </div>
        <table className="w-full border border-gray-300 text-sm" style={{ minWidth: 1200 }}>
          <thead className="bg-blue-100">
            <tr>
              <th>Code</th><th>Name</th><th>Currency</th><th>4 Wheels</th><th>6 Wheels</th><th>10 Wheels</th><th>Trailer 20'</th><th>Trailer 40'</th><th>Container Type</th><th>Unit</th><th>Remarks</th><th></th>
            </tr>
          </thead>
          <tbody>
            {transportRows.map((row, i) => (
              <tr key={i}>
                {Object.keys(emptyTransportRow).map((field) => (
                  <td key={field}><input value={row[field]} onChange={e => updateRow(transportRows, setTransportRows, i, field, e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                ))}
                <td><button type="button" onClick={() => removeRow(transportRows, setTransportRows, i)} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200">🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Others Charge Table */}
      <div className="overflow-x-auto mb-8">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-lg">Others Charge</h3>
          <button type="button" onClick={() => addRow(othersRows, setOthersRows, emptyOthersRow)} className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
        </div>
        <table className="w-full border border-gray-300 text-sm" style={{ minWidth: 900 }}>
          <thead className="bg-blue-100">
            <tr>
              <th>Code</th><th>Name</th><th>Currency</th><th>Charge Rate</th><th>Unit</th><th>Remarks</th><th></th>
            </tr>
          </thead>
          <tbody>
            {othersRows.map((row, i) => (
              <tr key={i}>
                {Object.keys(emptyOthersRow).map((field) => (
                  <td key={field}><input value={row[field]} onChange={e => updateRow(othersRows, setOthersRows, i, field, e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                ))}
                <td><button type="button" onClick={() => removeRow(othersRows, setOthersRows, i)} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200">🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>


      {/* Footer fields */}
      <div className="mb-4">
        <label className="block text-sm font-medium">Credit Term Days</label>
        <input type="number" className="mt-1 block w-32 border border-gray-300 rounded px-2 py-1" value={creditTermDays} onChange={e => setCreditTermDays(e.target.value)} />
      </div>

      {/* Static Remarks Section */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Remarks:</label>
        <div className="bg-gray-50 border border-gray-200 rounded p-3 text-sm whitespace-pre-line">
          {'- Rate are subject to Customs Fee/ OT, WICE Overtime, Storage Charge and excluding to any irregularity charge which will advise case by case, also subject to other charge as per receipt.\n- Above rate is excluded to Customs Clearance, Customs inspection are at cost, OT, Labor and other charge as per receipt.\n\nHope the above offer is of interest to you and should you have any inquiry, please feel free to contact us. Look forward to serving you soon.'}
        </div>
      </div>

      {/* Footer Signature Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
        <div>
          <div className="font-semibold mb-1">Proposed by</div>
          <input className="mb-1 w-full border border-gray-300 rounded px-2 py-1" placeholder="Name" value={signatureProposed.name} onChange={e => setSignatureProposed({ ...signatureProposed, name: e.target.value })} />
          <input className="mb-1 w-full border border-gray-300 rounded px-2 py-1" placeholder="Company" value={signatureProposed.company} onChange={e => setSignatureProposed({ ...signatureProposed, company: e.target.value })} />
          <input className="mb-1 w-full border border-gray-300 rounded px-2 py-1" placeholder="Phone No." value={signatureProposed.phoneNo} onChange={e => setSignatureProposed({ ...signatureProposed, phoneNo: e.target.value })} />
          <input className="mb-1 w-full border border-gray-300 rounded px-2 py-1" placeholder="Office No." value={signatureProposed.officeNo} onChange={e => setSignatureProposed({ ...signatureProposed, officeNo: e.target.value })} />
          <input className="w-full border border-gray-300 rounded px-2 py-1" placeholder="Ext" value={signatureProposed.ext} onChange={e => setSignatureProposed({ ...signatureProposed, ext: e.target.value })} />
        </div>
        <div>
          <div className="font-semibold mb-1">Approved by</div>
          <input className="mb-1 w-full border border-gray-300 rounded px-2 py-1" placeholder="Name" value={signatureApproved.name} onChange={e => setSignatureApproved({ ...signatureApproved, name: e.target.value })} />
          <input className="mb-1 w-full border border-gray-300 rounded px-2 py-1" placeholder="Company" value={signatureApproved.company} onChange={e => setSignatureApproved({ ...signatureApproved, company: e.target.value })} />
          <input className="mb-1 w-full border border-gray-300 rounded px-2 py-1" placeholder="Phone No." value={signatureApproved.phoneNo} onChange={e => setSignatureApproved({ ...signatureApproved, phoneNo: e.target.value })} />
          <input className="mb-1 w-full border border-gray-300 rounded px-2 py-1" placeholder="Office No." value={signatureApproved.officeNo} onChange={e => setSignatureApproved({ ...signatureApproved, officeNo: e.target.value })} />
          <input className="w-full border border-gray-300 rounded px-2 py-1" placeholder="Ext" value={signatureApproved.ext} onChange={e => setSignatureApproved({ ...signatureApproved, ext: e.target.value })} />
        </div>
      </div>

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
              cursor: loading ? "not-allowed" : "pointer",
              fontFamily: FONT_FAMILY,
              transition: "background 0.2s, box-shadow 0.2s",
            }}
            disabled={loading}
          >
            {loading ? "Saving..." : "Create Quotation"}
          </button>
          {error && <div className="text-red-600 mt-2">{error}</div>}
          {success && <div className="text-green-600 mt-2">{success}</div>}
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
