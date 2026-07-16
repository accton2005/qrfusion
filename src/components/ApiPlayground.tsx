import { useState, useEffect } from "react";
import { 
  Terminal, 
  Plus, 
  Trash2, 
  Play, 
  Check, 
  Copy, 
  RefreshCw, 
  Code,
  Lock,
  ChevronDown
} from "lucide-react";
import { APIKey } from "../types";

export default function ApiPlayground() {
  const [keys, setKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(false);
  const [newKeyName, setNewKeyName] = useState("Marketing Dev Key");
  
  // Playground state
  const [selectedMethod, setSelectedMethod] = useState("POST");
  const [selectedEndpoint, setSelectedEndpoint] = useState("/api/v1/generate");
  const [activeKey, setActiveKey] = useState("");
  const [requestBody, setRequestBody] = useState(JSON.stringify({
    name: "API Generated Code",
    type: "url",
    isDynamic: true,
    destinationUrl: "https://mybrand.com/target-path"
  }, null, 2));

  const [responseOutput, setResponseOutput] = useState("");
  const [executing, setExecuting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetchKeys();
  }, []);

  const fetchKeys = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/apikeys");
      const data = await res.json();
      setKeys(data);
      if (data.length > 0) {
        setActiveKey(data[0].key);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateKey = async () => {
    if (!newKeyName.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/apikeys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newKeyName })
      });
      await res.json();
      setNewKeyName("");
      fetchKeys();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const deleteKey = async (id: string) => {
    try {
      await fetch(`/api/apikeys/${id}`, { method: "DELETE" });
      fetchKeys();
    } catch (e) {
      console.error(e);
    }
  };

  // Run the API sandbox call inside the applet!
  const executeSandboxCall = async () => {
    setExecuting(true);
    setResponseOutput("");
    try {
      const res = await fetch(selectedEndpoint, {
        method: selectedMethod,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeKey}`
        },
        body: requestBody
      });
      const data = await res.json();
      setResponseOutput(JSON.stringify(data, null, 2));
    } catch (e: any) {
      setResponseOutput(JSON.stringify({ error: e.message }, null, 2));
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight font-sans">API Sandbox Explorer</h2>
        <p className="text-slate-500 text-sm">Provision secure API keys, and test the QRFusion REST engine via our interactive developer swagger playground.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT: KEYS PROVISIONING & DOCS */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 space-y-5">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Lock className="w-4.5 h-4.5 text-indigo-600" />
              API Key Credentials
            </h3>

            {/* Create form */}
            <div className="flex gap-2.5">
              <input
                type="text"
                placeholder="Key label name..."
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
              />
              <button
                onClick={handleCreateKey}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-1.5 rounded-xl cursor-pointer"
              >
                Create Key
              </button>
            </div>

            {/* Keys lists */}
            <div className="space-y-3.5 pt-2">
              {keys.map((k) => (
                <div key={k.id} className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
                  <div className="space-y-1 truncate max-w-[80%]">
                    <span className="font-bold text-slate-800 block truncate">{k.name}</span>
                    <code className="text-[10px] text-indigo-600 font-mono block select-all">{k.key}</code>
                  </div>
                  <button
                    onClick={() => deleteKey(k.id)}
                    className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-600 rounded transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quick SDK info */}
          <div className="bg-slate-900 text-slate-100 p-5 rounded-3xl border border-slate-800 shadow-xl space-y-3">
            <h4 className="font-bold text-xs uppercase text-slate-400 tracking-wider">NodeJS SDK Snippet</h4>
            <pre className="text-[10px] font-mono text-indigo-300 p-3 bg-slate-950 rounded-xl border border-slate-850 overflow-x-auto leading-relaxed">
{`const { QRFusionClient } = require('qrfusion-sdk');
const qrf = new QRFusionClient({ apiKey: 'YOUR_KEY' });

qrf.qr.generate({
  name: 'New Promo Campaign',
  type: 'url',
  destinationUrl: 'https://brand.com/sale'
}).then(res => console.log(res.scannableUrl));`}
            </pre>
          </div>
        </div>

        {/* RIGHT: INTERACTIVE PLAYGROUND */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Code className="w-4.5 h-4.5 text-emerald-500" />
              REST API Terminal Sandbox
            </h3>
            <span className="text-[9px] uppercase font-mono bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold px-2.5 py-1 rounded-full">
              Interactive
            </span>
          </div>

          <div className="space-y-4">
            
            {/* Endpoint select */}
            <div className="grid grid-cols-12 gap-2 bg-slate-50 p-2 rounded-xl border border-slate-150">
              <select
                value={selectedMethod}
                onChange={(e) => setSelectedMethod(e.target.value)}
                className="col-span-3 bg-white font-bold text-xs text-indigo-600 border border-slate-200 p-2 rounded-lg outline-none"
              >
                <option value="POST">POST</option>
              </select>
              <select
                value={selectedEndpoint}
                onChange={(e) => {
                  setSelectedEndpoint(e.target.value);
                  if (e.target.value === "/api/v1/generate") {
                    setRequestBody(JSON.stringify({
                      name: "API Generated Code",
                      type: "url",
                      isDynamic: true,
                      destinationUrl: "https://mybrand.com/target-path"
                    }, null, 2));
                  } else {
                    setRequestBody(JSON.stringify({
                      originalUrl: "https://mybrand.com/target-path",
                      alias: "flyerdeal",
                      title: "API Short Url"
                    }, null, 2));
                  }
                }}
                className="col-span-9 bg-white text-slate-800 font-mono text-xs border border-slate-200 p-2 rounded-lg outline-none"
              >
                <option value="/api/v1/generate">/api/v1/generate (Create styled QR)</option>
                <option value="/api/v1/shorten">/api/v1/shorten (Bitly short link)</option>
              </select>
            </div>

            {/* Request Active credential key select */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase block">Active Auth Key</label>
              <select
                value={activeKey}
                onChange={(e) => setActiveKey(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs outline-none font-mono"
              >
                {keys.map(k => (
                  <option key={k.id} value={k.key}>{k.name} ({k.key.substring(0, 10)}...)</option>
                ))}
                {keys.length === 0 && <option value="">No Active Keys Configured</option>}
              </select>
            </div>

            {/* Body Payload editor */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase block">JSON Body Payload</label>
              <textarea
                rows={5}
                value={requestBody}
                onChange={(e) => setRequestBody(e.target.value)}
                className="w-full bg-slate-900 text-slate-100 font-mono p-3 rounded-xl text-xs focus:outline-none"
              />
            </div>

            {/* Trigger Button */}
            <button
              onClick={executeSandboxCall}
              disabled={executing || !activeKey}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 px-6 rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-white" />
              {executing ? "Sending payload..." : "Run API Sandbox Request"}
            </button>

            {/* Response Console output */}
            {responseOutput && (
              <div className="space-y-1 pt-3">
                <label className="text-[10px] font-bold text-slate-500 uppercase block">Sandbox Response Payload</label>
                <pre className="bg-slate-950 text-emerald-400 font-mono p-4 rounded-xl text-xs overflow-x-auto max-h-56 leading-relaxed">
                  {responseOutput}
                </pre>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
