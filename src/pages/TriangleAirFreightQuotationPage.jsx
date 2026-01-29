import React, { useState } from "react";
import { getToken } from "../auth";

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

// Wice Logistics color palette and font
const COLORS = {
  primary: '#1A237E', // Navy blue
  secondary: '#00B8D9', // Teal
  background: '#F4F6F8', // Light gray
  border: '#E0E3E7',
  text: '#222B45',
  accent: '#FFB300', // Amber
  white: '#FFFFFF',
  error: '#D32F2F',
};
const FONT_FAMILY = 'Inter, Segoe UI, Arial, sans-serif';

export default function TriangleAirFreightQuotationPage() {
  const [header, setHeader] = useState(defaultHeader);
  const [airFreightRows, setAirFreightRows] = useState([{ ...emptyAirFreightRow }]);
  const [fhlFwbAmount, setFhlFwbAmount] = useState("400");
  const [localChargeRows, setLocalChargeRows] = useState([{ ...emptyLocalChargeRow }]);
  const [customsRows, setCustomsRows] = useState([{ ...emptyCustomsRow }]);
  const [transportRows, setTransportRows] = useState([{ ...emptyTransportRow }]);
  const [othersRows, setOthersRows] = useState([{ ...emptyOthersRow }]);
  const [creditTermDays, setCreditTermDays] = useState(30);
  const [signatureProposed, setSignatureProposed] = useState({ name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
  const [signatureApproved, setSignatureApproved] = useState({ name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
    // Convert numeric fields to numbers for backend schema
    const airFreightRowsNum = airFreightRows.map(row => ({
      ...row,
      min: parseNumber(row.min),
      rateMinus45Kg: parseNumber(row.rateMinus45Kg),
      ratePlus45Kg: parseNumber(row.ratePlus45Kg),
      ratePlus100Kg: parseNumber(row.ratePlus100Kg),
      ratePlus500Kg: parseNumber(row.ratePlus500Kg),
      ratePlus1000Kg: parseNumber(row.ratePlus1000Kg),
      ssc: parseNumber(row.ssc),
      fsc: parseNumber(row.fsc),
      effectiveRate: row.effectiveRate || undefined,
      validityRate: row.validityRate || undefined,
    }));
    const localChargeRowsNum = localChargeRows.map(row => ({
      ...row,
      minimum: parseNumber(row.minimum),
      overMinimum: parseNumber(row.overMinimum),
    }));
    const customsRowsNum = customsRows.map(row => ({
      ...row,
      chargeRate: parseNumber(row.chargeRate),
    }));
    const transportRowsNum = transportRows.map(row => ({
      ...row,
      wheels4: parseNumber(row.wheels4),
      wheels6: parseNumber(row.wheels6),
      wheels10: parseNumber(row.wheels10),
      trailer20: parseNumber(row.trailer20),
      trailer40: parseNumber(row.trailer40),
    }));
    const othersRowsNum = othersRows.map(row => ({
      ...row,
      chargeRate: parseNumber(row.chargeRate),
    }));
    const payload = {
      header,
      airFreight: {
        rows: airFreightRowsNum,
        fhlFwbCurrency: "THB",
        fhlFwbAmount: parseNumber(fhlFwbAmount)
      },
      localCharge: { rows: localChargeRowsNum },
      customsClearance: { rows: customsRowsNum },
      transportCharge: { rows: transportRowsNum },
      othersCharge: { rows: othersRowsNum },
      creditTermDays: parseNumber(creditTermDays),
      signatureProposed,
      signatureApproved,
    };
    try {
      const res = await fetch("http://localhost:4000/api/air-triangle-quotations", {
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

  return (
    <form className="p-8 max-w-full mx-auto border-4 border-black bg-white" style={{ fontFamily: 'Arial, sans-serif' }} onSubmit={handleSubmit}>
      {/* Title Bar */}
      <div className="w-full text-center font-bold text-white text-2xl py-3 mb-4" style={{ background: '#0d1566', borderRadius: '0.5rem' }}>
        Triangle Air Freight's Quotation
      </div>
      {/* Intro sentence */}
      {/* <div className="mb-4 text-center italic">Please fill in the details as per the quotation template below.</div> */}
      {/* Header Block */}
      <div className="border border-black mb-6 p-4 bg-[#f8fbff]">
        <div className="grid grid-cols-2 gap-4 mb-2">
          <div>
            {[
              ["Date of Issue (Quotation)", "dateOfIssue"],
              ["Time of Issue (Quotation)", "timeOfIssue"],
              ["Quotation No.", "quotationNo"],
              ["Sub-quotation No.", "subQuotationNo"],
              ["Quotation Status", "quotationStatus"],
              ["Incoterm", "incoterm"],
              ["Quotation Effective", "quotationEffective"],
              ["Quotation Valid", "quotationValid"],
              ["Shipment Type", "shipmentType"],
            ].map(([label, key]) => (
              <div className="flex mb-1" key={key}><span className="font-semibold w-48">{label}:</span><input className="border-b border-black flex-1 px-1" value={header[key]} onChange={e => setHeader({ ...header, [key]: e.target.value })} /></div>
            ))}
          </div>
          <div>
            {/* Customer Name + Vertical */}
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
            {/* Contact Info */}
            <div className="flex mb-1 items-center"><span className="font-semibold w-48">Phone Number:</span><input className="border-b border-black flex-1 px-1" value={header.phoneNumber} onChange={e => setHeader({ ...header, phoneNumber: e.target.value })} /></div>
            <div className="flex mb-1 items-center"><span className="font-semibold w-48">Office Number:</span><input className="border-b border-black flex-1 px-1 mr-2" value={header.officeNumber} onChange={e => setHeader({ ...header, officeNumber: e.target.value })} /><span className="font-semibold mx-2">Ext:</span><input className="border-b border-black w-16 px-1" value={header.ext} onChange={e => setHeader({ ...header, ext: e.target.value })} /></div>
          </div>
        </div>
      </div>
      {/* Air Freight Charge Table */}
      <div className="border-2 border-black mb-6 overflow-x-auto">
        <div className="flex justify-between items-center bg-blue-900 text-white font-bold text-lg px-4 py-2 border-b-2 border-black min-w-[900px]">
          <span className="w-full text-center">Air Freight Charge</span>
          <button type="button" className="ml-4 px-3 py-1 bg-blue-700 text-white rounded" onClick={() => addRow(airFreightRows, setAirFreightRows, emptyAirFreightRow)}>+ Add Row</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1400px] table-fixed border-collapse">
            <thead>
              <tr className="bg-blue-100">
                <th className="border border-black">Origin Airport Code</th>
                <th className="border border-black">Origin Airport Name</th>
                <th className="border border-black">Destination Airport Code</th>
                <th className="border border-black">Destination Airport Name</th>
                <th className="border border-black">Transfer</th>
                <th className="border border-black">Final Destination</th>
                <th className="border border-black">Currency</th>
                <th className="border border-black">Min</th>
                <th className="border border-black">-45 Kg</th>
                <th className="border border-black">+45 Kg</th>
                <th className="border border-black">+100 Kg</th>
                <th className="border border-black">+500 Kg</th>
                <th className="border border-black">+1,000 Kg</th>
                <th className="border border-black">SSC</th>
                <th className="border border-black">FSC</th>
                <th className="border border-black">Airline</th>
                <th className="border border-black">Effective Rate</th>
                <th className="border border-black">Validity Rate</th>
                <th className="border border-black">Inquiry No.</th>
                <th className="border border-black"></th>
              </tr>
            </thead>
            <tbody>
              {airFreightRows.map((row, i) => (
                <tr key={i}>
                  {Object.keys(emptyAirFreightRow).map((field, idx) => (
                    <td key={field} className="border border-black p-0">
                      {field === "effectiveRate" || field === "validityRate" ? (
                        <input type="date" value={row[field]} onChange={e => updateRow(airFreightRows, setAirFreightRows, i, field, e.target.value)} className="w-full px-1 py-1 border-none bg-transparent" />
                      ) : (
                        <input value={row[field]} onChange={e => updateRow(airFreightRows, setAirFreightRows, i, field, e.target.value)} className={`w-full px-1 py-1 border-none bg-transparent ${["min","rateMinus45Kg","ratePlus45Kg","ratePlus100Kg","ratePlus500Kg","ratePlus1000Kg","ssc","fsc"].includes(field)?'text-right':''}`} />
                      )}
                    </td>
                  ))}
                  <td className="border border-black text-center"><button type="button" onClick={() => removeRow(airFreightRows, setAirFreightRows, i)} className="text-red-600" disabled={airFreightRows.length === 1}>🗑</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Air Freight Remarks */}
        <div className="border-t-2 border-black p-3 bg-gray-50 text-sm">
          <div className="mb-1 font-semibold">Remarks: ***Any cancellation/ amend/ no show is subject to additional charges once booking is made***</div>
          <div>- Above SSC & FSC is subject to change per Airline's announcement.</div>
          <div className="flex items-center mt-1">- Rate subject to FHL / FWB: <span className="mx-1 font-semibold">THB</span> <input className="border-b border-black w-16 mx-1 bg-yellow-200" value={fhlFwbAmount} onChange={e => setFhlFwbAmount(e.target.value)} /> <span className="ml-1">per HAWB.</span></div>
        </div>
      </div>
      {/* Local Charge Table */}
      <div className="border-2 border-black mb-6 overflow-x-auto">
        <div className="flex justify-between items-center bg-blue-900 text-white font-bold text-lg px-4 py-2 border-b-2 border-black min-w-[700px]">
          <span className="w-full text-center">Local Charge</span>
          <button type="button" className="ml-4 px-3 py-1 bg-blue-700 text-white rounded" onClick={() => addRow(localChargeRows, setLocalChargeRows, emptyLocalChargeRow)}>+ Add Row</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] table-fixed border-collapse">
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
                    <td key={field} className={`border border-black p-0 ${["minimum","overMinimum"].includes(field)?'text-right':''}`}><input value={row[field]} onChange={e => updateRow(localChargeRows, setLocalChargeRows, i, field, e.target.value)} className="w-full px-1 py-1 border-none bg-transparent" /></td>
                  ))}
                  <td className="border border-black text-center"><button type="button" onClick={() => removeRow(localChargeRows, setLocalChargeRows, i)} className="text-red-600" disabled={localChargeRows.length === 1}>🗑</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Customs Clearance Charge Table */}
      <div className="border-2 border-black mb-6 overflow-x-auto">
        <div className="flex justify-between items-center bg-blue-900 text-white font-bold text-lg px-4 py-2 border-b-2 border-black min-w-[700px]">
          <span className="w-full text-center">Customs Clearance Charge</span>
          <button type="button" className="ml-4 px-3 py-1 bg-blue-700 text-white rounded" onClick={() => addRow(customsRows, setCustomsRows, emptyCustomsRow)}>+ Add Row</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] table-fixed border-collapse">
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
                    <td key={field} className={`border border-black p-0 ${field==="chargeRate"?'text-right':''}`}><input value={row[field]} onChange={e => updateRow(customsRows, setCustomsRows, i, field, e.target.value)} className="w-full px-1 py-1 border-none bg-transparent" /></td>
                  ))}
                  <td className="border border-black text-center"><button type="button" onClick={() => removeRow(customsRows, setCustomsRows, i)} className="text-red-600" disabled={customsRows.length === 1}>🗑</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Transport Charge Table */}
      <div className="border-2 border-black mb-6 overflow-x-auto">
        <div className="flex justify-between items-center bg-blue-900 text-white font-bold text-lg px-4 py-2 border-b-2 border-black min-w-[900px]">
          <span className="w-full text-center">Transport Charge</span>
          <button type="button" className="ml-4 px-3 py-1 bg-blue-700 text-white rounded" onClick={() => addRow(transportRows, setTransportRows, emptyTransportRow)}>+ Add Row</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] table-fixed border-collapse">
            <thead>
              <tr className="bg-blue-100">
                <th className="border border-black">Item Charge Code</th>
                <th className="border border-black">Item Charge Name</th>
                <th className="border border-black">Currency</th>
                <th className="border border-black">4 Wheels</th>
                <th className="border border-black">6 Wheels</th>
                <th className="border border-black">10 Wheels</th>
                <th className="border border-black">Trailer 20'</th>
                <th className="border border-black">Trailer 40'</th>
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
                    <td key={field} className={`border border-black p-0 ${["wheels4","wheels6","wheels10","trailer20","trailer40"].includes(field)?'text-right':''}`}><input value={row[field]} onChange={e => updateRow(transportRows, setTransportRows, i, field, e.target.value)} className="w-full px-1 py-1 border-none bg-transparent" /></td>
                  ))}
                  <td className="border border-black text-center"><button type="button" onClick={() => removeRow(transportRows, setTransportRows, i)} className="text-red-600" disabled={transportRows.length === 1}>🗑</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* If Any notes */}
        <div className="border-t-2 border-black p-3 bg-gray-50 text-sm">
          <div>If Any:</div>
          <div>Chassis Detention</div>
          <div className="mt-1">*** Exclude any customs inspection, inspection for lift on/off and any additional charges if incurred which will be advised case by case or as per official receipt***</div>
        </div>
      </div>
      {/* Others Charge Table */}
      <div className="border-2 border-black mb-6 overflow-x-auto">
        <div className="flex justify-between items-center bg-blue-900 text-white font-bold text-lg px-4 py-2 border-b-2 border-black min-w-[700px]">
          <span className="w-full text-center">Others Charge</span>
          <button type="button" className="ml-4 px-3 py-1 bg-blue-700 text-white rounded" onClick={() => addRow(othersRows, setOthersRows, emptyOthersRow)}>+ Add Row</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] table-fixed border-collapse">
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
                    <td key={field} className={`border border-black p-0 ${field==="chargeRate"?'text-right':''}`}><input value={row[field]} onChange={e => updateRow(othersRows, setOthersRows, i, field, e.target.value)} className="w-full px-1 py-1 border-none bg-transparent" /></td>
                  ))}
                  <td className="border border-black text-center"><button type="button" onClick={() => removeRow(othersRows, setOthersRows, i)} className="text-red-600" disabled={othersRows.length === 1}>🗑</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Footer Section */}
      <div className="border border-black p-4 mb-6 bg-gray-50">
        <div className="flex items-center mb-2">
          <span className="font-semibold mr-2">Credit Term:</span>
          <input type="number" className="border-b border-black w-16 px-1 mr-2 bg-yellow-200" value={creditTermDays} onChange={e => setCreditTermDays(e.target.value)} />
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
      <button type="submit" className="mt-8 px-6 py-2 bg-blue-700 text-white rounded" disabled={loading}>
        {loading ? "Saving..." : "Create Quotation"}
      </button>
      {error && <div className="text-red-600 mt-2">{error}</div>}
      {success && <div className="text-green-600 mt-2">{success}</div>}
    </form>
  );
}
