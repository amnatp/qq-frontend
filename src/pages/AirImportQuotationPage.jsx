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

export default function AirImportQuotationPage() {
  const [header, setHeader] = useState(defaultHeader);
  const [airFreightRows, setAirFreightRows] = useState([{ ...emptyAirFreightRow }]);
  const [localChargeRows, setLocalChargeRows] = useState([{ ...emptyLocalChargeRow }]);
  const [customsRows, setCustomsRows] = useState([{ ...emptyCustomsRow }]);
  const [transportRows, setTransportRows] = useState([{ ...emptyTransportRow }]);
  const [othersRows, setOthersRows] = useState([{ ...emptyOthersRow }]);
  const [creditTermDays, setCreditTermDays] = useState(30);
  const [fhlFwbAmount, setFhlFwbAmount] = useState("400");
  const [signatureProposed, setSignatureProposed] = useState({ name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
  const [signatureApproved, setSignatureApproved] = useState({ name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Add/Remove/Update row handlers
  const addRow = (rows, setRows, emptyRow) => setRows([...rows, { ...emptyRow }]);
  const removeRow = (rows, setRows, idx) => setRows(rows.length > 1 ? rows.filter((_, i) => i !== idx) : rows);
  const updateRow = (rows, setRows, idx, field, value) => setRows(rows.map((row, i) => i === idx ? { ...row, [field]: value } : row));

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    const token = getToken();
    const payload = {
      header,
      airFreightCharge: {
        rows: airFreightRows,
        remarks: {
          cancellationRemarkText: "***Any cancellation/ amend/ no show is subject to additional charges once booking is made***",
          sscFscRemarkText: "- Above SSC & FSC is subject to change per Airline's announcement.",
          fhlFwbCurrency: "THB",
          fhlFwbAmount,
          fhlFwbPerText: "per HAWB."
        }
      },
      localCharge: { rows: localChargeRows },
      customsClearance: { rows: customsRows },
      transportCharge: { rows: transportRows },
      othersCharge: { rows: othersRows },
      creditTermDays,
      signatureProposed,
      signatureApproved,
    };
    try {
      const res = await fetch("http://localhost:4000/api/air-import-quotations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Failed to save");
      setSuccess("Quotation saved!");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ...UI rendering code will go here (Excel-like layout, tables, header, footer, etc.)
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
        className="mx-auto w-full"
        style={{
          maxWidth: 1200,
          background: "#fff",
          borderRadius: 18,
          boxShadow: "0 4px 24px 0 rgba(0,0,0,0.07)",
          padding: 0,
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
            paddingTop: 40,
          }}
        >
          Air Import Quotation Form
        </h1>
        <form
          className="max-w-full px-4 sm:px-6 md:px-8 py-4"
          onSubmit={handleSubmit}
        >
      {/* Header Block */}
      <div className="border border-black mb-6 p-4 bg-[#f8fbff]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
          <div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Date of Issue (Quotation):</span><input className="border-b border-black flex-1 px-1" value={header.dateOfIssue} onChange={e => setHeader({ ...header, dateOfIssue: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Time of Issue (Quotation):</span><input className="border-b border-black flex-1 px-1" value={header.timeOfIssue} onChange={e => setHeader({ ...header, timeOfIssue: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Quotation No.:</span><input className="border-b border-black flex-1 px-1" value={header.quotationNo} onChange={e => setHeader({ ...header, quotationNo: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Sub-quotation No.:</span><input className="border-b border-black flex-1 px-1" value={header.subQuotationNo} onChange={e => setHeader({ ...header, subQuotationNo: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Quotation Status:</span><input className="border-b border-black flex-1 px-1" value={header.quotationStatus} onChange={e => setHeader({ ...header, quotationStatus: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Incoterm:</span><input className="border-b border-black flex-1 px-1" value={header.incoterm} onChange={e => setHeader({ ...header, incoterm: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Quotation Effective:</span><input className="border-b border-black flex-1 px-1" value={header.quotationEffective} onChange={e => setHeader({ ...header, quotationEffective: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Quotation Valid:</span><input className="border-b border-black flex-1 px-1" value={header.quotationValid} onChange={e => setHeader({ ...header, quotationValid: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Shipment Type:</span><input className="border-b border-black flex-1 px-1" value={header.shipmentType} onChange={e => setHeader({ ...header, shipmentType: e.target.value })} /></div>
          </div>
          <div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Customer Name:</span><input className="border-b border-black flex-1 px-1" value={header.customerName} onChange={e => setHeader({ ...header, customerName: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Vertical:</span><input className="border-b border-black flex-1 px-1" value={header.verticalCustomer} onChange={e => setHeader({ ...header, verticalCustomer: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Consigned Shipment By:</span><input className="border-b border-black flex-1 px-1" value={header.consignedShipmentBy} onChange={e => setHeader({ ...header, consignedShipmentBy: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Vertical:</span><input className="border-b border-black flex-1 px-1" value={header.verticalConsigned} onChange={e => setHeader({ ...header, verticalConsigned: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Actual Customer:</span><input className="border-b border-black flex-1 px-1" value={header.actualCustomer} onChange={e => setHeader({ ...header, actualCustomer: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Vertical:</span><input className="border-b border-black flex-1 px-1" value={header.verticalActual} onChange={e => setHeader({ ...header, verticalActual: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Attention Title:</span><input className="border-b border-black flex-1 px-1" value={header.attentionTitle} onChange={e => setHeader({ ...header, attentionTitle: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Attention Name:</span><input className="border-b border-black flex-1 px-1" value={header.attentionName} onChange={e => setHeader({ ...header, attentionName: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Attention Surname:</span><input className="border-b border-black flex-1 px-1" value={header.attentionSurname} onChange={e => setHeader({ ...header, attentionSurname: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Attention Nickname:</span><input className="border-b border-black flex-1 px-1" value={header.attentionNickname} onChange={e => setHeader({ ...header, attentionNickname: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Phone Number:</span><input className="border-b border-black flex-1 px-1" value={header.phoneNumber} onChange={e => setHeader({ ...header, phoneNumber: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Office Number:</span><input className="border-b border-black flex-1 px-1" value={header.officeNumber} onChange={e => setHeader({ ...header, officeNumber: e.target.value })} /></div>
            <div className="flex flex-col sm:flex-row mb-1"><span className="font-semibold w-48 min-w-[10rem]">Ext:</span><input className="border-b border-black flex-1 px-1" value={header.ext} onChange={e => setHeader({ ...header, ext: e.target.value })} /></div>
          </div>
        </div>
      </div>

      {/* Air Freight Charge Table */}
      <div className="border-2 border-black mb-6">
        <div className="flex justify-between items-center bg-blue-900 text-white font-bold text-lg px-4 py-2 border-b-2 border-black">
          <span className="w-full text-center">Air Freight Charge</span>
          <button type="button" className="ml-4 px-3 py-1 bg-blue-700 text-white rounded" onClick={() => addRow(airFreightRows, setAirFreightRows, emptyAirFreightRow)}>+ Add Row</button>
        </div>
        <div className="overflow-x-auto w-full">
          <table className="min-w-[1200px] w-full table-fixed border-collapse">
            <thead>
              <tr className="bg-blue-100">
                <th className="border border-black" style={{ minWidth: 90 }}>Origin Code</th>
                <th className="border border-black" style={{ minWidth: 140 }}>Origin Name</th>
                <th className="border border-black" style={{ minWidth: 90 }}>Dest. Code</th>
                <th className="border border-black" style={{ minWidth: 140 }}>Dest. Name</th>
                <th className="border border-black" style={{ minWidth: 80 }}>Transfer</th>
                <th className="border border-black" style={{ minWidth: 120 }}>Place of Receive</th>
                <th className="border border-black" style={{ minWidth: 70 }}>Currency</th>
                <th className="border border-black" style={{ minWidth: 70 }}>Min</th>
                <th className="border border-black" style={{ minWidth: 70 }}>-45 Kg</th>
                <th className="border border-black" style={{ minWidth: 70 }}>+45 Kg</th>
                <th className="border border-black" style={{ minWidth: 70 }}>+100 Kg</th>
                <th className="border border-black" style={{ minWidth: 70 }}>+500 Kg</th>
                <th className="border border-black" style={{ minWidth: 80 }}>+1,000 Kg</th>
                <th className="border border-black" style={{ minWidth: 80 }}>SSC</th>
                <th className="border border-black" style={{ minWidth: 80 }}>FSC</th>
                <th className="border border-black" style={{ minWidth: 100 }}>Airline</th>
                <th className="border border-black" style={{ minWidth: 100 }}>Eff. Rate</th>
                <th className="border border-black" style={{ minWidth: 100 }}>Valid Rate</th>
                <th className="border border-black" style={{ minWidth: 100 }}>Inquiry No</th>
                <th className="border border-black" style={{ minWidth: 40 }}></th>
              </tr>
            </thead>
            <tbody>
              {airFreightRows.map((row, i) => (
                <tr key={i}>
                  {Object.keys(emptyAirFreightRow).map((field) => (
                    <td key={field} className="border border-black p-0"><input value={row[field]} onChange={e => updateRow(airFreightRows, setAirFreightRows, i, field, e.target.value)} className="w-full px-1 py-1 border-none bg-transparent" /></td>
                  ))}
                  <td className="border border-black text-center"><button type="button" onClick={() => removeRow(airFreightRows, setAirFreightRows, i)} className="text-red-600">🗑</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Air Freight Remarks */}
        <div className="border-t-2 border-black p-3 bg-gray-50 text-sm">
          <div className="mb-1 font-semibold">Remarks:</div>
          <div>***Any cancellation/ amend/ no show is subject to additional charges once booking is made***</div>
          <div>- Above SSC & FSC is subject to change per Airline's announcement.</div>
          <div className="flex items-center mt-1">- Rate subject to FHL / FWB: <span className="mx-1 font-semibold">THB</span> <input className="border-b border-black w-16 mx-1" value={fhlFwbAmount} onChange={e => setFhlFwbAmount(e.target.value)} /> <span className="ml-1">per HAWB.</span></div>
        </div>
      </div>

      {/* Local Charge Table */}
      <div className="border-2 border-black mb-6">
        <div className="flex justify-between items-center bg-blue-900 text-white font-bold text-lg px-4 py-2 border-b-2 border-black">
          <span className="w-full text-center">Local Charge</span>
          <button type="button" className="ml-4 px-3 py-1 bg-blue-700 text-white rounded" onClick={() => addRow(localChargeRows, setLocalChargeRows, emptyLocalChargeRow)}>+ Add Row</button>
        </div>
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr className="bg-blue-100">
              <th className="border border-black">Item Charge Code</th>
              <th className="border border-black">Item Charge Name</th>
              <th className="border border-black">Currency</th>
              <th className="border border-black">Minimum</th>
              <th className="border border-black">Over minimum</th>
              <th className="border border-black">Unit</th>
              <th className="border border-black">Remarks</th>
              <th className="border border-black"></th>
            </tr>
          </thead>
          <tbody>
            {localChargeRows.map((row, i) => (
              <tr key={i}>
                {Object.keys(emptyLocalChargeRow).map((field) => (
                  <td key={field} className="border border-black p-0"><input value={row[field]} onChange={e => updateRow(localChargeRows, setLocalChargeRows, i, field, e.target.value)} className="w-full px-1 py-1 border-none bg-transparent" /></td>
                ))}
                <td className="border border-black text-center"><button type="button" onClick={() => removeRow(localChargeRows, setLocalChargeRows, i)} className="text-red-600">🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Customs Clearance Charge Table */}
      <div className="border-2 border-black mb-6">
        <div className="flex justify-between items-center bg-blue-900 text-white font-bold text-lg px-4 py-2 border-b-2 border-black">
          <span className="w-full text-center">Customs Clearance Charge</span>
          <button type="button" className="ml-4 px-3 py-1 bg-blue-700 text-white rounded" onClick={() => addRow(customsRows, setCustomsRows, emptyCustomsRow)}>+ Add Row</button>
        </div>
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr className="bg-blue-100">
              <th className="border border-black">Item Charge Code</th>
              <th className="border border-black">Item Charge Name</th>
              <th className="border border-black">Currency</th>
              <th className="border border-black">Charge Rate</th>
              <th className="border border-black">Unit</th>
              <th className="border border-black">Remarks</th>
              <th className="border border-black"></th>
            </tr>
          </thead>
          <tbody>
            {customsRows.map((row, i) => (
              <tr key={i}>
                {Object.keys(emptyCustomsRow).map((field) => (
                  <td key={field} className="border border-black p-0"><input value={row[field]} onChange={e => updateRow(customsRows, setCustomsRows, i, field, e.target.value)} className="w-full px-1 py-1 border-none bg-transparent" /></td>
                ))}
                <td className="border border-black text-center"><button type="button" onClick={() => removeRow(customsRows, setCustomsRows, i)} className="text-red-600">🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Transport Charge Table */}
      <div className="border-2 border-black mb-6">
        <div className="flex justify-between items-center bg-blue-900 text-white font-bold text-lg px-4 py-2 border-b-2 border-black">
          <span className="w-full text-center">Transport Charge</span>
          <button type="button" className="ml-4 px-3 py-1 bg-blue-700 text-white rounded" onClick={() => addRow(transportRows, setTransportRows, emptyTransportRow)}>+ Add Row</button>
        </div>
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr className="bg-blue-100">
              <th className="border border-black">Item Charge Code</th>
              <th className="border border-black">Item Charge Name</th>
              <th className="border border-black">Currency</th>
              <th className="border border-black">4 Wheels</th>
              <th className="border border-black">6 Wheels</th>
              <th className="border border-black">10 Wheels</th>
              <th className="border border-black">Trailer 20’</th>
              <th className="border border-black">Trailer 40’</th>
              <th className="border border-black">Container Type</th>
              <th className="border border-black">Unit</th>
              <th className="border border-black">Remarks</th>
              <th className="border border-black"></th>
            </tr>
          </thead>
          <tbody>
            {transportRows.map((row, i) => (
              <tr key={i}>
                {Object.keys(emptyTransportRow).map((field) => (
                  <td key={field} className="border border-black p-0"><input value={row[field]} onChange={e => updateRow(transportRows, setTransportRows, i, field, e.target.value)} className="w-full px-1 py-1 border-none bg-transparent" /></td>
                ))}
                <td className="border border-black text-center"><button type="button" onClick={() => removeRow(transportRows, setTransportRows, i)} className="text-red-600">🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {/* If Any notes */}
        <div className="border-t-2 border-black p-3 bg-gray-50 text-sm">
          <div>If Any:</div>
          <div>Chassis Detention</div>
          <div className="mt-1">*** Exclude any customs inspection, inspection for lift on/off and any additional charges if incurred which will be advised case by case or as per official receipt***</div>
        </div>
      </div>

      {/* Others Charge Table */}
      <div className="border-2 border-black mb-6">
        <div className="flex justify-between items-center bg-blue-900 text-white font-bold text-lg px-4 py-2 border-b-2 border-black">
          <span className="w-full text-center">Others Charge</span>
          <button type="button" className="ml-4 px-3 py-1 bg-blue-700 text-white rounded" onClick={() => addRow(othersRows, setOthersRows, emptyOthersRow)}>+ Add Row</button>
        </div>
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr className="bg-blue-100">
              <th className="border border-black">Item Charge Code</th>
              <th className="border border-black">Item Charge Name</th>
              <th className="border border-black">Currency</th>
              <th className="border border-black">Charge Rate</th>
              <th className="border border-black">Unit</th>
              <th className="border border-black">Remarks</th>
              <th className="border border-black"></th>
            </tr>
          </thead>
          <tbody>
            {othersRows.map((row, i) => (
              <tr key={i}>
                {Object.keys(emptyOthersRow).map((field) => (
                  <td key={field} className="border border-black p-0"><input value={row[field]} onChange={e => updateRow(othersRows, setOthersRows, i, field, e.target.value)} className="w-full px-1 py-1 border-none bg-transparent" /></td>
                ))}
                <td className="border border-black text-center"><button type="button" onClick={() => removeRow(othersRows, setOthersRows, i)} className="text-red-600">🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer Section */}
      <div className="border border-black p-4 mb-6 bg-gray-50">
        <div className="flex items-center mb-2">
          <span className="font-semibold mr-2">Credit Term:</span>
          <input type="number" className="border-b border-black w-16 px-1 mr-2" value={creditTermDays} onChange={e => setCreditTermDays(e.target.value)} />
          <span>Days</span>
        </div>
        <div className="mb-2">
          <div className="font-semibold mb-1">Remarks:</div>
          <div>- Rate are subject to Customs Fee/ OT, WICE Overtime, Storage Charge and excluding to any irregularity charge which will advise case by case, also subject to other charge as per receipt.</div>
          <div>- Above rate is excluded to Customs Clearance, Customs inspection are at cost, OT, Labor and other charge as per receipt.</div>
        </div>
        <div className="mb-2">Hope the above offer is of interest to you and should you have any inquiry, please feel free to contact us. Look forward to serving you soon.</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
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
            {loading ? "Saving..." : "Submit Quotation"}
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
