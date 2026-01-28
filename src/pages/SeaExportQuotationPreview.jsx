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
  const [apiEndpoint, setApiEndpoint] = useState("");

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

      // Use the SAME endpoint pattern as your list component
      const endpoint = `http://localhost:4000/api/quotations/${id}`;
      setApiEndpoint(endpoint);

      console.log(`Fetching from: ${endpoint}`);
      console.log(`Token available: ${!!token}`);

      try {
        const response = await fetch(endpoint, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        console.log(`Response status: ${response.status}`);

        if (!response.ok) {
          // If 404, try alternative endpoint pattern
          if (response.status === 404) {
            const altEndpoint = `http://localhost:4000/api/sea-export-quotations/${id}`;
            console.log(`Trying alternative endpoint: ${altEndpoint}`);

            const altResponse = await fetch(altEndpoint, {
              headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            });

            if (!altResponse.ok) {
              throw new Error(`Quotation not found. Tried: ${endpoint} and ${altEndpoint}`);
            }

            const jsonData = await altResponse.json();
            setData(jsonData);
          } else {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
        } else {
          const jsonData = await response.json();
          setData(jsonData);
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchQuotation();
  }, [id]);

  // Test API endpoints directly
  const TestEndpoints = () => {
    const handleTestClick = async (endpoint) => {
      const token = getToken();
      try {
        console.log(`Testing endpoint: ${endpoint}`);
        const response = await fetch(endpoint, {
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        const contentType = response.headers.get("content-type");
        let resultText;

        if (contentType && contentType.includes("application/json")) {
          const json = await response.json();
          resultText = JSON.stringify(json, null, 2);
        } else {
          resultText = await response.text();
        }

        console.log(`Response from ${endpoint}:`, {
          status: response.status,
          statusText: response.statusText,
          contentType: contentType,
          body: resultText.substring(0, 500) + (resultText.length > 500 ? "..." : "")
        });

        alert(`Test result for ${endpoint}:\nStatus: ${response.status}\nContent-Type: ${contentType}\n\nFirst 500 chars:\n${resultText.substring(0, 500)}`);
      } catch (err) {
        console.error(`Test failed for ${endpoint}:`, err);
        alert(`Test failed for ${endpoint}:\n${err.message}`);
      }
    };

    return (
      <div style={{
        backgroundColor: "#f0f8ff",
        border: "1px solid #87ceeb",
        borderRadius: "4px",
        padding: "16px",
        margin: "16px 0",
        fontSize: "14px",
      }}>
        <h4 style={{ marginTop: 0, color: "#1e90ff" }}>Test API Endpoints:</h4>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            onClick={() => handleTestClick(`http://localhost:4000/api/quotations/${id}`)}
            style={{
              padding: "8px 16px",
              backgroundColor: "#1e90ff",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            Test: /api/quotations/{id}
          </button>
          <button
            onClick={() => handleTestClick(`http://localhost:4000/api/sea-export-quotations/${id}`)}
            style={{
              padding: "8px 16px",
              backgroundColor: "#32cd32",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            Test: /api/sea-export-quotations/{id}
          </button>
          <button
            onClick={() => handleTestClick(`http://localhost:4000/api/quotations?type=EXPORT`)}
            style={{
              padding: "8px 16px",
              backgroundColor: "#ff8c00",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            Test List: /api/quotations?type=EXPORT
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="sea-export-preview">
        <div style={{ textAlign: "center", padding: "50px" }}>
          <h3>Loading quotation...</h3>
          <p>Trying endpoint: {apiEndpoint}</p>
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

  if (error) {
    return (
      <div className="sea-export-preview">
        <div style={{ textAlign: "center", padding: "50px", color: "#d32f2f" }}>
          <h3>Error loading quotation</h3>
          <p><strong>Error:</strong> {error}</p>

          <TestEndpoints />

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

          <div style={{ marginTop: "30px", textAlign: "left", maxWidth: "800px", margin: "30px auto", padding: "20px", backgroundColor: "#f5f5f5", borderRadius: "4px" }}>
            <h4>Troubleshooting:</h4>
            <p><strong>Possible issues:</strong></p>
            <ol>
              <li>The quotation ID <code>{id}</code> doesn't exist in the database</li>
              <li>Your backend doesn't have the endpoint <code>{apiEndpoint}</code></li>
              <li>The quotation exists but you don't have permission to view it</li>
              <li>There's a mismatch between frontend and backend routing</li>
            </ol>

            <p><strong>What to check:</strong></p>
            <ul>
              <li>Click the "Test API Endpoints" buttons above to see what the server returns</li>
              <li>Check your backend routes in the server code</li>
              <li>Verify the quotation exists in your database</li>
              <li>Check browser Console (F12) for more detailed error messages</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Render the quotation data
  const h = data.header || {};
  const footer = data.footer || {};

  return (
    <div className="sea-export-preview">
      <div className="title-bar">Export Sea Freight's Quotation</div>

      {/* Header block */}
      <div className="header-grid">
        <div className="header-label">Quotation No.</div>
        <div className="header-value">{val(h.quotationNo)}</div>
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

      {/* Keep all your table sections exactly as they were */}
      {/* Ocean Freight Charge Table */}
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
            {(data.oceanFreightRows || []).map((r, i) => (
              <tr key={i}>
                <td>{val(r.originPortCode)}</td>
                <td>{val(r.originPortName)}</td>
                <td>{val(r.destinationPortCode)}</td>
                <td>{val(r.destinationPortName)}</td>
                <td>{val(r.via)}</td>
                <td>{val(r.finalDestination)}</td>
                <td>{val(r.currency)}</td>
                <td className="numeric">{val(r.rates?.["20"])} </td>
                <td className="numeric">{val(r.rates?.["40"])} </td>
                <td className="numeric">{val(r.rates?.["45"])} </td>
                <td className="numeric">{val(r.rates?.LCL)} </td>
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
      <div className="remarks">{val(data.oceanFreightRemarks)}</div>

      {/* ... Include all your other tables (Local Charge, Customs Clearance, Transport Charge, Others Charge) exactly as they were ... */}

      {/* Footer */}
      <div className="footer-block">
        <div className="footer-row">
          <div>Credit Term: {val(footer.creditTermDays)} days</div>
        </div>
        <div>This quotation is subject to our standard terms and conditions.</div>
        <div className="signature-blocks">
          <div className="signature">Proposed By: {val(footer.proposedBy?.name)}</div>
          <div className="signature">Approved By: {val(footer.approvedBy?.name)}</div>
        </div>
      </div>

      <div style={{ marginTop: "24px", textAlign: "center" }}>
        <button
          onClick={() => window.open(`http://localhost:4000/api/sea-export-quotations/${id}/download`, "_blank")}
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