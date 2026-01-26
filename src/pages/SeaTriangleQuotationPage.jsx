import React from "react";
import QuotationHeaderTriangle from "../components/QuotationHeaderTriangle.jsx";
import OceanFreightTriangleTable from "../components/OceanFreightTriangleTable.jsx";
import ChargeTableTriangle from "../components/ChargeTableTriangle.jsx";
import QuotationFooterTriangle from "../components/QuotationFooterTriangle.jsx";

export default function SeaTriangleQuotationPage() {
  const [header, setHeader] = React.useState({});
  const [oceanRows, setOceanRows] = React.useState([{
    originPortCode: "",
    originPortName: "",
    viaPortCode: "",
    viaPortName: "",
    finalPortCode: "",
    finalPortName: "",
    currency: "USD",
    rates: { "20": "", "40": "", "45": "", "LCL": "" },
    remarks: ""
  }]);
  const [localRows, setLocalRows] = React.useState([{ code: "", name: "", currency: "THB", rates: { "20": "", "40": "", "45": "", "LCL": "" }, unit: "", remarks: "" }]);
  const [customsRows, setCustomsRows] = React.useState([{ code: "", name: "", currency: "THB", rates: { "20": "", "40": "", "45": "", "LCL": "" }, unit: "", remarks: "" }]);
  const [otherRows, setOtherRows] = React.useState([{ code: "", name: "", currency: "THB", rates: { "20": "", "40": "", "45": "", "LCL": "" }, unit: "", remarks: "" }]);
  const [footer, setFooter] = React.useState({ creditTermDays: 30, proposedBy: {}, approvedBy: {} });
  const [success, setSuccess] = React.useState("");
  const [fail, setFail] = React.useState("");


  async function handleSubmit(e) {
    e.preventDefault();
    setSuccess("");
    setFail("");
    // Compose payload for backend
    const payload = {
      triangleHeader: header,
      oceanTriangleRows: oceanRows,
      localChargeRows: localRows,
      customsTransportRows: customsRows,
      otherChargeRows: otherRows,
      footer
    };
    try {
      const { getToken } = await import("../auth");
      const token = getToken();
      const res = await fetch("http://localhost:4000/api/sea-triangle-quotations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create SEA triangle quotation");
      }
      setSuccess("SEA triangle quotation created successfully!");
    } catch (err) {
      setFail(err.message);
    }
  }

  return (
    <form className="max-w-full p-4" onSubmit={handleSubmit}>
      <QuotationHeaderTriangle header={header} setHeader={setHeader} />
      <OceanFreightTriangleTable rows={oceanRows} setRows={setOceanRows} />
      <ChargeTableTriangle title="Local Charge" rows={localRows} setRows={setLocalRows} />
      <ChargeTableTriangle title="Customs Broker & Transport Charge" rows={customsRows} setRows={setCustomsRows} />
      <ChargeTableTriangle title="Others Charge" rows={otherRows} setRows={setOtherRows} />
      <QuotationFooterTriangle footer={footer} setFooter={setFooter} />
      {success && <div className="mt-4 text-green-600 font-semibold text-center">{success}</div>}
      {fail && <div className="mt-4 text-red-600 font-semibold text-center">{fail}</div>}
      <button type="submit" className="w-full py-3 mt-6 rounded-xl font-bold tracking-wide text-white bg-gradient-to-r from-[#0d1566] to-[#1a237e] shadow-lg hover:from-[#1a237e] hover:to-[#0d1566] transition-all text-lg">Create Quotation</button>
    </form>
  );
}
