"use strict";
// Educational sample only. No network calls, credentials or competition data.
const slider = document.querySelector("#request");
const money = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0
});
function updateSplit() {
  const requested = slider.valueAsNumber;
  const total = 1000;
  const cap = 600;
  const a = Math.min(requested, cap);
  const b = total - a;
  slider.setAttribute("aria-valuetext", money.format(requested));
  document.querySelector("#amount").value = money.format(requested);
  document.querySelector("#first").value = money.format(a);
  document.querySelector("#second").value = money.format(b);
  document.querySelector(".split span").style.width = (100 * a / total) + "%";
  document.querySelector("#verdict").textContent = requested > cap
    ? "A hits its cap. The remaining " + money.format(requested - a) + " of the request goes to B."
    : "The request fits. A gets " + money.format(a) + " and B gets the other " + money.format(b) + ".";
}
slider.addEventListener("input", updateSplit);
updateSplit();

