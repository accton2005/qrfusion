import { useState, useEffect, useRef } from "react";
import { 
  Download, 
  Sparkles, 
  AlertCircle, 
  RefreshCw, 
  Plus, 
  HelpCircle, 
  Wifi, 
  Link, 
  AlignLeft, 
  Mail, 
  Phone, 
  FileText, 
  MapPin, 
  DollarSign, 
  Share2, 
  Utensils, 
  Save, 
  Layers,
  Upload,
  Check,
  FileSpreadsheet
} from "lucide-react";
import { QRCodeType, QRCodeItem, QRDesign, QRStyleType, QREyeStyleType } from "../types";
import { drawStyledQRCode, checkQRReadability } from "../utils/qrDrawer";

export default function QRGenerator() {
  const [qrs, setQrs] = useState<QRCodeItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  
  // Create Form State
  const [name, setName] = useState("My Campaign QR");
  const [type, setType] = useState<QRCodeType>(QRCodeType.URL);
  const [isDynamic, setIsDynamic] = useState(true);
  
  // Core input content based on type
  const [inputUrl, setInputUrl] = useState("https://google.com");
  const [inputText, setInputText] = useState("Hello QRFusion!");
  const [wifiSsid, setWifiSsid] = useState("HQ-Guest-WiFi");
  const [wifiPassword, setWifiPassword] = useState("Secret1234");
  const [wifiSecurity, setWifiSecurity] = useState("WPA");
  
  // Custom Design options
  const [design, setDesign] = useState<QRDesign>({
    dotsColor: "#1e1b4b",
    dotsStyle: "square",
    eyesColor: "#1e1b4b",
    eyesStyle: "square",
    bgColor: "#ffffff",
    bgGradientType: "none",
    bgGradientStart: "#ffffff",
    bgGradientEnd: "#f3f4f6",
    logoSize: 0.15,
    logoMargin: true,
    frameStyle: "none",
    frameText: "SCAN ME",
    frameColor: "#4f46e5",
    frameTextColor: "#ffffff",
    isCustomEyeColor: false,
    eyesOuterColor: "#1e1b4b",
    eyesInnerColor: "#4f46e5",
    errorCorrectionLevel: "H",
    logoUrl: ""
  });

  // Selected existing QR code for editing
  const [selectedQrId, setSelectedQrId] = useState<string | null>(null);

  // Bulk input
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkInput, setBulkInput] = useState("Campaign Name,Destination URL\nPromo 1,https://mybrand.com/1\nPromo 2,https://mybrand.com/2\nPromo 3,https://mybrand.com/3");
  const [bulkCreatedCount, setBulkCreatedCount] = useState<number | null>(null);

  // Readability feedback state
  const [readability, setReadability] = useState({ score: 100, status: "good", feedback: "" });

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Load existing QR codes from API on mount
  useEffect(() => {
    fetchQrs();
  }, []);

  const fetchQrs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/qrs");
      const data = await res.json();
      setQrs(data);
    } catch (e) {
      console.error("Error loading QR codes", e);
    } finally {
      setLoading(false);
    }
  };

  // Build content string from selected form fields
  const getCompiledContent = (): { targetUrl: string; staticContent: string } => {
    if (isDynamic) {
      return { targetUrl: inputUrl, staticContent: inputUrl };
    }

    switch (type) {
      case QRCodeType.URL:
        return { targetUrl: "", staticContent: inputUrl };
      case QRCodeType.TEXT:
        return { targetUrl: "", staticContent: inputText };
      case QRCodeType.WIFI:
        return { targetUrl: "", staticContent: `WIFI:S:${wifiSsid};T:${wifiSecurity};P:${wifiPassword};;` };
      case QRCodeType.EMAIL:
        return { targetUrl: "", staticContent: `mailto:feedback@qrfusion.co?subject=Inquiry` };
      case QRCodeType.PHONE:
        return { targetUrl: "", staticContent: `tel:+15550199` };
      case QRCodeType.RESTAURANT:
        return { targetUrl: "", staticContent: `RESTAURANT-MENU-SCAN` };
      default:
        return { targetUrl: "", staticContent: inputUrl };
    }
  };

  const { targetUrl, staticContent } = getCompiledContent();
  const rawQrValue = isDynamic ? "https://qrfusion.co/q/placeholder" : staticContent;

  // Redraw Canvas whenever designs or contents change
  useEffect(() => {
    if (canvasRef.current) {
      const textToRender = selectedQrId 
        ? `${window.location.origin}/q/${selectedQrId}` 
        : rawQrValue || "https://qrfusion.co";
      drawStyledQRCode(canvasRef.current, textToRender, design);
      
      // Update readability score in real-time
      const scoreObj = checkQRReadability(design);
      setReadability(scoreObj);
    }
  }, [design, rawQrValue, selectedQrId]);

  // Handle AI Design Suggestion from Gemini
  const triggerAiSuggestion = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/suggest-design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt })
      });
      const data = await res.json();
      if (data && !data.error) {
        setDesign(prev => ({
          ...prev,
          dotsColor: data.dotsColor || prev.dotsColor,
          dotsStyle: data.dotsStyle || prev.dotsStyle,
          eyesColor: data.eyesColor || prev.eyesColor,
          eyesStyle: data.eyesStyle || prev.eyesStyle,
          bgColor: data.bgColor || prev.bgColor,
          bgGradientType: data.bgGradientType || prev.bgGradientType,
          bgGradientStart: data.bgGradientStart || prev.bgGradientStart,
          bgGradientEnd: data.bgGradientEnd || prev.bgGradientEnd,
          frameStyle: data.frameStyle || prev.frameStyle,
          frameText: data.frameText || prev.frameText,
          frameColor: data.frameColor || prev.frameColor,
          frameTextColor: data.frameTextColor || prev.frameTextColor,
          isCustomEyeColor: data.isCustomEyeColor ?? prev.isCustomEyeColor,
          eyesOuterColor: data.eyesOuterColor || prev.eyesOuterColor,
          eyesInnerColor: data.eyesInnerColor || prev.eyesInnerColor
        }));
        setAiPrompt("");
      }
    } catch (e) {
      console.error("AI Generation error", e);
    } finally {
      setAiLoading(false);
    }
  };

  // Create QR Code
  const handleSaveQR = async () => {
    setLoading(true);
    const { targetUrl, staticContent } = getCompiledContent();
    
    const payload = {
      name,
      type,
      isDynamic,
      destinationUrl: isDynamic ? targetUrl : "",
      staticContent,
      design
    };

    try {
      const url = selectedQrId ? `/api/qrs/${selectedQrId}` : "/api/qrs";
      const method = selectedQrId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      fetchQrs();
      setSelectedQrId(null);
      setName("My Campaign QR");
    } catch (e) {
      console.error("Error saving QR", e);
    } finally {
      setLoading(false);
    }
  };

  // Handles CSV / Excel Bulk Creation
  const handleBulkCreation = async () => {
    setLoading(true);
    try {
      const lines = bulkInput.split("\n");
      // Skip header
      let countCreated = 0;
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const [bulkName, bulkUrl] = line.split(",");
        if (bulkName && bulkUrl) {
          await fetch("/api/qrs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: bulkName.trim(),
              type: QRCodeType.URL,
              isDynamic: true,
              destinationUrl: bulkUrl.trim(),
              staticContent: bulkUrl.trim(),
              design
            })
          });
          countCreated++;
        }
      }
      setBulkCreatedCount(countCreated);
      fetchQrs();
      setTimeout(() => setBulkCreatedCount(null), 5000);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const selectForEditing = (qr: QRCodeItem) => {
    setSelectedQrId(qr.id);
    setName(qr.name);
    setType(qr.type);
    setIsDynamic(qr.isDynamic);
    setDesign(qr.design);
    if (qr.isDynamic) {
      setInputUrl(qr.destinationUrl.startsWith("/s/") ? "" : qr.destinationUrl);
    } else {
      setInputText(qr.staticContent);
      setInputUrl(qr.staticContent);
    }
  };

  const deleteQr = async (id: string) => {
    if (!confirm("Are you sure you want to delete this QR Code?")) return;
    try {
      await fetch(`/api/qrs/${id}`, { method: "DELETE" });
      fetchQrs();
    } catch (e) {
      console.error(e);
    }
  };

  const downloadCanvasImage = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name.replace(/\s+/g, "_")}_qr.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">QR Design Studio</h2>
          <p className="text-slate-500 text-sm">Create and style premium vector QR codes, use GenAI suggestions, and audit readability.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setBulkMode(!bulkMode)}
            className={`px-4 py-2 text-xs font-semibold rounded-xl border flex items-center gap-2 cursor-pointer transition ${
              bulkMode 
                ? "bg-slate-100 border-slate-300 text-slate-800" 
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <FileSpreadsheet className="w-4.5 h-4.5" />
            {bulkMode ? "Switch to Designer" : "CSV Bulk Engine"}
          </button>
        </div>
      </div>

      {bulkMode ? (
        /* CSV BULK GENERATOR MODE */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Bulk Generation via CSV/Excel</h3>
              <p className="text-xs text-slate-500">Paste your batch campaign rows here to compile dozens of dynamic QR codes simultaneously.</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase">CSV Data Rows (Comma Separated)</label>
            <textarea
              rows={6}
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-mono text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 text-xs text-indigo-700 space-y-1 leading-relaxed">
            <p className="font-bold">Instructions:</p>
            <p>1. The first line should contain the column headers: <code className="bg-white px-1 py-0.5 rounded border border-indigo-200">Campaign Name,Destination URL</code>.</p>
            <p>2. Each subsequent line represents a dynamic tracking QR code.</p>
            <p>3. Dynamic codes will inherit the styling properties configured on your active Designer workspace.</p>
          </div>

          {bulkCreatedCount && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
              Successfully generated <strong>{bulkCreatedCount}</strong> dynamic styled QR codes inside this organization!
            </div>
          )}

          <button
            onClick={handleBulkCreation}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3 px-6 rounded-xl transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Compile Batch QR Codes
          </button>
        </div>
      ) : (
        /* STANDARD DYNAMIC QR DESIGNER MODE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* EDITOR LEFT COLLAPSES */}
          <div className="lg:col-span-8 bg-white rounded-3xl shadow-sm border border-slate-100 p-6 space-y-8">
            
            {/* AI Prompter Toolbar */}
            <div className="bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-white p-4 rounded-2xl border border-indigo-500/20 space-y-3.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-indigo-600 animate-pulse" />
                <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wide">Gemini AI Designer Co-Pilot</h4>
              </div>
              <div className="flex gap-2.5">
                <input
                  type="text"
                  placeholder="e.g. Italian woodfired pizzeria, Golden luxurious boutique, minimalist tech-blue agency..."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  onClick={triggerAiSuggestion}
                  disabled={aiLoading || !aiPrompt.trim()}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {aiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-300" />}
                  Generate Style
                </button>
              </div>
              <p className="text-[10px] text-indigo-600/70">
                AI analyzes your brand sector, suggestions rich color contrasts, matching eye shapes, and custom styled modules.
              </p>
            </div>

            {/* Campaign Details Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase">Campaign Title Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase font-sans">Redirect Structure</label>
                <div className="flex border border-slate-200 rounded-xl p-0.5 bg-slate-50">
                  <button
                    onClick={() => setIsDynamic(true)}
                    className={`flex-1 py-1.5 text-center text-xs font-bold rounded-lg cursor-pointer transition ${
                      isDynamic 
                        ? "bg-white text-indigo-600 shadow-xs" 
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Dynamic (Trackable/Editable)
                  </button>
                  <button
                    onClick={() => setIsDynamic(false)}
                    className={`flex-1 py-1.5 text-center text-xs font-bold rounded-lg cursor-pointer transition ${
                      !isDynamic 
                        ? "bg-white text-slate-800 shadow-xs" 
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Static (Direct Embed)
                  </button>
                </div>
              </div>
            </div>

            {/* QR Content Fields based on type */}
            <div className="space-y-4">
              <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
                {[
                  { id: QRCodeType.URL, label: "Website URL", icon: Link },
                  { id: QRCodeType.TEXT, label: "Plain Text", icon: AlignLeft },
                  { id: QRCodeType.WIFI, label: "WiFi Access", icon: Wifi },
                  { id: QRCodeType.EMAIL, label: "E-mail Address", icon: Mail },
                  { id: QRCodeType.PHONE, label: "Phone Number", icon: Phone }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setType(item.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition shrink-0 ${
                        type === item.id 
                          ? "bg-slate-800 text-white" 
                          : "bg-slate-50 hover:bg-slate-100 text-slate-600"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {type === QRCodeType.URL && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase">Destination URL</label>
                  <input
                    type="url"
                    value={inputUrl}
                    onChange={(e) => setInputUrl(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="https://example.com/promo-target"
                  />
                </div>
              )}

              {type === QRCodeType.TEXT && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase">Text Data</label>
                  <textarea
                    rows={2}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Enter any static custom text code..."
                  />
                </div>
              )}

              {type === QRCodeType.WIFI && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">SSID Name</label>
                    <input
                      type="text"
                      value={wifiSsid}
                      onChange={(e) => setWifiSsid(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">Password</label>
                    <input
                      type="text"
                      value={wifiPassword}
                      onChange={(e) => setWifiPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">Security</label>
                    <select
                      value={wifiSecurity}
                      onChange={(e) => setWifiSecurity(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 outline-none"
                    >
                      <option value="WPA">WPA/WPA2</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">Unsecured (Open)</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Design Styling Options */}
            <div className="border-t border-slate-100 pt-6 space-y-6">
              <h4 className="font-bold text-slate-800 text-sm">Aesthetic Customizations</h4>

              {/* Grid styles */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Modules Motif</label>
                  <select
                    value={design.dotsStyle}
                    onChange={(e) => setDesign({...design, dotsStyle: e.target.value as QRStyleType})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
                  >
                    <option value="square">Standard Classic Squares</option>
                    <option value="dots">Circular Pixels (Dots)</option>
                    <option value="rounded">Smooth Rounded Squares</option>
                    <option value="extra-rounded">Gently Pill Shaped</option>
                    <option value="classy">High-End Diamond Stars</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Finder Eyes Shape</label>
                  <select
                    value={design.eyesStyle}
                    onChange={(e) => setDesign({...design, eyesStyle: e.target.value as QREyeStyleType})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
                  >
                    <option value="square">Technical Square Eyes</option>
                    <option value="circle">Clean Radial Circles</option>
                    <option value="rounded">Soft Rounded Squares</option>
                    <option value="leaf">Aesthetic Leaf Petals</option>
                    <option value="shield">Angular Custom Shield</option>
                    <option value="elegant">Double-Stroke Luxe Ring</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Brand Custom Logo</label>
                  <select
                    value={design.logoUrl || ""}
                    onChange={(e) => setDesign({...design, logoUrl: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
                  >
                    <option value="">No overlay logo</option>
                    <option value="https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?auto=format&fit=crop&w=150&q=80">Sleek Hexagon Brand</option>
                    <option value="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=150&q=80">Organic Green Salad Logo</option>
                    <option value="https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?auto=format&fit=crop&w=150&q=80">Code Snippet Logo</option>
                  </select>
                </div>
              </div>

              {/* Color selectors */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600 uppercase">QR Pixels Color</label>
                  <div className="flex gap-1.5 items-center">
                    <input
                      type="color"
                      value={design.dotsColor}
                      onChange={(e) => setDesign({...design, dotsColor: e.target.value})}
                      className="w-8 h-8 rounded-lg cursor-pointer border border-slate-200 overflow-hidden"
                    />
                    <span className="text-xs font-mono font-medium">{design.dotsColor}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600 uppercase">Canvas Background</label>
                  <div className="flex gap-1.5 items-center">
                    <input
                      type="color"
                      value={design.bgColor}
                      onChange={(e) => setDesign({...design, bgColor: e.target.value})}
                      className="w-8 h-8 rounded-lg cursor-pointer border border-slate-200 overflow-hidden"
                    />
                    <span className="text-xs font-mono font-medium">{design.bgColor}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600 uppercase">Gradation Type</label>
                  <select
                    value={design.bgGradientType}
                    onChange={(e) => setDesign({...design, bgGradientType: e.target.value as any})}
                    className="w-full bg-white border border-slate-200 rounded-lg py-1 px-1.5 text-xs outline-none"
                  >
                    <option value="none">Solid Background</option>
                    <option value="linear">Linear Gradient</option>
                    <option value="radial">Radial Gradient</option>
                  </select>
                </div>

                {(design.bgGradientType === "linear" || design.bgGradientType === "radial") && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">Gradient End</label>
                    <div className="flex gap-1.5 items-center">
                      <input
                        type="color"
                        value={design.bgGradientEnd || "#ffffff"}
                        onChange={(e) => setDesign({...design, bgGradientEnd: e.target.value, bgGradientStart: design.bgColor})}
                        className="w-8 h-8 rounded-lg cursor-pointer border border-slate-200 overflow-hidden"
                      />
                      <span className="text-xs font-mono font-medium">{design.bgGradientEnd}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Sticker Frame Controls */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Sticker Call-To-Action Frame</label>
                  <select
                    value={design.frameStyle}
                    onChange={(e) => setDesign({...design, frameStyle: e.target.value as any})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
                  >
                    <option value="none">No bottom label</option>
                    <option value="sticker">Sleek Sticker Card</option>
                    <option value="bubble">Pill Speech Bubble</option>
                  </select>
                </div>

                {design.frameStyle !== "none" && (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-500 uppercase">Frame CTA Text</label>
                      <input
                        type="text"
                        value={design.frameText}
                        onChange={(e) => setDesign({...design, frameText: e.target.value})}
                        maxLength={15}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                        placeholder="SCAN ME"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-500 uppercase">Frame Color</label>
                      <input
                        type="color"
                        value={design.frameColor || "#4f46e5"}
                        onChange={(e) => setDesign({...design, frameColor: e.target.value})}
                        className="w-full h-9 bg-slate-50 rounded-xl p-1 cursor-pointer"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Save Buttons */}
            <div className="flex gap-3 justify-end border-t border-slate-100 pt-6">
              {selectedQrId && (
                <button
                  onClick={() => {
                    setSelectedQrId(null);
                    setName("My Campaign QR");
                  }}
                  className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-600 transition"
                >
                  Discard Edits
                </button>
              )}
              <button
                onClick={handleSaveQR}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 px-6 rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4.5 h-4.5" />
                {selectedQrId ? "Update Campaign Code" : "Publish to Workspace"}
              </button>
            </div>

          </div>

          {/* DYNAMIC CANVAS PREVIEW RIGHT */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Live Canvas Box */}
            <div className="bg-slate-900 rounded-3xl p-6 text-slate-100 text-center space-y-5 border border-slate-800 shadow-xl relative overflow-hidden">
              <span className="text-[10px] uppercase bg-indigo-600/30 border border-indigo-500/30 text-emerald-300 font-mono font-bold tracking-widest px-2.5 py-1 rounded-full">
                Real-Time Preview Canvas
              </span>

              {/* Actual Canvas rendering */}
              <div className="w-56 h-56 mx-auto bg-white rounded-2xl p-2 flex items-center justify-center shadow-lg transition-transform duration-300 hover:scale-[1.02]">
                <canvas 
                  ref={canvasRef} 
                  width={240} 
                  height={240} 
                  className="rounded-lg max-w-full h-auto"
                />
              </div>

              <div className="space-y-1 px-4">
                <h4 className="text-sm font-bold truncate text-slate-100">{name}</h4>
                <p className="text-[11px] text-slate-400 font-mono truncate">
                  {isDynamic ? `https://qrfusion.co/q/${selectedQrId || "placeholder"}` : staticContent}
                </p>
              </div>

              <div className="flex gap-2.5 justify-center pt-2">
                <button
                  onClick={downloadCanvasImage}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-4 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  PNG Download
                </button>
              </div>
            </div>

            {/* Readability Score Audit */}
            <div className={`p-5 rounded-2xl border space-y-2.5 ${
              readability.status === "good" ? "bg-emerald-50/50 border-emerald-100 text-emerald-800" :
              readability.status === "warning" ? "bg-amber-50/50 border-amber-100 text-amber-800" :
              "bg-rose-50/50 border-rose-100 text-rose-800"
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wide">Readability Score</span>
                </div>
                <span className="text-sm font-black font-mono">{readability.score}%</span>
              </div>
              <div className="w-full bg-slate-200/50 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${
                    readability.status === "good" ? "bg-emerald-500" :
                    readability.status === "warning" ? "bg-amber-500" :
                    "bg-rose-500"
                  }`}
                  style={{ width: `${readability.score}%` }}
                />
              </div>
              <p className="text-[10px] leading-relaxed opacity-90">{readability.feedback}</p>
            </div>

          </div>

        </div>
      )}

      {/* ACTIVE CODES IN THIS WORKSPACE */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Campaign Registry</h3>
            <p className="text-xs text-slate-500">Live active tracking codes configured for this workspace.</p>
          </div>
          <button 
            onClick={fetchQrs}
            className="p-2 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition cursor-pointer"
            title="Refresh Registry"
          >
            <RefreshCw className="w-4.5 h-4.5" />
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400 text-xs flex justify-center items-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin" /> Loading QR codes registry...
          </div>
        ) : qrs.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl text-slate-400 text-xs border border-dashed border-slate-200">
            No QR Codes published yet in this workspace. Create your first campaign above!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {qrs.map((qr) => (
              <div 
                key={qr.id}
                className="bg-slate-50 rounded-2xl p-4 border border-slate-150 flex flex-col justify-between space-y-4 hover:border-indigo-200 transition group"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1 max-w-[70%]">
                    <span className="text-[9px] uppercase font-bold text-indigo-600 tracking-wider">
                      {qr.isDynamic ? "DYNAMIC REDIRECT" : "STATIC DIRECT"}
                    </span>
                    <h4 className="font-bold text-xs text-slate-900 truncate">{qr.name}</h4>
                    <p className="text-[10px] text-slate-500 font-mono truncate">{qr.destinationUrl || qr.staticContent}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-900 font-black text-sm font-mono">{qr.scanCount}</span>
                    <p className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Scans</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-slate-200/60 justify-end">
                  <a
                    href={`/q/${qr.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-bold text-indigo-600 hover:underline px-2.5 py-1 bg-indigo-50 rounded-lg"
                  >
                    Test Redirection
                  </a>
                  <button
                    onClick={() => selectForEditing(qr)}
                    className="text-[10px] font-bold text-slate-600 hover:bg-slate-150 px-2.5 py-1 rounded-lg transition cursor-pointer"
                  >
                    Edit Style
                  </button>
                  <button
                    onClick={() => deleteQr(qr.id)}
                    className="text-[10px] font-bold text-rose-600 hover:bg-rose-50 px-2 py-1 rounded-lg transition cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
