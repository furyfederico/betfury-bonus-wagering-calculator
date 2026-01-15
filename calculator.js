// Core calculation logic (pure functions). Designed for unit testing.
export function clampNumber(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

export function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatMoney(amount, currencySymbol) {
  const n = toNumber(amount, 0);
  // Use Intl when possible, but keep symbol control simple.
  // If the symbol is not a real currency code, format manually.
  const abs = Math.abs(n);
  const str = abs.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (n < 0 ? "-" : "") + currencySymbol + str;
}

export function formatPercent(p) {
  const n = toNumber(p, 0);
  return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "%";
}

export function computeBonusAmount({ deposit, bonusType, bonusPercent, bonusAmountFixed }) {
  const d = Math.max(0, toNumber(deposit, 0));
  if (bonusType === "amount") return Math.max(0, toNumber(bonusAmountFixed, 0));
  const bp = Math.max(0, toNumber(bonusPercent, 0));
  return d * (bp / 100);
}

export function computeWageringBase({ deposit, bonusAmount, wagerBase }) {
  const d = Math.max(0, toNumber(deposit, 0));
  const b = Math.max(0, toNumber(bonusAmount, 0));
  return wagerBase === "deposit_plus_bonus" ? (d + b) : b;
}

export function computeWageringRequired({ baseAmount, multiplier }) {
  const base = Math.max(0, toNumber(baseAmount, 0));
  const m = Math.max(0, toNumber(multiplier, 0));
  return base * m;
}

export function computeHouseEdge({ rtpPercent }) {
  const rtp = clampNumber(toNumber(rtpPercent, 0), 0, 100);
  return 1 - (rtp / 100);
}

export function computeExpectedLoss({ wageringRequired, houseEdge }) {
  const w = Math.max(0, toNumber(wageringRequired, 0));
  const he = clampNumber(toNumber(houseEdge, 0), 0, 1);
  return w * he;
}

export function computeBetsNeeded({ wageringRequired, avgBet }) {
  const w = Math.max(0, toNumber(wageringRequired, 0));
  const ab = Math.max(0.0000001, toNumber(avgBet, 0));
  return Math.ceil(w / ab);
}

export function computeTimeEstimate({ betsNeeded, betsPerMinute }) {
  const bets = Math.max(0, toNumber(betsNeeded, 0));
  const bpm = Math.max(0.0000001, toNumber(betsPerMinute, 0));
  const minutes = bets / bpm;
  return minutes;
}

export function formatDurationMinutes(totalMinutes) {
  const m = Math.max(0, toNumber(totalMinutes, 0));
  const rounded = Math.round(m);
  const days = Math.floor(rounded / (60 * 24));
  const hours = Math.floor((rounded - days * 60 * 24) / 60);
  const minutes = rounded - days * 60 * 24 - hours * 60;
  const parts = [];
  if (days) parts.push(days + "d");
  if (hours) parts.push(hours + "h");
  parts.push(minutes + "m");
  return parts.join(" ");
}

export function computeAll(inputs) {
  const bonusAmount = computeBonusAmount(inputs);
  const baseAmount = computeWageringBase({
    deposit: inputs.deposit,
    bonusAmount,
    wagerBase: inputs.wagerBase
  });
  const wageringRequired = computeWageringRequired({
    baseAmount,
    multiplier: inputs.wagerMultiplier
  });
  const houseEdge = computeHouseEdge({ rtpPercent: inputs.rtp });
  const expectedLoss = computeExpectedLoss({ wageringRequired, houseEdge });
  const betsNeeded = computeBetsNeeded({ wageringRequired, avgBet: inputs.avgBet });
  const minutes = computeTimeEstimate({ betsNeeded, betsPerMinute: inputs.betsPerMinute });
  const deposit = Math.max(0, toNumber(inputs.deposit, 0));
  const netAfter = (deposit + bonusAmount) - expectedLoss;

  return {
    bonusAmount,
    baseAmount,
    wageringRequired,
    houseEdge,
    expectedLoss,
    betsNeeded,
    minutes,
    netAfter
  };
}
