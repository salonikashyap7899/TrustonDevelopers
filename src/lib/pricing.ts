export interface PriceBreakdown {
  basePrice: number;
  plcAmount: number;
  devCharges: number;
  subtotal: number;
  stampDutyEst: number;
  registryFeeEst: number;
  grandTotalEst: number;
}

export function calculatePlotPrice(params: {
  sizeSqft: number;
  ratePerSqft: number;
  plcPercent?: number;
  devCharges?: number;
  buyerType?: "male" | "female" | "joint";
}): PriceBreakdown {
  const sizeSqft = Math.max(0, Number(params.sizeSqft) || 0);
  const ratePerSqft = Math.max(0, Number(params.ratePerSqft) || 0);
  const plcPercent = Math.max(0, Number(params.plcPercent) || 0);
  const devCharges = Math.max(0, Number(params.devCharges) || 0);
  const basePrice = Math.round(sizeSqft * ratePerSqft);
  const plcAmount = Math.round((basePrice * plcPercent) / 100);
  const subtotal = basePrice + plcAmount + devCharges;

  // Indicative UP stamp duty: Male 7%, Female 6%, Joint 6.5% + ~1% registration
  const stampRate =
    params.buyerType === "female" ? 0.06 : params.buyerType === "joint" ? 0.065 : 0.07;
  const stampDutyEst = Math.round(subtotal * stampRate);
  const registryFeeEst = Math.round(subtotal * 0.01);
  const grandTotalEst = subtotal + stampDutyEst + registryFeeEst;

  return {
    basePrice,
    plcAmount,
    devCharges,
    subtotal,
    stampDutyEst,
    registryFeeEst,
    grandTotalEst,
  };
}

export function calculateMonthlyEmi(principal: number, annualRatePct: number, tenureYears: number): number {
  const P = Math.max(0, principal);
  const n = Math.max(1, Math.round(tenureYears * 12));
  const r = annualRatePct / 12 / 100;
  if (r <= 0) return Math.round(P / n);
  const factor = Math.pow(1 + r, n);
  return Math.round((P * r * factor) / (factor - 1));
}

export function formatINR(amount: number, compact = false): string {
  const value = Number.isFinite(amount) ? amount : 0;
  if (compact) {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function normalizeIndianPhone(raw: string): string {
  const digits = (raw || "").replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) return digits.slice(-10);
  if (digits.length > 10 && digits.startsWith("0")) return digits.slice(-10);
  return digits.slice(-10);
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const clean = (phone || "919616061166").replace(/\D/g, "");
  const intl = clean.length === 10 ? `91${clean}` : clean;
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}
