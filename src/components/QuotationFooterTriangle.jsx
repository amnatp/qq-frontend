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
          <input name="proposedBy.name" placeholder="Name" value={footer.proposedBy?.name || ""} onChange={e => setFooter({ ...footer, proposedBy: { ...footer.proposedBy, name: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="proposedBy.company" placeholder="Company" value={footer.proposedBy?.company || ""} onChange={e => setFooter({ ...footer, proposedBy: { ...footer.proposedBy, company: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="proposedBy.phone" placeholder="Phone No." value={footer.proposedBy?.phone || ""} onChange={e => setFooter({ ...footer, proposedBy: { ...footer.proposedBy, phone: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="proposedBy.officeNo" placeholder="Office No." value={footer.proposedBy?.officeNo || ""} onChange={e => setFooter({ ...footer, proposedBy: { ...footer.proposedBy, officeNo: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="proposedBy.ext" placeholder="Ext." value={footer.proposedBy?.ext || ""} onChange={e => setFooter({ ...footer, proposedBy: { ...footer.proposedBy, ext: e.target.value } })} className="w-full px-2 py-1 border border-blue-300 rounded" />
        </div>
        <div>
          <h4 className="font-semibold mb-2">Approved by</h4>
          <input name="approvedBy.name" placeholder="Name" value={footer.approvedBy?.name || ""} onChange={e => setFooter({ ...footer, approvedBy: { ...footer.approvedBy, name: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="approvedBy.company" placeholder="Company" value={footer.approvedBy?.company || ""} onChange={e => setFooter({ ...footer, approvedBy: { ...footer.approvedBy, company: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="approvedBy.phone" placeholder="Phone No." value={footer.approvedBy?.phone || ""} onChange={e => setFooter({ ...footer, approvedBy: { ...footer.approvedBy, phone: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="approvedBy.officeNo" placeholder="Office No." value={footer.approvedBy?.officeNo || ""} onChange={e => setFooter({ ...footer, approvedBy: { ...footer.approvedBy, officeNo: e.target.value } })} className="w-full mb-1 px-2 py-1 border border-blue-300 rounded" />
          <input name="approvedBy.ext" placeholder="Ext." value={footer.approvedBy?.ext || ""} onChange={e => setFooter({ ...footer, approvedBy: { ...footer.approvedBy, ext: e.target.value } })} className="w-full px-2 py-1 border border-blue-300 rounded" />
        </div>
      </div>
    </section>
  );
}
