import {
  computeAll,
  formatMoney,
  formatPercent,
  formatDurationMinutes,
  toNumber,
  round2
} from "./calculator.js";

const $ = (id) => document.getElementById(id);

const els = {
  deposit: $("deposit"),
  currency: $("currency"),
  bonusTypePercent: $("bonusTypePercent"),
  bonusTypeAmount: $("bonusTypeAmount"),
  bonusPercentRow: $("bonusPercentRow"),
  bonusAmountRow: $("bonusAmountRow"),
  bonusPercent: $("bonusPercent"),
  bonusAmount: $("bonusAmount"),
  wagerMultiplier: $("wagerMultiplier"),
  wagerBase: $("wagerBase"),
  rtp: $("rtp"),
  avgBet: $("avgBet"),
  betsPerMinute: $("betsPerMinute"),
  resetBtn: $("resetBtn"),
  shareBtn: $("shareBtn"),
  bonusAmountCurrency: $("bonusAmountCurrency"),
  avgBetCurrency: $("avgBetCurrency"),
  // outputs
  kpiBonusAmount: $("kpiBonusAmount"),
  kpiWageringRequired: $("kpiWageringRequired"),
  kpiExpectedLoss: $("kpiExpectedLoss"),
  kpiTime: $("kpiTime"),
  ddBaseAmount: $("ddBaseAmount"),
  ddHouseEdge: $("ddHouseEdge"),
  ddBetsNeeded: $("ddBetsNeeded"),
  ddNetAfter: $("ddNetAfter"),
};

const state = {
  bonusType: "percent" // "percent" | "amount"
};

function setBonusType(type) {
  state.bonusType = type;
  const isPercent = type === "percent";
  els.bonusTypePercent.classList.toggle("active", isPercent);
  els.bonusTypeAmount.classList.toggle("active", !isPercent);
  els.bonusTypePercent.setAttribute("aria-selected", String(isPercent));
  els.bonusTypeAmount.setAttribute("aria-selected", String(!isPercent));
  els.bonusPercentRow.classList.toggle("hidden", !isPercent);
  els.bonusAmountRow.classList.toggle("hidden", isPercent);
  recalc();
}

function getInputs() {
  const currencySymbol = els.currency.value;
  return {
    deposit: toNumber(els.deposit.value, 0),
    currencySymbol,
    bonusType: state.bonusType,
    bonusPercent: toNumber(els.bonusPercent.value, 0),
    bonusAmountFixed: toNumber(els.bonusAmount.value, 0),
    wagerMultiplier: toNumber(els.wagerMultiplier.value, 0),
    wagerBase: els.wagerBase.value,
    rtp: toNumber(els.rtp.value, 0),
    avgBet: toNumber(els.avgBet.value, 0),
    betsPerMinute: toNumber(els.betsPerMinute.value, 0),
  };
}

function recalc() {
  const inputs = getInputs();
  // Keep symbol labels in sync
  els.bonusAmountCurrency.textContent = inputs.currencySymbol;
  els.avgBetCurrency.textContent = inputs.currencySymbol;

  const out = computeAll(inputs);

  // KPIs
  els.kpiBonusAmount.textContent = formatMoney(round2(out.bonusAmount), inputs.currencySymbol);
  els.kpiWageringRequired.textContent = formatMoney(round2(out.wageringRequired), inputs.currencySymbol);
  els.kpiExpectedLoss.textContent = formatMoney(round2(out.expectedLoss), inputs.currencySymbol);
  els.kpiTime.textContent = formatDurationMinutes(out.minutes);

  // Breakdown
  els.ddBaseAmount.textContent = formatMoney(round2(out.baseAmount), inputs.currencySymbol);
  els.ddHouseEdge.textContent = formatPercent(round2(out.houseEdge * 100));
  els.ddBetsNeeded.textContent = out.betsNeeded.toLocaleString();
  els.ddNetAfter.textContent = formatMoney(round2(out.netAfter), inputs.currencySymbol);

  // Update URL params (without reloading) for shareable state
  const url = new URL(window.location.href);
  url.searchParams.set("d", String(inputs.deposit));
  url.searchParams.set("c", inputs.currencySymbol);
  url.searchParams.set("bt", inputs.bonusType);
  url.searchParams.set("bp", String(inputs.bonusPercent));
  url.searchParams.set("ba", String(inputs.bonusAmountFixed));
  url.searchParams.set("wm", String(inputs.wagerMultiplier));
  url.searchParams.set("wb", inputs.wagerBase);
  url.searchParams.set("rtp", String(inputs.rtp));
  url.searchParams.set("ab", String(inputs.avgBet));
  url.searchParams.set("bpm", String(inputs.betsPerMinute));
  history.replaceState(null, "", url);
}

function resetDefaults() {
  els.deposit.value = "100";
  els.currency.value = "$";
  els.bonusPercent.value = "100";
  els.bonusAmount.value = "100";
  els.wagerMultiplier.value = "35";
  els.wagerBase.value = "bonus";
  els.rtp.value = "96";
  els.avgBet.value = "1";
  els.betsPerMinute.value = "12";
  setBonusType("percent");
  recalc();
}

function loadFromQuery() {
  const url = new URL(window.location.href);
  const sp = url.searchParams;

  function setIf(name, setter) {
    if (sp.has(name)) setter(sp.get(name));
  }

  setIf("d", (v) => els.deposit.value = v);
  setIf("c", (v) => els.currency.value = v);
  setIf("bt", (v) => setBonusType(v === "amount" ? "amount" : "percent"));
  setIf("bp", (v) => els.bonusPercent.value = v);
  setIf("ba", (v) => els.bonusAmount.value = v);
  setIf("wm", (v) => els.wagerMultiplier.value = v);
  setIf("wb", (v) => els.wagerBase.value = v);
  setIf("rtp", (v) => els.rtp.value = v);
  setIf("ab", (v) => els.avgBet.value = v);
  setIf("bpm", (v) => els.betsPerMinute.value = v);

  // If no params exist, keep defaults; otherwise recalc.
  if ([...sp.keys()].length) recalc();
}

async function copyShareLink() {
  try {
    await navigator.clipboard.writeText(window.location.href);
    els.shareBtn.textContent = "Copied!";
    setTimeout(() => els.shareBtn.textContent = "Copy share link", 900);
  } catch {
    // Fallback
    prompt("Copy this link:", window.location.href);
  }
}

// listeners
els.bonusTypePercent.addEventListener("click", () => setBonusType("percent"));
els.bonusTypeAmount.addEventListener("click", () => setBonusType("amount"));

[
  els.deposit, els.currency,
  els.bonusPercent, els.bonusAmount,
  els.wagerMultiplier, els.wagerBase,
  els.rtp, els.avgBet, els.betsPerMinute
].forEach((el) => el.addEventListener("input", recalc));

els.resetBtn.addEventListener("click", resetDefaults);
els.shareBtn.addEventListener("click", copyShareLink);

// init
loadFromQuery();
recalc();
