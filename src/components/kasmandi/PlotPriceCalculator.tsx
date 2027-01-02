import { useState } from "react";
import { Calculator, ChevronDown, MessageCircle } from "lucide-react";
import { buildWhatsAppLink, calculateMonthlyEmi, calculatePlotPrice, formatINR } from "@/lib/pricing";

const RATE_OPTIONS = [1800, 2000, 2200] as const;

export function PlotPriceCalculator({
  defaultRate = 2000,
  whatsappNumber = "919616061166",
}: {
  defaultRate?: number;
  whatsappNumber?: string;
}) {
  const initialRate = RATE_OPTIONS.includes(defaultRate as (typeof RATE_OPTIONS)[number])
    ? defaultRate
    : 2000;
  const [sizeSqft, setSizeSqft] = useState(1250);
  const [ratePerSqft, setRatePerSqft] = useState<number>(initialRate);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Advanced breakup & EMI options
  const [isCorner, setIsCorner] = useState(false);
  const [isParkFacing, setIsParkFacing] = useState(false);
  const [buyerType, setBuyerType] = useState<"male" | "female" | "joint">("male");
  const [downPaymentPct, setDownPaymentPct] = useState(30);
  const [tenureYears, setTenureYears] = useState(10);
  const [interestRate, setInterestRate] = useState(8.75);

  const estimatedBaseValue = sizeSqft * ratePerSqft;
  const estimatedLakhs = (estimatedBaseValue / 100000).toFixed(2);

  const plcPercent = (isCorner ? 10 : 0) + (isParkFacing ? 5 : 0);
  const devCharges = Math.round(sizeSqft * 50);
  const breakdown = calculatePlotPrice({ sizeSqft, ratePerSqft, plcPercent, devCharges, buyerType });
  const loanAmount = Math.round((breakdown.subtotal * (100 - downPaymentPct)) / 100);
  const emi = calculateMonthlyEmi(loanAmount, interestRate, tenureYears);

  return (
    <div className="bg-white rounded-3xl border border-black/8 shadow-lg overflow-hidden">
      <div className="px-6 py-5 bg-[#0b1f18] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center text-emerald-300">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-emerald-300 font-bold">
              Plot Price Calculator
            </p>
            <h3 className="font-serif text-2xl">Estimate Your Plot Value</h3>
          </div>
        </div>
        <span className="text-xs text-white/65">Kasmandi Kalan, Malihabad · Lucknow</span>
      </div>

      {/* Primary ChatGPT-Recommended Calculator Layout */}
      <div className="p-6 sm:p-8 space-y-6">
        <div className="grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-6">
            {/* Plot Area Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold text-[#0d1b2e]">Plot Area</label>
                <span className="text-lg font-bold text-[#0d1b2e] tabular-nums">
                  {sizeSqft.toLocaleString("en-IN")} sqft
                </span>
              </div>
              <input
                type="range"
                min={750}
                max={2500}
                step={50}
                value={sizeSqft}
                onChange={(e) => setSizeSqft(Number(e.target.value))}
                className="w-full accent-emerald-600 h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#0d1b2e]/50 mt-1.5 font-medium">
                <span>750 sqft</span>
                <span>1,250 sqft</span>
                <span>2,000 sqft</span>
                <span>2,500 sqft</span>
              </div>
            </div>

            {/* Segmented Rate Per Sqft Buttons */}
            <div>
              <p className="text-sm font-semibold text-[#0d1b2e] mb-2.5">Rate per sqft</p>
              <div className="inline-flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#f4f7fc] border border-black/8">
                {RATE_OPTIONS.map((rate) => {
                  const selected = ratePerSqft === rate;
                  return (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setRatePerSqft(rate)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                        selected
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "text-[#0d1b2e]/75 hover:bg-white hover:text-[#0d1b2e]"
                      }`}
                    >
                      ₹{rate.toLocaleString("en-IN")}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bold Green Value Readout */}
          <div className="md:col-span-5 rounded-2xl bg-emerald-50/80 border border-emerald-200 p-6 flex flex-col justify-between space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-800/80 font-bold">
                Estimated Plot Value
              </p>
              <p className="text-4xl sm:text-5xl font-bold text-emerald-700 mt-2 tracking-tight tabular-nums">
                ₹{estimatedLakhs} lakh
              </p>
              <p className="text-xs text-emerald-900/70 mt-2">
                {sizeSqft.toLocaleString("en-IN")} sqft × ₹{ratePerSqft.toLocaleString("en-IN")}/sqft
              </p>
            </div>

            <a
              href={buildWhatsAppLink(
                whatsappNumber,
                `Hi TrustOn Team, I calculated a ${sizeSqft} sq ft plot at Kasmandi Kalan (₹${ratePerSqft}/sqft, Est. ₹${estimatedLakhs} lakh). Please send matching available plots.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-xl bg-[#25D366] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-105 transition"
            >
              <MessageCircle className="w-4 h-4" /> Send Quote to WhatsApp
            </a>
          </div>
        </div>

        <p className="text-xs text-[#0d1b2e]/55 border-t border-black/6 pt-4">
          Illustrative calculation; final quotation may include applicable additional charges and taxes.
        </p>

        {/* Expandable Detailed Breakup & EMI Section */}
        <div className="border border-black/8 rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowAdvanced((s) => !s)}
            className="w-full px-5 py-3.5 bg-[#f8faff] flex items-center justify-between text-left hover:bg-[#eef3fa] transition"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-[#004aad]">
              Detailed Cost Breakup (PLC, UP Stamp Duty &amp; EMI Estimator)
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[#004aad] transition-transform ${showAdvanced ? "rotate-180" : ""}`}
            />
          </button>

          {showAdvanced && (
            <div className="p-5 grid lg:grid-cols-5 gap-6 bg-white border-t border-black/6">
              <div className="lg:col-span-3 space-y-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-semibold text-[#0d1b2e]/70">Down Payment</span>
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
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-semibold text-[#0d1b2e]/70">Loan Tenure</span>
                      <span className="font-bold text-[#004aad]">{tenureYears} Yrs</span>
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
                      <span className="font-semibold text-[#0d1b2e]/70">Interest Rate</span>
                      <span className="font-bold text-[#004aad]">{interestRate}%</span>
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

                <div className="flex flex-wrap items-center gap-3">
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

              <div className="lg:col-span-2 bg-[#f4f7fc] rounded-2xl border border-black/6 p-4 space-y-2 text-xs">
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
                <div className="flex justify-between pt-2 border-t border-black/10 font-bold text-[#0d1b2e]">
                  <span>Plot Cost</span>
                  <span>{formatINR(breakdown.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#0d1b2e]/60">
                  <span>Est. Stamp Duty + Reg.</span>
                  <span>{formatINR(breakdown.stampDutyEst + breakdown.registryFeeEst)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-dashed border-black/15 text-sm font-bold text-[#004aad]">
                  <span>All-In Estimate</span>
                  <span>{formatINR(breakdown.grandTotalEst)}</span>
                </div>
                <div className="pt-2 border-t border-black/8 flex justify-between text-emerald-700 font-bold">
                  <span>Est. Monthly EMI</span>
                  <span>{formatINR(emi)}/mo</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
