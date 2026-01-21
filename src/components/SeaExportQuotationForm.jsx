import React, { useState } from "react";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const initialCharge = {
  name: "",
  amount: "",
  currency: "",
  basis: "PER_CONTAINER",
  visibleToCustomer: false,
  isInternal: false,
};
const initialNote = { text: "", visibleToCustomer: false };

export default function SeaExportQuotationForm() {
  const [form, setForm] = useState({
    customerName: "",
    contactEmail: "",
    contactPhone: "",
    pol: "",
    pod: "",
    serviceType: "FCL",
    incoterms: "",
    containerTypes: [""],
    cbm: "",
    weightKg: "",
    validFrom: "",
    validTo: "",
    charges: [{ ...initialCharge }],
    notes: [],
    internalRemarks: "",
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [fail, setFail] = useState("");

  // Validation
  function validate(f) {
    const e = {};
    if (!f.customerName) e.customerName = "Required";
    if (!f.contactEmail && !f.contactPhone)
      e.contactContact = "Email or Phone required";
    if (!f.pol) e.pol = "Required";
    if (!f.pod) e.pod = "Required";
    if (!f.serviceType) e.serviceType = "Required";
    if (!f.validFrom) e.validFrom = "Required";
    if (!f.validTo) e.validTo = "Required";
    if (!Array.isArray(f.charges) || f.charges.length < 1)
      e.charges = "At least one charge required";
    f.charges.forEach((c, i) => {
      if (!c.name) e[`charge_name_${i}`] = "Required";
      if (!c.amount || isNaN(c.amount) || Number(c.amount) <= 0)
        e[`charge_amount_${i}`] = "Amount > 0";
      if (!c.currency) e[`charge_currency_${i}`] = "Required";
      if (!c.basis) e[`charge_basis_${i}`] = "Required";
    });
    if (f.serviceType === "FCL") {
      if (
        !Array.isArray(f.containerTypes) ||
        f.containerTypes.filter(Boolean).length < 1
      )
        e.containerTypes = "At least one container type required";
    }
    if (f.serviceType === "LCL") {
      if (
        (!f.cbm || Number(f.cbm) <= 0) &&
        (!f.weightKg || Number(f.weightKg) <= 0)
      )
        e.lcl = "cbm or weightKg > 0 required";
    }
    return e;
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleChargeChange(i, field, value) {
    setForm((prev) => {
      const charges = prev.charges.map((c, idx) =>
        idx === i
          ? {
              ...c,
              [field]:
                field === "amount" ? value.replace(/[^\d.]/g, "") : value,
            }
          : c,
      );
      return { ...prev, charges };
    });
  }

  function handleContainerTypeChange(i, value) {
    setForm((prev) => {
      const containerTypes = prev.containerTypes.map((c, idx) =>
        idx === i ? value : c,
      );
      return { ...prev, containerTypes };
    });
  }

  function handleNoteChange(i, field, value) {
    setForm((prev) => {
      const notes = prev.notes.map((n, idx) =>
        idx === i ? { ...n, [field]: value } : n,
      );
      return { ...prev, notes };
    });
  }

  function addCharge() {
    setForm((prev) => ({
      ...prev,
      charges: [...prev.charges, { ...initialCharge }],
    }));
  }
  function removeCharge(i) {
    setForm((prev) => ({
      ...prev,
      charges: prev.charges.filter((_, idx) => idx !== i),
    }));
  }
  function addContainerType() {
    setForm((prev) => ({
      ...prev,
      containerTypes: [...prev.containerTypes, ""],
    }));
  }
  function removeContainerType(i) {
    setForm((prev) => ({
      ...prev,
      containerTypes: prev.containerTypes.filter((_, idx) => idx !== i),
    }));
  }
  function addNote() {
    setForm((prev) => ({
      ...prev,
      notes: [...prev.notes, { ...initialNote }],
    }));
  }
  function removeNote(i) {
    setForm((prev) => ({
      ...prev,
      notes: prev.notes.filter((_, idx) => idx !== i),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccess("");
    setFail("");
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    // Prepare payload
    const payload = {
      ...form,
      charges: form.charges.map((c) => ({ ...c, amount: Number(c.amount) })),
      cbm: form.cbm ? Number(form.cbm) : undefined,
      weightKg: form.weightKg ? Number(form.weightKg) : undefined,
      containerTypes:
        form.serviceType === "FCL" ? form.containerTypes.filter(Boolean) : [],
      notes: form.notes,
    };
    try {
      const res = await fetch(`${BASE_URL}/api/quotations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setSuccess("Quotation saved!");
        setForm({
          customerName: "",
          contactEmail: "",
          contactPhone: "",
          pol: "",
          pod: "",
          serviceType: "FCL",
          incoterms: "",
          containerTypes: [""],
          cbm: "",
          weightKg: "",
          validFrom: "",
          validTo: "",
          charges: [{ ...initialCharge }],
          notes: [],
          internalRemarks: "",
        });
        setErrors({});
      } else {
        const data = await res.json();
        setFail(data.errors ? data.errors.join(", ") : "Failed to save");
      }
    } catch (err) {
      setFail("Network error");
    }
  }

  return (
    <>
      {/* No custom <style> needed, use Tailwind classes directly */}
      <form
        onSubmit={handleSubmit}
        className="max-w-2xl mx-auto my-8 bg-white p-8 rounded-2xl shadow-xl border border-blue-200 font-sans"
      >
        {/* Breadcrumb */}
        {/* <nav className="mb-6 flex items-center text-base font-semibold text-wice-primary bg-gradient-to-r from-blue-400 to-blue-700 px-4 py-2 rounded-lg shadow border border-blue-300">
        <span className="text-white">Home</span>
        <span className="mx-2 text-white">{">"}</span>
        <span className="text-white">Sea Export</span>
        <span className="mx-2 text-white">{">"}</span>
        <span className="text-white">Quotation Form</span>
      </nav> */}
        <h2 className="text-3xl font-bold text-wice-primary mb-6 tracking-wide text-center">
          Sea Export Quotation
        </h2>
        {success && (
          <div className="mb-4 text-green-600 font-semibold text-center">
            {success}
          </div>
        )}
        {fail && (
          <div className="mb-4 text-red-600 font-semibold text-center">
            {fail}
          </div>
        )}

        {/* Customer Section */}
        <div className="mb-4">
          <label className="block font-semibold text-wice-primary mb-1">
            Customer Name *
          </label>
          <input
            name="customerName"
            value={form.customerName}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
          />
          {errors.customerName && (
            <span className="text-red-500 text-sm">{errors.customerName}</span>
          )}
        </div>
        <div className="mb-4">
          <label className="block font-semibold text-wice-primary mb-1">
            Contact Email
          </label>
          <input
            name="contactEmail"
            value={form.contactEmail}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
          />
        </div>
        <div className="mb-4">
          <label className="block font-semibold text-wice-primary mb-1">
            Contact Phone
          </label>
          <input
            name="contactPhone"
            value={form.contactPhone}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
          />
          {errors.contactContact && (
            <span className="text-red-500 text-sm">
              {errors.contactContact}
            </span>
          )}
        </div>

        {/* Shipment Section */}
        <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-wice-primary mb-1">
              POL *
            </label>
            <input
              name="pol"
              value={form.pol}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
            />
            {errors.pol && (
              <span className="text-red-500 text-sm">{errors.pol}</span>
            )}
          </div>
          <div>
            <label className="block font-semibold text-wice-primary mb-1">
              POD *
            </label>
            <input
              name="pod"
              value={form.pod}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
            />
            {errors.pod && (
              <span className="text-red-500 text-sm">{errors.pod}</span>
            )}
          </div>
        </div>
        <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-wice-primary mb-1">
              Service Type *
            </label>
            <select
              name="serviceType"
              value={form.serviceType}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
            >
              <option value="FCL">FCL</option>
              <option value="LCL">LCL</option>
            </select>
            {errors.serviceType && (
              <span className="text-red-500 text-sm">{errors.serviceType}</span>
            )}
          </div>
          <div>
            <label className="block font-semibold text-wice-primary mb-1">
              Incoterms
            </label>
            <input
              name="incoterms"
              value={form.incoterms}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
            />
          </div>
        </div>

        {/* FCL/LCL Conditional Section */}
        {form.serviceType === "FCL" && (
          <div className="mb-4">
            <label className="block font-semibold text-wice-primary mb-1">
              Container Types *
            </label>
            {form.containerTypes.map((ct, i) => (
              <div key={i} className="flex gap-2 items-center mb-2">
                <input
                  value={ct}
                  onChange={(e) => handleContainerTypeChange(i, e.target.value)}
                  className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
                />
                <button
                  type="button"
                  onClick={() => removeContainerType(i)}
                  disabled={form.containerTypes.length === 1}
                  className="px-4 py-2 rounded-lg font-semibold bg-red-100 text-red-600 hover:bg-red-200 transition disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addContainerType}
              className="px-4 py-2 rounded-lg font-semibold bg-gradient-to-r from-[#0d1566] to-[#1a237e] text-white hover:from-[#1a237e] hover:to-[#0d1566] transition mt-2"
            >
              Add Container Type
            </button>
            {errors.containerTypes && (
              <span className="text-red-500 text-sm">
                {errors.containerTypes}
              </span>
            )}
          </div>
        )}
        {form.serviceType === "LCL" && (
          <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-wice-primary mb-1">
                CBM
              </label>
              <input
                name="cbm"
                value={form.cbm}
                onChange={handleChange}
                type="number"
                min="0"
                step="0.01"
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
              />
            </div>
            <div>
              <label className="block font-semibold text-wice-primary mb-1">
                Weight (Kg)
              </label>
              <input
                name="weightKg"
                value={form.weightKg}
                onChange={handleChange}
                type="number"
                min="0"
                step="0.01"
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
              />
            </div>
            {errors.lcl && (
              <span className="text-red-500 text-sm col-span-2">
                {errors.lcl}
              </span>
            )}
          </div>
        )}

        {/* Validity Section */}
        <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-wice-primary mb-1">
              Valid From *
            </label>
            <input
              name="validFrom"
              value={form.validFrom}
              onChange={handleChange}
              type="date"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
            />
            {errors.validFrom && (
              <span className="text-red-500 text-sm">{errors.validFrom}</span>
            )}
          </div>
          <div>
            <label className="block font-semibold text-wice-primary mb-1">
              Valid To *
            </label>
            <input
              name="validTo"
              value={form.validTo}
              onChange={handleChange}
              type="date"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
            />
            {errors.validTo && (
              <span className="text-red-500 text-sm">{errors.validTo}</span>
            )}
          </div>
        </div>

        {/* Charges Section */}
        <div className="mb-6">
          <label className="block font-semibold text-wice-primary mb-1">
            Charges *
          </label>
          {form.charges.map((c, i) => (
            <div
              key={i}
              className="border border-wice-accent bg-blue-50 p-4 mb-3 rounded-xl shadow-sm"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
                <div>
                  <input
                    placeholder="Name"
                    value={c.name}
                    onChange={(e) =>
                      handleChargeChange(i, "name", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
                  />
                  {errors[`charge_name_${i}`] && (
                    <span className="text-red-500 text-sm">
                      {errors[`charge_name_${i}`]}
                    </span>
                  )}
                </div>
                <div>
                  <input
                    placeholder="Amount"
                    value={c.amount}
                    onChange={(e) =>
                      handleChargeChange(i, "amount", e.target.value)
                    }
                    type="number"
                    min="0.01"
                    step="0.01"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
                  />
                  {errors[`charge_amount_${i}`] && (
                    <span className="text-red-500 text-sm">
                      {errors[`charge_amount_${i}`]}
                    </span>
                  )}
                </div>
                <div>
                  <input
                    placeholder="Currency"
                    value={c.currency}
                    onChange={(e) =>
                      handleChargeChange(i, "currency", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
                  />
                  {errors[`charge_currency_${i}`] && (
                    <span className="text-red-500 text-sm">
                      {errors[`charge_currency_${i}`]}
                    </span>
                  )}
                </div>
                <div>
                  <select
                    value={c.basis}
                    onChange={(e) =>
                      handleChargeChange(i, "basis", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
                  >
                    <option value="PER_CONTAINER">PER_CONTAINER</option>
                    <option value="PER_SHIPMENT">PER_SHIPMENT</option>
                    <option value="PER_CBM">PER_CBM</option>
                  </select>
                  {errors[`charge_basis_${i}`] && (
                    <span className="text-red-500 text-sm">
                      {errors[`charge_basis_${i}`]}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-6 items-center mb-2">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={c.visibleToCustomer}
                    onChange={(e) =>
                      handleChargeChange(
                        i,
                        "visibleToCustomer",
                        e.target.checked,
                      )
                    }
                    className="accent-wice-accent"
                  />{" "}
                  Visible to Customer
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={c.isInternal}
                    onChange={(e) =>
                      handleChargeChange(i, "isInternal", e.target.checked)
                    }
                    className="accent-wice-accent"
                  />{" "}
                  Internal
                </label>
                <button
                  type="button"
                  onClick={() => removeCharge(i)}
                  disabled={form.charges.length === 1}
                  className="px-4 py-2 rounded-lg font-semibold bg-red-100 text-red-600 hover:bg-red-200 transition disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={addCharge}
            className="px-4 py-2 rounded-lg font-semibold bg-gradient-to-r from-[#0d1566] to-[#1a237e] text-white hover:from-[#1a237e] hover:to-[#0d1566] transition"
          >
            Add Charge
          </button>
          {errors.charges && (
            <span className="text-red-500 text-sm">{errors.charges}</span>
          )}
        </div>

        {/* Notes Section */}
        <div className="mb-6">
          <label className="block font-semibold text-wice-primary mb-1">
            Notes
          </label>
          {form.notes.map((n, i) => (
            <div key={i} className="flex gap-2 items-center mb-2">
              <input
                placeholder="Note text"
                value={n.text}
                onChange={(e) => handleNoteChange(i, "text", e.target.value)}
                className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent"
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={n.visibleToCustomer}
                  onChange={(e) =>
                    handleNoteChange(i, "visibleToCustomer", e.target.checked)
                  }
                  className="accent-wice-accent"
                />{" "}
                Visible to Customer
              </label>
              <button
                type="button"
                onClick={() => removeNote(i)}
                className="px-4 py-2 rounded-lg font-semibold bg-red-100 text-red-600 hover:bg-red-200 transition"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addNote}
            className="px-4 py-2 rounded-lg font-semibold bg-gradient-to-r from-[#0d1566] to-[#1a237e] text-white hover:from-[#1a237e] hover:to-[#0d1566] transition"
          >
            Add Note
          </button>
        </div>

        {/* Internal Remarks Section */}
        <div className="mb-6">
          <label className="block font-semibold text-wice-primary mb-1">
            Internal Remarks
          </label>
          <textarea
            name="internalRemarks"
            value={form.internalRemarks}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-wice-accent min-h-[60px]"
          />
        </div>
        <button
          type="submit"
          className="w-full py-3 rounded-xl font-bold tracking-wide text-white bg-gradient-to-r from-[#0d1566] to-[#1a237e] shadow-lg shadow-[#0d1566]/30 transition-all duration-300 ease-out hover:from-[#1a237e] hover:to-[#0d1566] hover:shadow-xl hover:shadow-[#1a237e]/40 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md focus:outline-none focus:ring-4 focus:ring-[#4f5bd5]/40 disabled:opacity-60 disabled:cursor-not-allowed text-lg"
        >
          Submit
        </button>
      </form>
    </>
  );
}
