import { useState } from "react";
import { 
  CreditCard, 
  Check, 
  HelpCircle, 
  Printer, 
  Award, 
  DollarSign, 
  Zap, 
  Sparkles,
  FileText
} from "lucide-react";

export default function BillingCheckout() {
  const [coupon, setCoupon] = useState("");
  const [discountApplied, setDiscountApplied] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ name: string; price: number } | null>(null);

  const PLANS = [
    {
      name: "Starter Pro",
      price: 19,
      features: [
        "100 Dynamic styled QR codes",
        "Standard Core Vector Drawer",
        "Dynamic URL shortener aliases",
        "Standard Analytics views",
        "1 Organization workspace"
      ],
      badge: "Popular"
    },
    {
      name: "SaaS Enterprise Premium",
      price: 79,
      features: [
        "Unlimited Dynamic QR & Barcodes",
        "Industrial DataMatrix / Aztec standardizer",
        "Gemini AI Co-Pilot & Style suggestions",
        "Complete block-based promotional landing builder",
        "Business Intelligence Analytics with AI Scan forecasts",
        "CNAME Custom Domain white-label hosting",
        "Thermal label print spooler",
        "Unlimited api keys sandbox ingress",
        "Priority VIP response SLAs"
      ],
      badge: "Ultimate"
    }
  ];

  const handleApplyCoupon = () => {
    if (coupon.trim().toLowerCase() === "fusion50") {
      setDiscountApplied(true);
    } else {
      alert("Invalid coupon code. Try 'FUSION50' for a 50% discount!");
    }
  };

  const handleInitiateCheckout = (plan: typeof PLANS[0]) => {
    setSelectedPlan(plan);
    setCheckoutModalOpen(true);
  };

  const triggerMockInvoiceDownload = () => {
    alert("Compiling receipt. Generating PDF Invoice transaction summary. Check-out complete!");
    setCheckoutModalOpen(false);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight font-sans">Payment Plans & Enterprise Billing</h2>
        <p className="text-slate-500 text-sm">Select your workspace configuration tier, overlay promotional coupons, and download transaction PDF invoice files.</p>
      </div>

      {/* Coupon Toolbar */}
      <div className="bg-indigo-50 border border-indigo-150 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Award className="w-5 h-5 text-indigo-600 animate-bounce" />
          <p className="text-xs text-indigo-900 font-semibold">
            🎁 Apply the launch voucher <code className="bg-white px-2 py-0.5 rounded border border-indigo-200">FUSION50</code> during billing checkout to enjoy 50% off of all subscription plans!
          </p>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Discount Coupon..."
            value={coupon}
            onChange={(e) => setCoupon(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-1 text-xs text-slate-800 outline-none"
          />
          <button
            onClick={handleApplyCoupon}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-1.5 rounded-xl cursor-pointer"
          >
            Apply Code
          </button>
        </div>
      </div>

      {/* Pricing Tables */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {PLANS.map((pl) => (
          <div 
            key={pl.name}
            className={`bg-white rounded-3xl border p-6 flex flex-col justify-between space-y-6 relative transition-transform duration-300 hover:scale-[1.01] ${
              pl.badge === "Ultimate" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-slate-100"
            }`}
          >
            {pl.badge && (
              <span className={`absolute -top-3 right-6 text-[10px] uppercase font-black px-2.5 py-1 rounded-full ${
                pl.badge === "Ultimate" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"
              }`}>
                {pl.badge}
              </span>
            )}

            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{pl.name}</h3>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-3xl font-black text-slate-900 font-mono">
                    ${discountApplied ? Math.round(pl.price * 0.5) : pl.price}
                  </span>
                  <span className="text-slate-400 text-xs">/ month</span>
                </div>
                {discountApplied && (
                  <span className="text-[10px] font-bold text-emerald-600">50% Discount Applied!</span>
                )}
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-2.5">
                {pl.features.map((feat, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => handleInitiateCheckout(pl)}
              className={`w-full font-bold text-xs py-3 rounded-xl transition cursor-pointer ${
                pl.badge === "Ultimate" 
                  ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-500/20" 
                  : "bg-slate-900 hover:bg-slate-800 text-white"
              }`}
            >
              Configure Plan Tier
            </button>
          </div>
        ))}
      </div>

      {/* CHECKOUT MODAL PREVIEW */}
      {checkoutModalOpen && selectedPlan && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-100 shadow-2xl space-y-5 animate-fade-in">
            <div className="text-center space-y-1">
              <span className="text-[10px] uppercase font-mono bg-indigo-50 text-indigo-600 font-bold px-2.5 py-1 rounded-full">
                Checkout Preview
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-2">Checkout: {selectedPlan.name}</h3>
              <p className="text-xs text-slate-400">Mock Stripe Payment authorization portal.</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150 space-y-2 text-xs text-slate-700">
              <div className="flex justify-between font-bold text-slate-900 border-b border-slate-200 pb-2">
                <span>Description</span>
                <span>Subtotal</span>
              </div>
              <div className="flex justify-between pt-1">
                <span>{selectedPlan.name} Subscription</span>
                <span>${discountApplied ? Math.round(selectedPlan.price * 0.5) : selectedPlan.price}.00</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-bold pt-1">
                <span>Tax Ingress</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between font-black text-slate-900 border-t border-slate-200 pt-2 text-sm">
                <span>Total Due</span>
                <span>${discountApplied ? Math.round(selectedPlan.price * 0.5) : selectedPlan.price}.00</span>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={triggerMockInvoiceDownload}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <CreditCard className="w-4 h-4" /> Authorize Transaction
              </button>
              <button
                onClick={() => setCheckoutModalOpen(false)}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs py-3 rounded-xl transition cursor-pointer"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
