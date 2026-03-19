export function preventSubmitOnEnter(event) {
  if (event.key !== "Enter" || event.defaultPrevented) return;

  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  if (target.isContentEditable) return;
  if (target.tagName !== "INPUT") return;

  const inputType = String(target.getAttribute("type") || "text").toLowerCase();
  if (
    inputType === "submit" ||
    inputType === "button" ||
    inputType === "reset" ||
    inputType === "checkbox" ||
    inputType === "radio" ||
    inputType === "file"
  ) {
    return;
  }

  event.preventDefault();
}
