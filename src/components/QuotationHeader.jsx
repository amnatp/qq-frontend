import React from "react";
import { ATTENTION_TITLE_OPTIONS } from "../constants/attentionTitleOptions";

export default function QuotationHeader({
  header,
  setHeader,
  isEdit = false,
  isSales = false,
}) {
  function handleChange(e) {
    const { name, value } = e.target;
    setHeader(prev => ({ ...prev, [name]: value }));
  }
  // Auto-fill date/time/readonly fields
  React.useEffect(() => {
    let cancelled = false;
    const initHeader = async () => {
      const now = new Date();
      const dateOfIssue = now.toISOString().slice(0, 10);
      const timeOfIssue = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      let quotationNo = header.quotationNo;

      if (!isEdit && !quotationNo) {
        try {
          const { getToken } = await import("../auth");
          const { getNextQuotationNumber } = await import("../api");
          const token = getToken();
          const result = await getNextQuotationNumber(token, "AirExport");
          quotationNo = result?.quotationNo || quotationNo;
        } catch {
          // fallback: keep existing quotationNo if any
        }
      }

      if (cancelled) return;
      setHeader(prev => ({
        ...prev,
        dateOfIssue: prev.dateOfIssue || dateOfIssue,
        timeOfIssue: prev.timeOfIssue || timeOfIssue,
        quotationNo: prev.quotationNo || quotationNo || "",
        subQuotationNo: prev.subQuotationNo || quotationNo || "",
        quotationStatus: prev.quotationStatus || "Pending",
      }));
    };

    initHeader();
    return () => {
      cancelled = true;
    };
  }, [header.quotationNo, isEdit, setHeader]);

  return (
    <section className="w-full bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8 shadow">
      <h2 className="text-xl font-bold text-wice-primary mb-6">Quotation Header</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* LEFT COLUMN */}
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <label className="font-semibold">Date of Issue</label>
            <input name="dateOfIssue" value={header.dateOfIssue || ""} readOnly className="w-full px-2 py-1 border border-blue-300 rounded bg-gray-100" />
            <label className="font-semibold">Time of Issue</label>
            <input name="timeOfIssue" value={header.timeOfIssue || ""} readOnly className="w-full px-2 py-1 border border-blue-300 rounded bg-gray-100" />
            <label className="font-semibold">Quotation No.</label>
            <input name="quotationNo" value={header.quotationNo || ""} readOnly className="w-full px-2 py-1 border border-blue-300 rounded bg-gray-100" />
            <label className="font-semibold">Revision No.</label>
            <input name="subQuotationNo" value={header.subQuotationNo || ""} readOnly className="w-full px-2 py-1 border border-blue-300 rounded bg-gray-100" />
            <label className="font-semibold">Quotation Status</label>
            <select
              name="quotationStatus"
              value={header.quotationStatus || "Pending"}
              onChange={handleChange}
              disabled={isSales}
              className={`w-full px-2 py-1 border border-blue-300 rounded ${isSales ? "bg-gray-100" : ""}`}
            >
              <option value="Pending">Pending</option>
              <option value="Postponed">Postponed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Won">Won</option>
              <option value="Lost">Lost</option>
            </select>
          </div>
          <div className="border-t border-blue-200 my-2"></div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <label className="font-semibold">Quotation Effective</label>
            <input name="quotationEffective" type="date" value={header.quotationEffective || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
            <label className="font-semibold">Quotation Valid</label>
            <input name="quotationValid" type="date" value={header.quotationValid || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
            <label className="font-semibold">Incoterm</label>
            <select name="incoterm" value={header.incoterm || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded">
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
            <label className="font-semibold">Shipment Type</label>
            <select name="shipmentType" value={header.shipmentType || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded">
              <option value="">Select</option>
              <option value="FCL">FCL</option>
              <option value="LCL">LCL</option>
              <option value="HA">HA</option>
            </select>
          </div>
        </div>
        {/* RIGHT COLUMN */}
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <label className="font-semibold">Customer Name</label>
            <input name="customerName" value={header.customerName || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
            <label className="font-semibold">Consigned Shipment By</label>
            <input name="consignedShipmentBy" value={header.consignedShipmentBy || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
            <label className="font-semibold">Actual Customer</label>
            <input name="actualCustomer" value={header.actualCustomer || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
            <label className="font-semibold">Vertical Customer</label>
            <input name="verticalCustomer" value={header.verticalCustomer || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
            <label className="font-semibold">Vertical (Consigned Shipment By)</label>
            <input name="verticalConsigned" value={header.verticalConsigned || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
            <label className="font-semibold">Vertical Actual</label>
            <input name="verticalActual" value={header.verticalActual || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
          </div>
          <div className="border-t border-blue-200 my-2"></div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <label className="font-semibold">Title</label>
            <select name="attentionTitle" value={header.attentionTitle || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded">
              {ATTENTION_TITLE_OPTIONS.map((option) => (
                <option key={option || "blank"} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <label className="font-semibold">Name</label>
            <input name="attentionName" value={header.attentionName || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
            <label className="font-semibold">Surname</label>
            <input name="attentionSurname" value={header.attentionSurname || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
            <label className="font-semibold">Nickname</label>
            <input name="attentionNickname" value={header.attentionNickname || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
          </div>
          <div className="border-t border-blue-200 my-2"></div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <label className="font-semibold">Phone Number</label>
            <input name="phoneNumber" value={header.phoneNumber || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
            <label className="font-semibold">Office Number</label>
            <input name="officeNumber" value={header.officeNumber || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
            <label className="font-semibold">Extension (Ext.)</label>
            <input name="extension" value={header.extension || ""} onChange={handleChange} className="w-full px-2 py-1 border border-blue-300 rounded" />
          </div>
        </div>
      </div>
    </section>
  );
}

// CSS (add to global or Tailwind config):
// .input { border: 1px solid #e5e7eb; border-radius: 4px; padding: 2px 8px; }
