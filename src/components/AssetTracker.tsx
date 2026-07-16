import { useState, useEffect } from "react";
import { 
  Plus, 
  Trash2, 
  Tag, 
  MapPin, 
  Search, 
  Printer, 
  FileSpreadsheet, 
  RefreshCw,
  Box,
  Layers
} from "lucide-react";
import { AssetTrackerItem } from "../types";

export default function AssetTracker() {
  const [assets, setAssets] = useState<AssetTrackerItem[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Create state
  const [name, setName] = useState("Corporate MacBook Pro M3");
  const [sku, setSku] = useState("SKU-MAC-2026-09");
  const [location, setLocation] = useState("Paris HQ - Floor 3");
  const [assignedTo, setAssignedTo] = useState("Software Architect Team");

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/assets");
      const data = await res.json();
      setAssets(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAsset = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, sku, location, assignedTo })
      });
      await res.json();
      setName("");
      setSku("");
      setLocation("");
      setAssignedTo("");
      fetchAssets();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const deleteAsset = async (id: string) => {
    try {
      await fetch(`/api/assets/${id}`, { method: "DELETE" });
      fetchAssets();
    } catch (e) {
      console.error(e);
    }
  };

  const triggerLabelPrint = (asset: AssetTrackerItem) => {
    alert(`Initiating industrial print dialog for Label SKU ID: ${asset.sku}. Readying thermal spooler...`);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight font-sans">Physical Asset Tracking (B2B Industrial)</h2>
        <p className="text-slate-500 text-sm">Assign vector labels, catalog hardware inventaries, print thermal tag lists, and oversee floor coordinates.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* ADD ASSET FORM LEFT */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Box className="w-4.5 h-4.5 text-indigo-600" />
            Enroll Asset Inventory
          </h3>

          <div className="space-y-3.5 text-xs text-slate-700">
            <div className="space-y-1">
              <label className="font-bold uppercase text-[10px] text-slate-500">Asset Label Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none"
                placeholder="Enterprise MacBook M3"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold uppercase text-[10px] text-slate-500">SKU / Serial Tag Code</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none"
                placeholder="SKU-MAC-100"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold uppercase text-[10px] text-slate-500">Office / Storage Coordinates</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none"
                placeholder="HQ Office Paris Floor 3"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold uppercase text-[10px] text-slate-500">Assigned Team / Host</label>
              <input
                type="text"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none"
                placeholder="DevOps / SysAdmin"
              />
            </div>

            <button
              onClick={handleCreateAsset}
              disabled={loading || !name.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Enroll Item Serial
            </button>
          </div>
        </div>

        {/* INVENTORY REGISTER RIGHT */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Active Assets Registry</h3>
              <p className="text-xs text-slate-500">Hardware inventories encoded with physical trackable barcodes.</p>
            </div>
            <button
              onClick={fetchAssets}
              className="p-2 hover:bg-slate-50 text-slate-500 rounded-lg cursor-pointer transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {assets.length === 0 ? (
            <p className="text-center py-12 text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              No industrial assets enrolled yet in this company profile. Enroll items using the left form panel!
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assets.map((ast) => (
                <div 
                  key={ast.id}
                  className="bg-slate-50 p-4 rounded-2xl border border-slate-150 space-y-3 relative group hover:border-indigo-200 transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5">
                      <h4 className="font-bold text-xs text-slate-900">{ast.name}</h4>
                      <code className="text-[10px] text-indigo-600 font-mono font-bold block">{ast.sku}</code>
                    </div>
                    <button
                      onClick={() => deleteAsset(ast.id)}
                      className="p-1 hover:bg-rose-50 rounded text-rose-500 hover:text-rose-600 cursor-pointer transition opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-600 font-medium">
                    <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-lg border border-slate-100">
                      <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span className="truncate">{ast.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-lg border border-slate-100">
                      <Tag className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="truncate">{ast.assignedTo}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2.5 border-t border-slate-200/60">
                    <span className="text-[9px] bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded-md font-bold font-mono">
                      LABEL ENCODED
                    </span>
                    <button
                      onClick={() => triggerLabelPrint(ast)}
                      className="text-[10px] font-bold text-indigo-600 hover:bg-indigo-50 px-2.5 py-1 rounded-lg transition flex items-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Thermal Print
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
