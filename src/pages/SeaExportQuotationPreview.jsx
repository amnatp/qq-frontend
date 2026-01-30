import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "../styles/seaExportPreview.css";
import { getToken } from "../auth";

function val(v) {
  return v === undefined || v === null ? "" : v;
}

export default function SeaExportQuotationPreview() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuotation = async () => {
      setLoading(true);
      setError(null);
      setData(null);

      const token = getToken();
      if (!token) {
        setError("No authentication token found. Please log in.");
        setLoading(false);
        return;
      }

      const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
      const endpoint = `${API_URL}/api/quotations/${id}`;
      console.log(`Fetching from: ${endpoint}`);

      try {
        const response = await fetch(endpoint, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        console.log(`Response status: ${response.status}`);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const jsonData = await response.json();
        console.log("Data received:", jsonData);
        setData(jsonData);
      } catch (err) {
        console.error("Fetch error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchQuotation();
  }, [id]);

  if (loading) {
    return (
      <div className="sea-export-preview">
        <div style={{ textAlign: "center", padding: "50px" }}>
          <h3>Loading quotation...</h3>
          <div style={{ marginTop: "20px" }}>
            <div className="spinner" style={{
              width: "40px",
              height: "40px",
              border: "4px solid #f3f3f3",
              borderTop: "4px solid #3498db",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto",
            }}></div>
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="sea-export-preview">
        <div style={{ textAlign: "center", padding: "50px", color: "#d32f2f" }}>
          <h3>Error loading quotation</h3>
          <p><strong>Error:</strong> {error || "Data not found"}</p>
          <div style={{ marginTop: "30px" }}>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: "10px 20px",
                backgroundColor: "#1976d2",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                marginRight: "10px",
              }}
            >
              Retry
            </button>
            <button
              onClick={() => window.history.back()}
              style={{
                padding: "10px 20px",
                backgroundColor: "#757575",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Back to List
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render the quotation data - FIXED STRUCTURE
  const h = data.header || {};

  // Check the structure for debugging
  console.log("Data structure check:");
  console.log("oceanFreight rows:", data.oceanFreight?.rows);
  console.log("localCharge rows:", data.localCharge?.rows);
  console.log("customsClearance rows:", data.customsClearance?.rows);
  console.log("transportCharge rows:", data.transportCharge?.rows);
  console.log("othersCharge rows:", data.othersCharge?.rows);

  return (
    <div className="sea-export-preview">
      <div className="title-bar">Export Sea Freight's Quotation</div>

      {/* Header block */}
      <div className="header-grid">
        <div className="header-label">Quotation No.</div>
        <div className="header-value">{val(h.quotationNo || data.quotationNo)}</div>
        <div className="header-label">Sub Quotation No.</div>
        <div className="header-value">{val(h.subQuotationNo)}</div>
        <div className="header-label">Status</div>
        <div className="header-value">{val(h.quotationStatus)}</div>
        <div className="header-label">Incoterm</div>
        <div className="header-value">{val(h.incoterm)}</div>
        <div className="header-label">Effective</div>
        <div className="header-value">{val(h.quotationEffective)}</div>
        <div className="header-label">Valid</div>
        <div className="header-value">{val(h.quotationValid)}</div>
        <div className="header-label">Shipment Type</div>
        <div className="header-value">{val(h.shipmentType)}</div>
        <div className="header-label">Date</div>
        <div className="header-value">{val(h.dateOfIssue)}</div>
        <div className="header-label">Time</div>
        <div className="header-value">{val(h.timeOfIssue)}</div>
        <div className="header-label">Customer</div>
        <div className="header-value">{val(h.customerName)}</div>
        <div className="header-label">Vertical</div>
        <div className="header-value">{val(h.verticalCustomer)}</div>
        <div className="header-label">Consigned By</div>
        <div className="header-value">{val(h.consignedShipmentBy)}</div>
        <div className="header-label">Vertical</div>
        <div className="header-value">{val(h.verticalConsigned)}</div>
        <div className="header-label">Actual Customer</div>
        <div className="header-value">{val(h.actualCustomer)}</div>
        <div className="header-label">Vertical</div>
        <div className="header-value">{val(h.verticalActual)}</div>
        <div className="header-label">Attention</div>
        <div className="header-value">{[h.attentionTitle, h.attentionName, h.attentionSurname, h.attentionNickname].filter(Boolean).join(" ")}</div>
        <div className="header-label">Phone</div>
        <div className="header-value">{val(h.phoneNumber)}</div>
        <div className="header-label">Office</div>
        <div className="header-value">{val(h.officeNumber)}</div>
        <div className="header-label">Ext</div>
        <div className="header-value">{val(h.ext)}</div>
      </div>

      {/* Ocean Freight Charge Table - FIXED */}
      <div className="section-title">OCEAN FREIGHT CHARGE</div>
      <div className="scroll-x">
        <table>
          <thead>
            <tr>
              <th>Origin Port Code</th>
              <th>Origin Port Name</th>
              <th>Destination Port Code</th>
              <th>Destination Port Name</th>
              <th>Via</th>
              <th>Final Destination</th>
              <th>Currency</th>
              <th>20'</th>
              <th>40'</th>
              <th>45'</th>
              <th>LCL</th>
              <th>Container Type</th>
              <th>Shipping Line</th>
              <th>Transit Time (T/T)</th>
              <th>DEM</th>
              <th>DET</th>
              <th>Effective Rate</th>
              <th>Validity Rate</th>
              <th>Inquiry No.</th>
            </tr>
          </thead>
          <tbody>
            {(data.oceanFreight?.rows || []).map((r, i) => (
              <tr key={i}>
                <td>{val(r.originPortCode)}</td>
                <td>{val(r.originPortName)}</td>
                <td>{val(r.destinationPortCode)}</td>
                <td>{val(r.destinationPortName)}</td>
                <td>{val(r.via)}</td>
                <td>{val(r.finalDestination)}</td>
                <td>{val(r.currency)}</td>
                {/* FIXED: Access rates from r.rates object */}
                <td className="numeric">{val(r.rates?.["20"])}</td>
                <td className="numeric">{val(r.rates?.["40"])}</td>
                <td className="numeric">{val(r.rates?.["45"])}</td>
                <td className="numeric">{val(r.rates?.LCL)}</td>
                <td>{val(r.containerType)}</td>
                <td>{val(r.shippingLine)}</td>
                <td>{val(r.transitTime)}</td>
                <td>{val(r.freetimeDEM)}</td>
                <td>{val(r.freetimeDET)}</td>
                <td>{val(r.effectiveRateDate)}</td>
                <td>{val(r.validityRateDate)}</td>
                <td>{val(r.inquiryNo)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="remarks">{val(data.oceanFreight?.remarks)}</div>

      {/* Local Charge Table - FIXED */}
      <div className="section-title">LOCAL CHARGE</div>
      <div className="scroll-x">
        <table>
          <thead>
            <tr>
              <th>Charge Code</th>
              <th>Charge Name</th>
              <th>Currency</th>
              <th>20'</th>
              <th>40'</th>
              <th>45'</th>
              <th>LCL</th>
              <th>Container Type</th>
              <th>Unit</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {(data.localCharge?.rows || []).map((r, i) => (
              <tr key={i}>
                {/* FIXED: Using 'code' and 'name' instead of 'chargeCode' and 'chargeName' */}
                <td>{val(r.code)}</td>
                <td>{val(r.name)}</td>
                <td>{val(r.currency)}</td>
                {/* FIXED: Access rates from r.rates object */}
                <td className="numeric">{val(r.rates?.["20"])}</td>
                <td className="numeric">{val(r.rates?.["40"])}</td>
                <td className="numeric">{val(r.rates?.["45"])}</td>
                <td className="numeric">{val(r.rates?.LCL)}</td>
                <td>{val(r.containerType)}</td>
                <td>{val(r.unit)}</td>
                <td>{val(r.remarks)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="remarks">{val(data.localCharge?.remarks)}</div>

      {/* Customs Clearance Table - FIXED */}
      <div className="section-title">CUSTOMS CLEARANCE</div>
      <div className="scroll-x">
        <table>
          <thead>
            <tr>
              <th>Charge Code</th>
              <th>Charge Name</th>
              <th>Currency</th>
              <th>20'</th>
              <th>40'</th>
              <th>45'</th>
              <th>LCL</th>
              <th>Container Type</th>
              <th>Unit</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {(data.customsClearance?.rows || []).map((r, i) => (
              <tr key={i}>
                {/* FIXED: Using 'code' and 'name' instead of 'chargeCode' and 'chargeName' */}
                <td>{val(r.code)}</td>
                <td>{val(r.name)}</td>
                <td>{val(r.currency)}</td>
                {/* FIXED: Access rates from r.rates object */}
                <td className="numeric">{val(r.rates?.["20"])}</td>
                <td className="numeric">{val(r.rates?.["40"])}</td>
                <td className="numeric">{val(r.rates?.["45"])}</td>
                <td className="numeric">{val(r.rates?.LCL)}</td>
                <td>{val(r.containerType)}</td>
                <td>{val(r.unit)}</td>
                <td>{val(r.remarks)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Transport Charge Table - FIXED */}
      <div className="section-title">TRANSPORT CHARGE</div>
      <div className="scroll-x">
        <table>
          <thead>
            <tr>
              <th>Item Charge Code</th>
              <th>Item Charge Name</th>
              <th>Origin City</th>
              <th>Pickup Address</th>
              <th>Destination City</th>
              <th>Delivery Address</th>
              <th>Currency</th>
              <th>4 Wheels</th>
              <th>6 Wheels</th>
              <th>10 Wheels</th>
              <th>Trailer 20'</th>
              <th>Trailer 40'</th>
              <th>Container Type</th>
              <th>Unit</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {(data.transportCharge?.rows || []).map((r, i) => (
              <tr key={i}>
                {/* FIXED: Using 'code' and 'name' instead of 'chargeCode' and 'chargeName' */}
                <td>{val(r.code)}</td>
                <td>{val(r.name)}</td>
                <td>{val(r.originCity)}</td>
                <td>{val(r.pickupAddress)}</td>
                <td>{val(r.destinationCity)}</td>
                <td>{val(r.deliveryAddress)}</td>
                <td>{val(r.currency)}</td>
                {/* FIXED: Direct property access instead of nested */}
                <td className="numeric">{val(r.wheels4)}</td>
                <td className="numeric">{val(r.wheels6)}</td>
                <td className="numeric">{val(r.wheels10)}</td>
                <td className="numeric">{val(r.trailer20)}</td>
                <td className="numeric">{val(r.trailer40)}</td>
                <td>{val(r.containerType)}</td>
                <td>{val(r.unit)}</td>
                <td>{val(r.remarks)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="remarks">{val(data.transportCharge?.notes)}</div>

      {/* Others Charge Table - FIXED */}
      <div className="section-title">OTHERS CHARGE</div>
      <div className="scroll-x">
        <table>
          <thead>
            <tr>
              <th>Charge Code</th>
              <th>Charge Name</th>
              <th>Currency</th>
              <th>20'</th>
              <th>40'</th>
              <th>45'</th>
              <th>LCL</th>
              <th>Container Type</th>
              <th>Unit</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {(data.othersCharge?.rows || []).map((r, i) => (
              <tr key={i}>
                {/* FIXED: Using 'code' and 'name' instead of 'chargeCode' and 'chargeName' */}
                <td>{val(r.code)}</td>
                <td>{val(r.name)}</td>
                <td>{val(r.currency)}</td>
                {/* FIXED: Access rates from r.rates object */}
                <td className="numeric">{val(r.rates?.["20"])}</td>
                <td className="numeric">{val(r.rates?.["40"])}</td>
                <td className="numeric">{val(r.rates?.["45"])}</td>
                <td className="numeric">{val(r.rates?.LCL)}</td>
                <td>{val(r.containerType)}</td>
                <td>{val(r.unit)}</td>
                <td>{val(r.remarks)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer - FIXED */}
      <div className="footer-block">
        <div className="footer-row">
          <div>Credit Term: {val(data.creditTermDays)} days</div>
        </div>
        <div>{val(data.footerRemark) || "This quotation is subject to our standard terms and conditions."}</div>
        <div className="signature-blocks">
          <div className="signature">
            Proposed By: {val(data.signatureProposed?.name)}
            {data.signatureProposed?.company && <div>Company: {val(data.signatureProposed.company)}</div>}
            {data.signatureProposed?.phoneNo && <div>Phone: {val(data.signatureProposed.phoneNo)}</div>}
            {data.signatureProposed?.officeNo && <div>Office: {val(data.signatureProposed.officeNo)}</div>}
            {data.signatureProposed?.ext && <div>Ext: {val(data.signatureProposed.ext)}</div>}
          </div>
          <div className="signature">
            Approved By: {val(data.signatureApproved?.name)}
            {data.signatureApproved?.company && <div>Company: {val(data.signatureApproved.company)}</div>}
            {data.signatureApproved?.phoneNo && <div>Phone: {val(data.signatureApproved.phoneNo)}</div>}
            {data.signatureApproved?.officeNo && <div>Office: {val(data.signatureApproved.officeNo)}</div>}
            {data.signatureApproved?.ext && <div>Ext: {val(data.signatureApproved.ext)}</div>}
          </div>
        </div>
      </div>

      <div style={{ marginTop: "24px", textAlign: "center" }}>
        <button
          onClick={() => {
            const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
            window.open(`${API_URL}/api/sea-export-quotations/${id}/download`, "_blank")
          }}
          style={{
            padding: "12px 24px",
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "4px",
            fontSize: "16px",
            cursor: "pointer",
            marginRight: "12px",
          }}
        >
          Download Excel
        </button>
        <button
          onClick={() => window.history.back()}
          style={{
            padding: "12px 24px",
            backgroundColor: "#2196F3",
            color: "white",
            border: "none",
            borderRadius: "4px",
            fontSize: "16px",
            cursor: "pointer",
          }}
        >
          Back to List
        </button>
      </div>
    </div>
  );
}