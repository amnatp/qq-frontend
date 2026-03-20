import React from "react";
import { ATTENTION_TITLE_OPTIONS } from "../constants/attentionTitleOptions";

export default function QuotationHeaderTriangle({ header = {}, setHeader, errors = {} }) {
  function getCurrentTimeString() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours.toString().padStart(2, '0')}.${minutes} ${ampm}`;
  }
  React.useEffect(() => {
    if (!header.timeOfIssue) setHeader(h => ({ ...h, timeOfIssue: getCurrentTimeString() }));
    // eslint-disable-next-line
  }, []);
  return (
    <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-4 bg-blue-50 border border-blue-200 rounded-xl p-4">
      {/* Quotation Basic Info */}
      <div className="col-span-4 font-semibold text-blue-900 mb-2">Quotation Basic Info</div>
      <div>
        <label className="block text-xs font-semibold">Time of Issue *</label>
        <input name="timeOfIssue" value={header.timeOfIssue || ""} readOnly className="border px-2 py-1 w-full bg-gray-100 cursor-not-allowed" />
        {errors.timeOfIssue && <span className="text-red-500 text-xs">{errors.timeOfIssue}</span>}
      </div>
      <div>
        <label className="block text-xs font-semibold">Quotation No *</label>
        <input name="quotationNo" value={header.quotationNo || ""} onChange={e => setHeader(h => ({ ...h, quotationNo: e.target.value }))} className="border px-2 py-1 w-full" />
        {errors.quotationNo && <span className="text-red-500 text-xs">{errors.quotationNo}</span>}
      </div>
      <div>
        <label className="block text-xs font-semibold">Revision No. *</label>
        <input
          name="subQuotationNo"
          value={header.subQuotationNo || ""}
          readOnly
          className="border px-2 py-1 w-full bg-gray-100 cursor-not-allowed"
        />
        {errors.subQuotationNo && <span className="text-red-500 text-xs">{errors.subQuotationNo}</span>}
      </div>
      <div>
        <label className="block text-xs font-semibold">Quotation Status *</label>
        <select name="quotationStatus" value={header.quotationStatus || "Pending"} onChange={e => setHeader(h => ({ ...h, quotationStatus: e.target.value }))} className="border px-2 py-1 w-full">
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        {errors.quotationStatus && <span className="text-red-500 text-xs">{errors.quotationStatus}</span>}
      </div>
      <div>
        <label className="block text-xs font-semibold">Incoterm *</label>
        <input name="incoterm" value={header.incoterm || ""} onChange={e => setHeader(h => ({ ...h, incoterm: e.target.value }))} className="border px-2 py-1 w-full" />
        {errors.incoterm && <span className="text-red-500 text-xs">{errors.incoterm}</span>}
      </div>
      <div>
        <label className="block text-xs font-semibold">Quotation Effective *</label>
        <input type="date" name="quotationEffective" value={header.quotationEffective || ""} onChange={e => setHeader(h => ({ ...h, quotationEffective: e.target.value }))} className="border px-2 py-1 w-full" />
        {errors.quotationEffective && <span className="text-red-500 text-xs">{errors.quotationEffective}</span>}
      </div>
      <div>
        <label className="block text-xs font-semibold">Quotation Valid *</label>
        <input type="date" name="quotationValid" value={header.quotationValid || ""} onChange={e => setHeader(h => ({ ...h, quotationValid: e.target.value }))} className="border px-2 py-1 w-full" />
        {errors.quotationValid && <span className="text-red-500 text-xs">{errors.quotationValid}</span>}
      </div>
      <div>
        <label className="block text-xs font-semibold">Shipment Type *</label>
        <select name="shipmentType" value={header.shipmentType || ""} onChange={e => setHeader(h => ({ ...h, shipmentType: e.target.value }))} className="border px-2 py-1 w-full">
          <option value="">Select</option>
          <option value="HA">HA</option>
          <option value="HB">HB</option>
          <option value="HC">HC</option>
        </select>
        {errors.shipmentType && <span className="text-red-500 text-xs">{errors.shipmentType}</span>}
      </div>
      {/* Customer section */}
      <div className="col-span-4 font-semibold text-blue-900 mt-4 mb-2">Customer</div>
      <div>
        <label className="block text-xs font-semibold">Customer Name *</label>
        <input name="customerName" value={header.customerName || ""} onChange={e => setHeader(h => ({ ...h, customerName: e.target.value }))} className="border px-2 py-1 w-full" />
        {errors.customerName && <span className="text-red-500 text-xs">{errors.customerName}</span>}
      </div>
      <div>
        <label className="block text-xs font-semibold">Consigned Shipment By</label>
        <input name="consignedShipmentBy" value={header.consignedShipmentBy || ""} onChange={e => setHeader(h => ({ ...h, consignedShipmentBy: e.target.value }))} className="border px-2 py-1 w-full" />
      </div>
      <div>
        <label className="block text-xs font-semibold">Actual Customer</label>
        <input name="actualCustomer" value={header.actualCustomer || ""} onChange={e => setHeader(h => ({ ...h, actualCustomer: e.target.value }))} className="border px-2 py-1 w-full" />
      </div>
      {/* Vertical fields */}
      <div>
        <label className="block text-xs font-semibold">Vertical Customer</label>
        <input name="verticalCustomer" value={header.verticalCustomer || ""} onChange={e => setHeader(h => ({ ...h, verticalCustomer: e.target.value }))} className="border px-2 py-1 w-full" />
      </div>
      <div>
        <label className="block text-xs font-semibold">Vertical Consigned</label>
        <input name="verticalConsigned" value={header.verticalConsigned || ""} onChange={e => setHeader(h => ({ ...h, verticalConsigned: e.target.value }))} className="border px-2 py-1 w-full" />
      </div>
      <div>
        <label className="block text-xs font-semibold">Vertical Actual</label>
        <input name="verticalActual" value={header.verticalActual || ""} onChange={e => setHeader(h => ({ ...h, verticalActual: e.target.value }))} className="border px-2 py-1 w-full" />
      </div>
      {/* Attention To */}
      <div className="col-span-4 font-semibold text-blue-900 mt-4 mb-2">Attention To</div>
      <div>
        <label className="block text-xs font-semibold">Title</label>
        <select name="attentionTitle" value={header.attentionTitle || ""} onChange={e => setHeader(h => ({ ...h, attentionTitle: e.target.value }))} className="border px-2 py-1 w-full">
          {ATTENTION_TITLE_OPTIONS.map((option) => (
            <option key={option || "blank"} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-semibold">Name</label>
        <input name="attentionName" value={header.attentionName || ""} onChange={e => setHeader(h => ({ ...h, attentionName: e.target.value }))} className="border px-2 py-1 w-full" />
      </div>
      <div>
        <label className="block text-xs font-semibold">Surname</label>
        <input name="attentionSurname" value={header.attentionSurname || ""} onChange={e => setHeader(h => ({ ...h, attentionSurname: e.target.value }))} className="border px-2 py-1 w-full" />
      </div>
      <div>
        <label className="block text-xs font-semibold">Nickname</label>
        <input name="attentionNickname" value={header.attentionNickname || ""} onChange={e => setHeader(h => ({ ...h, attentionNickname: e.target.value }))} className="border px-2 py-1 w-full" />
      </div>
      {/* Contact Information */}
      <div className="col-span-4 font-semibold text-blue-900 mt-4 mb-2">Contact Information</div>
      <div>
        <label className="block text-xs font-semibold">Phone Number</label>
        <input name="phoneNumber" value={header.phoneNumber || ""} onChange={e => setHeader(h => ({ ...h, phoneNumber: e.target.value }))} className="border px-2 py-1 w-full" />
      </div>
      <div>
        <label className="block text-xs font-semibold">Office Number</label>
        <input name="officeNumber" value={header.officeNumber || ""} onChange={e => setHeader(h => ({ ...h, officeNumber: e.target.value }))} className="border px-2 py-1 w-full" />
      </div>
      <div>
        <label className="block text-xs font-semibold">Ext</label>
        <input name="ext" value={header.ext || ""} onChange={e => setHeader(h => ({ ...h, ext: e.target.value }))} className="border px-2 py-1 w-full" />
      </div>
    </div>
  );
}
