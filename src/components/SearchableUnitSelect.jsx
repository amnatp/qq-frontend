import React, { useId } from "react";
import { UNIT_OPTIONS } from "../constants/unitOptions";

export default function SearchableUnitSelect({
  FieldControl = null,
  value,
  onChange,
  options = UNIT_OPTIONS,
  compact = true,
  placeholder = "Search unit",
  ...props
}) {
  const generatedId = useId().replace(/:/g, "");
  const listId = `unit-options-${generatedId}`;
  const Control = FieldControl || "input";
  const controlProps = FieldControl ? { as: "input", compact } : {};
  const handleChange = (event) => {
    event.target.value = event.target.value.toUpperCase();
    onChange?.(event);
  };

  return (
    <>
      <Control
        {...controlProps}
        list={listId}
        value={value ?? ""}
        onChange={handleChange}
        placeholder={placeholder}
        autoComplete="off"
        {...props}
      />
      <datalist id={listId}>
        {options.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
    </>
  );
}
