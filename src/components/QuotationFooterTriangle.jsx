import React from "react";

export default function QuotationFooterTriangle({ footer = {}, setFooter }) {
  return (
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
          <input name="signatureProposed.name" placeholder="Name" value={footer.signatureProposed?.name || ""} onChange={e => setFooter({ ...footer, signatureProposed: { ...footer.signatureProposed, name: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="signatureProposed.company" placeholder="Company" value={footer.signatureProposed?.company || ""} onChange={e => setFooter({ ...footer, signatureProposed: { ...footer.signatureProposed, company: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="signatureProposed.phoneNo" placeholder="Phone No." value={footer.signatureProposed?.phoneNo || ""} onChange={e => setFooter({ ...footer, signatureProposed: { ...footer.signatureProposed, phoneNo: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="signatureProposed.officeNo" placeholder="Office No." value={footer.signatureProposed?.officeNo || ""} onChange={e => setFooter({ ...footer, signatureProposed: { ...footer.signatureProposed, officeNo: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="signatureProposed.ext" placeholder="Ext." value={footer.signatureProposed?.ext || ""} onChange={e => setFooter({ ...footer, signatureProposed: { ...footer.signatureProposed, ext: e.target.value } })} className="w-full px-2 py-1 border border-blue-300 rounded" />
        </div>
        <div>
          <h4 className="font-semibold mb-2">Approved by</h4>
          <input name="signatureApproved.name" placeholder="Name" value={footer.signatureApproved?.name || ""} onChange={e => setFooter({ ...footer, signatureApproved: { ...footer.signatureApproved, name: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="signatureApproved.company" placeholder="Company" value={footer.signatureApproved?.company || ""} onChange={e => setFooter({ ...footer, signatureApproved: { ...footer.signatureApproved, company: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="signatureApproved.phoneNo" placeholder="Phone No." value={footer.signatureApproved?.phoneNo || ""} onChange={e => setFooter({ ...footer, signatureApproved: { ...footer.signatureApproved, phoneNo: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="signatureApproved.officeNo" placeholder="Office No." value={footer.signatureApproved?.officeNo || ""} onChange={e => setFooter({ ...footer, signatureApproved: { ...footer.signatureApproved, officeNo: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="signatureApproved.ext" placeholder="Ext." value={footer.signatureApproved?.ext || ""} onChange={e => setFooter({ ...footer, signatureApproved: { ...footer.signatureApproved, ext: e.target.value } })} className="w-full px-2 py-1 border border-blue-300 rounded" />
        </div>
      </div>
    </section>
  );
}
