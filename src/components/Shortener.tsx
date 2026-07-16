import { useState, useEffect } from "react";
import { 
  Link2, 
  Plus, 
  Trash2, 
  Copy, 
  Check, 
  HelpCircle, 
  Eye, 
  AlertTriangle, 
  RefreshCw,
  Globe,
  Tag,
  KeyRound
} from "lucide-react";
import { ShortLink } from "../types";

export default function Shortener() {
  const [links, setLinks] = useState<ShortLink[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Form input fields
  const [originalUrl, setOriginalUrl] = useState("https://mybrand.com/new-product-deal?campaign=summer");
  const [alias, setAlias] = useState("sale50");
  const [title, setTitle] = useState("Summer Deal Link");
  
  // UTM option trackers
  const [utmSource, setUtmSource] = useState("qr_flyer");
  const [utmMedium, setUtmMedium] = useState("print");
  const [utmCampaign, setUtmCampaign] = useState("summer_sales");
  const [enableUtm, setEnableUtm] = useState(false);
  
  const [password, setPassword] = useState("");
  const [enablePassword, setEnablePassword] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/shortlinks");
      const data = await res.json();
      setLinks(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateShort = async () => {
    setErrorMsg("");
    setLoading(true);

    // Build URL if UTM tags enabled
    let finalUrl = originalUrl;
    if (enableUtm && utmSource) {
      const separator = finalUrl.includes("?") ? "&" : "?";
      finalUrl += `${separator}utm_source=${encodeURIComponent(utmSource)}`;
      if (utmMedium) finalUrl += `&utm_medium=${encodeURIComponent(utmMedium)}`;
      if (utmCampaign) finalUrl += `&utm_campaign=${encodeURIComponent(utmCampaign)}`;
    }

    const payload = {
      alias: alias.trim(),
      originalUrl: finalUrl,
      title: title.trim(),
      password: enablePassword ? password : undefined
    };

    try {
      const res = await fetch("/api/shortlinks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.error) {
        setErrorMsg(data.error);
      } else {
        setAlias("");
        setTitle("");
        fetchLinks();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const deleteLink = async (id: string) => {
    if (!confirm("Are you sure you want to delete this shortened redirect?")) return;
    try {
      await fetch(`/api/shortlinks/${id}`, { method: "DELETE" });
      fetchLinks();
    } catch (e) {
      console.error(e);
    }
  };

  const copyLinkToClipboard = (link: ShortLink) => {
    const fullUrl = `${window.location.origin}/s/${link.alias}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(link.id);
    setTimeout(() => setCopiedId(null), 3000);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight font-sans">URL Shortener (Bitly Engine)</h2>
        <p className="text-slate-500 text-sm">Shorten lengthy product target paths, configure UTM tracking campaigns and download dynamic codes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* SHORTENER CONTROLLER FORM */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Link2 className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-800 text-sm">Short Link Constructor</h3>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              {errorMsg}
            </div>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">Original Target URL</label>
                <input
                  type="url"
                  value={originalUrl}
                  onChange={(e) => setOriginalUrl(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="https://mybrand.com/campaign-details-sale-deals"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">Friendly Link Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="My Brand Promo Flyer"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 uppercase">Custom Alias</label>
              <div className="flex rounded-xl bg-slate-50 border border-slate-200 overflow-hidden">
                <span className="bg-slate-200/50 px-3 py-2 text-[10px] text-slate-500 font-mono flex items-center">/s/</span>
                <input
                  type="text"
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                  className="w-full bg-transparent border-none py-1.5 px-3 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="sale50"
                />
              </div>
              <p className="text-[10px] text-slate-400">Keep it short for printed flyers or SMS campaigns.</p>
            </div>

            {/* UTM Parameters Toggle */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-indigo-500" />
                  <span className="text-xs font-bold text-slate-700">Attach UTM Tracking Variables</span>
                </div>
                <input
                  type="checkbox"
                  checked={enableUtm}
                  onChange={() => setEnableUtm(!enableUtm)}
                  className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                />
              </div>

              {enableUtm && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50/50 p-4 rounded-xl border border-slate-150">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">Campaign Source</label>
                    <input
                      type="text"
                      value={utmSource}
                      onChange={(e) => setUtmSource(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-xs text-slate-800"
                      placeholder="e.g. qr_code"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">Campaign Medium</label>
                    <input
                      type="text"
                      value={utmMedium}
                      onChange={(e) => setUtmMedium(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-xs text-slate-800"
                      placeholder="e.g. flyer"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">Campaign Name</label>
                    <input
                      type="text"
                      value={utmCampaign}
                      onChange={(e) => setUtmCampaign(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-xs text-slate-800"
                      placeholder="e.g. winter_deals"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Password Security */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-bold text-slate-700">Add Password Protection Access</span>
                </div>
                <input
                  type="checkbox"
                  checked={enablePassword}
                  onChange={() => setEnablePassword(!enablePassword)}
                  className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                />
              </div>

              {enablePassword && (
                <div className="space-y-1 max-w-xs">
                  <label className="text-[10px] font-bold text-slate-600 uppercase">Redirect Password Code</label>
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                    placeholder="e.g. SecurePass!"
                  />
                </div>
              )}
            </div>

          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <button
              onClick={handleCreateShort}
              disabled={loading || !originalUrl.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 px-6 rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4.5 h-4.5" />
              Generate Short URL
            </button>
          </div>
        </div>

        {/* MOCK REDIRECT PREVIEW CARD RIGHT */}
        <div className="lg:col-span-4 bg-slate-900 text-slate-100 rounded-3xl p-6 border border-slate-800 shadow-xl space-y-4 text-center">
          <Globe className="w-12 h-12 text-indigo-400 mx-auto animate-spin-slow" />
          <h4 className="font-bold text-sm">Enterprise Multi-Region Routing</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            QRFusion's edge redirect engine triggers in &lt;15ms globally. It parses visitor browsers, geolocations, devices, and passes UTM tracking headers onto your target analytics platforms cleanly.
          </p>
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 text-[10px] font-mono text-left space-y-1">
            <p className="text-indigo-400"># Real-time Webhook</p>
            <p>POST /api/v1/redirect</p>
            <p className="text-emerald-400">200 OK • Routing Resolved</p>
          </div>
        </div>

      </div>

      {/* SHORTENED REGISTRY */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 space-y-6">
        <div>
          <h3 className="font-bold text-slate-900 text-base">Short Link Registry</h3>
          <p className="text-xs text-slate-500">Live active tracking links inside this workspace organization.</p>
        </div>

        {links.length === 0 ? (
          <p className="text-center py-8 text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            No shortened links published yet. Create your first friendly link above!
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-150">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600">
                  <th className="p-4">Title & Original Link</th>
                  <th className="p-4">Shortened Alias</th>
                  <th className="p-4 text-right">Clicks</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
                {links.map((link) => (
                  <tr key={link.id} className="hover:bg-slate-50/50 transition">
                    <td className="p-4 max-w-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-900 block truncate">{link.title}</span>
                        <span className="text-[10px] text-slate-500 font-mono block truncate">{link.originalUrl}</span>
                      </div>
                    </td>
                    <td className="p-4 font-mono font-bold text-indigo-600">
                      /s/{link.alias}
                    </td>
                    <td className="p-4 text-right font-bold text-slate-900 font-mono">
                      {link.clicks}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => copyLinkToClipboard(link)}
                          className="p-1.5 hover:bg-slate-100 rounded text-slate-600 cursor-pointer transition flex items-center gap-1 font-bold"
                          title="Copy Link"
                        >
                          {copiedId === link.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-[10px] text-emerald-600">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span className="text-[10px]">Copy</span>
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => deleteLink(link.id)}
                          className="p-1.5 hover:bg-rose-50 rounded text-rose-600 cursor-pointer transition"
                          title="Delete Link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
