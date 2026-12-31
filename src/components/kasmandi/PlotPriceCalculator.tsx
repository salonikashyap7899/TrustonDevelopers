import { useState } from "react";
import { Calculator, MessageCircle } from "lucide-react";
import { buildWhatsAppLink, calculateMonthlyEmi, calculatePlotPrice, formatINR } from "@/lib/pricing";

const PRESETS = [1000, 1200, 1500, 1800, 2400];

export function PlotPriceCalculator({
  defaultRate = 1250,
  whatsappNumber = "919616061166",
}: {
  defaultRate?: number;
  whatsappNumber?: string;
}) {
  const [sizeSqft, setSizeSqft] = useState(1200);
  const [ratePerSqft, setRatePerSqft] = useState(defaultRate);
  const [isCorner, setIsCorner] = useState(false);
  const [isParkFacing, setIsParkFacing] = useState(false);
  const [buyerType, setBuyerType] = useState<"male" | "female" | "joint">("male");
  const [downPaymentPct, setDownPaymentPct] = useState(30);
  const [tenureYears, setTenureYears] = useState(10);
  const [interestRate, setInterestRate] = useState(8.75);

  const plcPercent = (isCorner ? 10 : 0) + (isParkFacing ? 5 : 0);
  const devCharges = Math.round(sizeSqft * 50);
  const breakdown = calculatePlotPrice({ sizeSqft, ratePerSqft, plcPercent, devCharges, buyerType });
  const loanAmount = Math.round((breakdown.subtotal * (100 - downPaymentPct)) / 100);
  const emi = calculateMonthlyEmi(loanAmount, interestRate, tenureYears);

  return (
    <div className="bg-white rounded-3xl border border-black/8 shadow-lg overflow-hidden">
      <div className="px-6 py-5 bg-[#0d1b2e] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#00BFFF]/15 border border-[#00BFFF]/30 flex items-center justify-center text-[#00BFFF]">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#00BFFF] font-bold">Instant Estimator</p>
            <h3 className="font-serif text-2xl">Plot Price &amp; EMI Calculator</h3>
          </div>
        </div>
        <span className="text-xs text-white/60">Kasmandi Kalan, Lucknow · Indicative UP Rates</span>
      </div>

      <div className="p-6 grid lg:grid-cols-5 gap-8">
        {/* Controls */}
        <div className="lg:col-span-3 space-y-5">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#0d1b2e]/70">Plot Size (sq ft)</label>
              <span className="text-sm font-bold text-[#004aad]">{sizeSqft.toLocaleString("en-IN")} sq ft</span>
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {PRESETS.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSizeSqft(sz)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                    sizeSqft === sz
                      ? "bg-[#004aad] text-white border-[#004aad]"
                      : "bg-[#f4f7fc] text-[#0d1b2e]/70 border-black/8 hover:border-[#004aad]"
                  }`}
                >
                  {sz} sq ft
                </button>
              ))}
            </div>
            <input
              type="range"
              min={800}
              max={3000}
              step={50}
              value={sizeSqft}
              onChange={(e) => setSizeSqft(Number(e.target.value))}
              className="w-full accent-[#004aad]"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-bold uppercase tracking-wider text-[#0d1b2e]/70">Rate / sq ft</span>
                <span className="font-bold text-[#004aad]">₹{ratePerSqft.toLocaleString("en-IN")}</span>
              </div>
              <input
                type="range"
                min={1200}
                max={2000}
                step={50}
                value={ratePerSqft}
                onChange={(e) => setRatePerSqft(Number(e.target.value))}
                className="w-full accent-[#004aad]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-bold uppercase tracking-wider text-[#0d1b2e]/70">Down Payment</span>
                <span className="font-bold text-[#004aad]">{downPaymentPct}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={80}
                step={5}
                value={downPaymentPct}
                onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                className="w-full accent-[#004aad]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-bold uppercase tracking-wider text-[#0d1b2e]/70">Loan Tenure</span>
                <span className="font-bold text-[#004aad]">{tenureYears} Years</span>
              </div>
              <input
                type="range"
                min={3}
                max={20}
                step={1}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                className="w-full accent-[#004aad]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-bold uppercase tracking-wider text-[#0d1b2e]/70">Interest Rate</span>
                <span className="font-bold text-[#004aad]">{interestRate}% p.a.</span>
              </div>
              <input
                type="range"
                min={7.5}
                max={12}
                step={0.25}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full accent-[#004aad]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium bg-[#f4f7fc] px-3.5 py-2 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={isCorner}
                onChange={(e) => setIsCorner(e.target.checked)}
                className="accent-[#004aad]"
              />
              Corner Plot (+10% PLC)
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium bg-[#f4f7fc] px-3.5 py-2 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={isParkFacing}
                onChange={(e) => setIsParkFacing(e.target.checked)}
                className="accent-[#004aad]"
              />
              Park Facing (+5% PLC)
            </label>
            <div className="inline-flex rounded-xl bg-[#f4f7fc] p-1 text-xs">
              {(["male", "female", "joint"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setBuyerType(type)}
                  className={`px-3 py-1 rounded-lg capitalize font-semibold transition ${
                    buyerType === type ? "bg-[#004aad] text-white" : "text-[#0d1b2e]/65"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Output */}
        <div className="lg:col-span-2 bg-[#f4f7fc] rounded-2xl border border-black/6 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5 text-xs">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#004aad] font-bold">Cost Breakup</p>
            <div className="flex justify-between">
              <span className="text-[#0d1b2e]/65">Base Plot Value</span>
              <span className="font-semibold">{formatINR(breakdown.basePrice)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0d1b2e]/65">PLC ({plcPercent}%)</span>
              <span className="font-semibold">{formatINR(breakdown.plcAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0d1b2e]/65">Development Charges</span>
              <span className="font-semibold">{formatINR(breakdown.devCharges)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-black/10 text-sm font-bold text-[#0d1b2e]">
              <span>Plot Cost</span>
              <span>{formatINR(breakdown.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#0d1b2e]/60">
              <span>Est. Stamp Duty + Reg.</span>
              <span>{formatINR(breakdown.stampDutyEst + breakdown.registryFeeEst)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-dashed border-black/15 text-base font-bold text-[#004aad]">
              <span>All-In Estimate</span>
              <span>{formatINR(breakdown.grandTotalEst)}</span>
            </div>
          </div>

          <div className="rounded-xl bg-[#0d1b2e] text-white p-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#00BFFF] font-bold">Estimated Monthly EMI</p>
            <p className="font-serif text-3xl font-semibold mt-1">
              {formatINR(emi)}
              <span className="text-xs font-sans font-normal text-white/60"> / month</span>
            </p>
            <p className="text-[11px] text-white/60 mt-1">
              Loan Amount: {formatINR(loanAmount)} · Down Payment: {formatINR(breakdown.subtotal - loanAmount)}
            </p>
          </div>

          <a
            href={buildWhatsAppLink(
              whatsappNumber,
              `Hi TrustOn Team, I calculated a ${sizeSqft} sq ft plot at Kasmandi Kalan (₹${ratePerSqft}/sqft, Est. ${formatINR(breakdown.subtotal)}, EMI ~${formatINR(emi)}/mo). Please send matching available plots.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 rounded-xl bg-[#25D366] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-105 transition"
          >
            <MessageCircle className="w-4 h-4" /> Send Quote to WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
