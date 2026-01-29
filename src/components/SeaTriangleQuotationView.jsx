import React from "react";

export default function SeaTriangleQuotationView({ quotation, onDownload }) {
  if (!quotation) return <div className="text-center text-gray-500">No quotation data.</div>;
  const header = quotation.triangleHeader || {};
  const ocean = quotation.triangleOceanFreight || {};
  const local = quotation.triangleLocalCharge || {};
  const customs = quotation.triangleCustomsClearance || {};
  const transport = quotation.triangleTransportCharge || {};
  const others = quotation.triangleOthersCharge || {};
  const creditTermDays = quotation.creditTermDays;
  const signatureProposed = quotation.signatureProposed || {};
  const signatureApproved = quotation.signatureApproved || {};

  return (
    <div className="max-w-6xl mx-auto bg-white border border-gray-300 rounded-xl shadow p-6 relative">
      {/* Title Bar */}
      <div className="w-full text-center font-bold text-white text-2xl py-4 mb-2" style={{ background: "#0d1566", borderRadius: "0.75rem" }}>
        Import Sea Freight's Quotation
      </div>
      {/* Header Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
        <div className="col-span-4 font-semibold text-blue-900 mb-2">Quotation Basic Info</div>
        <div><span className="block text-xs font-semibold">Time of Issue</span><div>{header.timeOfIssue}</div></div>
        <div><span className="block text-xs font-semibold">Quotation No</span><div>{header.quotationNo}</div></div>
        <div><span className="block text-xs font-semibold">Sub Quotation No</span><div>{header.subQuotationNo}</div></div>
        <div><span className="block text-xs font-semibold">Quotation Status</span><div>{header.quotationStatus}</div></div>
        <div><span className="block text-xs font-semibold">Quotation Effective</span><div>{header.quotationEffective}</div></div>
        <div><span className="block text-xs font-semibold">Quotation Valid</span><div>{header.quotationValid}</div></div>
        <div><span className="block text-xs font-semibold">Shipment Type</span><div>{header.shipmentType}</div></div>
        <div className="col-span-4 font-semibold text-blue-900 mt-4 mb-2">Customer</div>
        <div><span className="block text-xs font-semibold">Customer Name</span><div>{header.customerName}</div></div>
        <div><span className="block text-xs font-semibold">Consigned Shipment By</span><div>{header.consignedShipmentBy}</div></div>
        <div><span className="block text-xs font-semibold">Actual Customer</span><div>{header.actualCustomer}</div></div>
        <div><span className="block text-xs font-semibold">Vertical Customer</span><div>{header.verticalCustomer}</div></div>
        <div><span className="block text-xs font-semibold">Vertical Consigned</span><div>{header.verticalConsigned}</div></div>
        <div><span className="block text-xs font-semibold">Vertical Actual</span><div>{header.verticalActual}</div></div>
        <div className="col-span-4 font-semibold text-blue-900 mt-4 mb-2">Attention To</div>
        <div><span className="block text-xs font-semibold">Title</span><div>{header.attentionTitle}</div></div>
        <div><span className="block text-xs font-semibold">Name</span><div>{header.attentionName}</div></div>
        <div><span className="block text-xs font-semibold">Surname</span><div>{header.attentionSurname}</div></div>
        <div><span className="block text-xs font-semibold">Nickname</span><div>{header.attentionNickname}</div></div>
        <div className="col-span-4 font-semibold text-blue-900 mt-4 mb-2">Contact Information</div>
        <div><span className="block text-xs font-semibold">Phone Number</span><div>{header.phoneNumber}</div></div>
        <div><span className="block text-xs font-semibold">Office Number</span><div>{header.officeNumber}</div></div>
        <div><span className="block text-xs font-semibold">Ext</span><div>{header.ext}</div></div>
      </div>
      {/* Intro Text */}
      <div className="w-full text-left text-base text-black mb-3 mt-4">
        Firstly, we really appreciate you so much for your inquiry. We would like to offer you our import rate as per the following details:
      </div>
      {/* Ocean Freight Table */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-lg mb-0">Ocean Freight Charge (Triangle)</h3>
          <button onClick={onDownload} className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">Download Excel</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 1800 }}>
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th rowSpan={2} style={{ width: 110 }}>Origin Port Code</th>
                <th rowSpan={2} style={{ width: 160 }}>Origin Port Name</th>
                <th rowSpan={2} style={{ width: 110 }}>Destination Port Code</th>
                <th rowSpan={2} style={{ width: 160 }}>Destination Port Name</th>
                <th rowSpan={2} style={{ width: 90 }}>Via</th>
                <th rowSpan={2} style={{ width: 140 }}>Final Destination</th>
                <th rowSpan={2} style={{ width: 80 }}>Currency</th>
                <th colSpan={4} style={{ width: 300 }}>Rates</th>
                <th rowSpan={2} style={{ width: 120 }}>Container Type</th>
                <th rowSpan={2} style={{ width: 140 }}>Shipping Line</th>
                <th rowSpan={2} style={{ width: 110 }}>Transit Time (T/T)</th>
                <th colSpan={2} style={{ width: 140 }}>Freetime (Day)</th>
                <th rowSpan={2} style={{ width: 120 }}>Effective Rate</th>
                <th rowSpan={2} style={{ width: 120 }}>Validity Rate</th>
                <th rowSpan={2} style={{ width: 120 }}>Inquiry No.</th>
                <th rowSpan={2} style={{ width: 180 }}>Remarks</th>
              </tr>
              <tr>
                <th style={{ width: 70 }}>20'</th>
                <th style={{ width: 70 }}>40'</th>
                <th style={{ width: 70 }}>45'</th>
                <th style={{ width: 70 }}>LCL</th>
                <th style={{ width: 70 }}>DEM</th>
                <th style={{ width: 70 }}>DET</th>
              </tr>
            </thead>
            <tbody>
              {(ocean.rows || []).map((row, i) => (
                <tr key={i}>
                  <td>{row.originPortCode}</td>
                  <td>{row.originPortName}</td>
                  <td>{row.destinationPortCode}</td>
                  <td>{row.destinationPortName}</td>
                  <td>{row.via}</td>
                  <td>{row.finalDestination}</td>
                  <td>{row.currency}</td>
                  <td>{row.rates?.["20"]}</td>
                  <td>{row.rates?.["40"]}</td>
                  <td>{row.rates?.["45"]}</td>
                  <td>{row.rates?.["LCL"]}</td>
                  <td>{row.containerType}</td>
                  <td>{row.shippingLine}</td>
                  <td>{row.transitTime}</td>
                  <td>{row.freetimeDEM}</td>
                  <td>{row.freetimeDET}</td>
                  <td>{row.effectiveRate}</td>
                  <td>{row.validityRate}</td>
                  <td>{row.inquiryNo}</td>
                  <td>{row.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-2 text-sm text-gray-700">Remarks: <span className="font-normal">{ocean.remarks}</span></div>
      </div>
      {/* Local Charge Table */}
      <div className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Local Charge</h3>
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 1200 }}>
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th style={{ width: 120 }}>Item Charge Code</th>
                <th style={{ width: 180 }}>Item Charge Name</th>
                <th style={{ width: 80 }}>Currency</th>
                <th style={{ width: 80 }}>20'</th>
                <th style={{ width: 80 }}>40'</th>
                <th style={{ width: 80 }}>45'</th>
                <th style={{ width: 80 }}>LCL</th>
                <th style={{ width: 120 }}>Container Type</th>
                <th style={{ width: 120 }}>Unit</th>
                <th style={{ width: 180 }}>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {(local.rows || []).map((row, i) => (
                <tr key={i}>
                  <td>{row.code}</td>
                  <td>{row.name}</td>
                  <td>{row.currency}</td>
                  <td>{row.rates?.["20"]}</td>
                  <td>{row.rates?.["40"]}</td>
                  <td>{row.rates?.["45"]}</td>
                  <td>{row.rates?.["LCL"]}</td>
                  <td>{row.containerType}</td>
                  <td>{row.unit}</td>
                  <td>{row.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-2 text-sm text-gray-700">Remarks: <span className="font-normal">{local.remarks}</span></div>
      </div>
      {/* Customs Clearance Table */}
      <div className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Customs Clearance Charge</h3>
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 1200 }}>
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th style={{ width: 120 }}>Item Charge Code</th>
                <th style={{ width: 180 }}>Item Charge Name</th>
                <th style={{ width: 80 }}>Currency</th>
                <th style={{ width: 80 }}>20'</th>
                <th style={{ width: 80 }}>40'</th>
                <th style={{ width: 80 }}>45'</th>
                <th style={{ width: 80 }}>LCL</th>
                <th style={{ width: 120 }}>Container Type</th>
                <th style={{ width: 120 }}>Unit</th>
                <th style={{ width: 180 }}>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {(customs.rows || []).map((row, i) => (
                <tr key={i}>
                  <td>{row.code}</td>
                  <td>{row.name}</td>
                  <td>{row.currency}</td>
                  <td>{row.rates?.["20"]}</td>
                  <td>{row.rates?.["40"]}</td>
                  <td>{row.rates?.["45"]}</td>
                  <td>{row.rates?.["LCL"]}</td>
                  <td>{row.containerType}</td>
                  <td>{row.unit}</td>
                  <td>{row.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Transport Charge Table */}
      <div className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Transport Charge</h3>
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 1600 }}>
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th rowSpan={2} style={{ width: 120 }}>Item Charge Code</th>
                <th rowSpan={2} style={{ width: 180 }}>Item Charge Name</th>
                <th colSpan={2} style={{ width: 300 }}>Origin</th>
                <th colSpan={2} style={{ width: 300 }}>Destination</th>
                <th rowSpan={2} style={{ width: 80 }}>Currency</th>
                <th rowSpan={2} style={{ width: 80 }}>4 Wheels</th>
                <th rowSpan={2} style={{ width: 80 }}>6 Wheels</th>
                <th rowSpan={2} style={{ width: 80 }}>10 Wheels</th>
                <th colSpan={2} style={{ width: 200 }}>Trailer</th>
                <th rowSpan={2} style={{ width: 120 }}>Container Type</th>
                <th rowSpan={2} style={{ width: 120 }}>Unit</th>
                <th rowSpan={2} style={{ width: 180 }}>Remarks</th>
              </tr>
              <tr>
                <th style={{ width: 150 }}>Origin City (Pick up)</th>
                <th style={{ width: 150 }}>Place of receive (Address)</th>
                <th style={{ width: 150 }}>Destination City (Delivery)</th>
                <th style={{ width: 150 }}>Place of Delivery (Address)</th>
                <th style={{ width: 100 }}>20'</th>
                <th style={{ width: 100 }}>40'</th>
              </tr>
            </thead>
            <tbody>
              {(transport.rows || []).map((row, i) => (
                <tr key={i}>
                  <td>{row.code}</td>
                  <td>{row.name}</td>
                  <td>{row.originCity}</td>
                  <td>{row.pickupAddress}</td>
                  <td>{row.destinationCity}</td>
                  <td>{row.deliveryAddress}</td>
                  <td>{row.currency}</td>
                  <td>{row.wheels4}</td>
                  <td>{row.wheels6}</td>
                  <td>{row.wheels10}</td>
                  <td>{row.trailer20}</td>
                  <td>{row.trailer40}</td>
                  <td>{row.containerType}</td>
                  <td>{row.unit}</td>
                  <td>{row.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="w-full text-left mb-6 mt-2">
          <div className="mt-2 text-xs text-gray-700 bg-yellow-50 border-l-4 border-yellow-400 p-2">
            <strong>If Any:</strong> Chassis Detention<br />
            <span>*** Exclude any customs inspection, inspection for lift on/off and any additional charges if incurred which will be advised case by case or as per official receipt***</span>
            {transport.notes && (
              <div className="mt-1 whitespace-pre-line">{transport.notes}</div>
            )}
          </div>
        </div>
      </div>
      {/* Others Charge Table */}
      <div className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Others Charge</h3>
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 1200 }}>
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th style={{ width: 120 }}>Item Charge Code</th>
                <th style={{ width: 180 }}>Item Charge Name</th>
                <th style={{ width: 80 }}>Currency</th>
                <th style={{ width: 80 }}>20'</th>
                <th style={{ width: 80 }}>40'</th>
                <th style={{ width: 80 }}>45'</th>
                <th style={{ width: 80 }}>LCL</th>
                <th style={{ width: 120 }}>Container Type</th>
                <th style={{ width: 120 }}>Unit</th>
                <th style={{ width: 180 }}>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {(others.rows || []).map((row, i) => (
                <tr key={i}>
                  <td>{row.code}</td>
                  <td>{row.name}</td>
                  <td>{row.currency}</td>
                  <td>{row.rates?.["20"]}</td>
                  <td>{row.rates?.["40"]}</td>
                  <td>{row.rates?.["45"]}</td>
                  <td>{row.rates?.["LCL"]}</td>
                  <td>{row.containerType}</td>
                  <td>{row.unit}</td>
                  <td>{row.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Footer Section */}
      <div className="w-full bg-blue-50 border border-blue-200 rounded-xl p-4 mt-6 shadow">
        <div className="mb-4 flex items-center gap-4">
          <span className="font-semibold">Credit Term:</span>
          <span>{creditTermDays} Days</span>
        </div>
        <p className="mb-4 text-gray-700">Hope the above offer is of interest to you and should you have any inquiry, please feel free to contact us. Look forward to serving you soon.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h4 className="font-semibold mb-2">Proposed by</h4>
            <div>Name: {signatureProposed.name}</div>
            <div>Company: {signatureProposed.company}</div>
            <div>Phone No.: {signatureProposed.phoneNo}</div>
            <div>Office No.: {signatureProposed.officeNo}</div>
            <div>Ext.: {signatureProposed.ext}</div>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Approved by</h4>
            <div>Name: {signatureApproved.name}</div>
            <div>Company: {signatureApproved.company}</div>
            <div>Phone No.: {signatureApproved.phoneNo}</div>
            <div>Office No.: {signatureApproved.officeNo}</div>
            <div>Ext.: {signatureApproved.ext}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
