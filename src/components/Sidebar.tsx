import { useState } from "react";
import { 
  QrCode, 
  Link2, 
  Layers, 
  BarChart3, 
  Terminal, 
  Settings, 
  CreditCard, 
  Users, 
  Sparkles, 
  Barcode, 
  Camera, 
  Package, 
  Ticket,
  ChevronLeft,
  ChevronRight,
  Globe,
  Bell
} from "lucide-react";
import { Workspace } from "../types";

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  activeWorkspace: Workspace;
  onSwitchWorkspace: (id: string) => void;
  workspaces: Workspace[];
}

export default function Sidebar({ 
  currentTab, 
  setCurrentTab, 
  activeWorkspace, 
  onSwitchWorkspace, 
  workspaces 
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { id: "qrs", label: "QR Codes", icon: QrCode, category: "Core Suite" },
    { id: "shortlinks", label: "URL Shortener", icon: Link2, category: "Core Suite" },
    { id: "landings", label: "Landing Pages", icon: Layers, category: "Core Suite" },
    { id: "barcodes", label: "Barcodes", icon: Barcode, category: "Core Suite" },
    
    { id: "analytics", label: "Analytics BI", icon: BarChart3, category: "Intelligence" },
    { id: "api-keys", label: "API Sandbox", icon: Terminal, category: "Intelligence" },
    
    { id: "scanner", label: "Live Scanner", icon: Camera, category: "Enterprise Solutions" },
    { id: "assets", label: "Asset Tracking", icon: Package, category: "Enterprise Solutions" },
    { id: "tickets", label: "Event Passes", icon: Ticket, category: "Enterprise Solutions" },
    
    { id: "whitelabel", label: "White Label", icon: Globe, category: "Administration" },
    { id: "billing", label: "Subscriptions", icon: CreditCard, category: "Administration" },
    { id: "team", label: "Organization", icon: Users, category: "Administration" },
  ];

  const categories = ["Core Suite", "Intelligence", "Enterprise Solutions", "Administration"];

  return (
    <aside 
      className={`bg-slate-900 text-slate-100 flex flex-col h-screen transition-all duration-300 border-r border-slate-800 relative select-none ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="p-5 flex items-center justify-between border-b border-slate-800">
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-emerald-400 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <QrCode className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-emerald-400 to-indigo-300 bg-clip-text text-transparent">
                QRFusion
              </h1>
              <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-400">
                SaaS v2.5
              </span>
            </div>
          </div>
        ) : (
          <div className="w-10 h-10 bg-gradient-to-tr from-emerald-400 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg mx-auto">
            <QrCode className="w-5 h-5 text-white" />
          </div>
        )}

        {/* Collapse toggle button */}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-7 bg-slate-800 hover:bg-slate-700 text-slate-200 p-1.5 rounded-full border border-slate-700 shadow-md cursor-pointer transition z-50"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Tenant / Workspace Selector */}
      <div className="p-4 border-b border-slate-800 bg-slate-950/40">
        {!collapsed ? (
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Active Workspace
            </label>
            <select
              value={activeWorkspace.id}
              onChange={(e) => onSwitchWorkspace(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg py-1.5 px-2.5 text-xs text-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {workspaces.map((work) => (
                <option key={work.id} value={work.id}>
                  🏢 {work.name} ({work.plan.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="text-center font-bold text-slate-500 text-xs">
            🏢
          </div>
        )}
      </div>

      {/* Navigation Menu */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
        {categories.map((cat) => {
          const items = menuItems.filter((i) => i.category === cat);
          return (
            <div key={cat} className="space-y-1">
              {!collapsed && (
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 px-3 mb-2">
                  {cat}
                </h3>
              )}
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentTab(item.id)}
                    className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer group ${
                      isActive 
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10" 
                        : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
                    }`}
                    title={item.label}
                  >
                    <Icon className={`w-4.5 h-4.5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? "text-emerald-300" : "text-slate-400 group-hover:text-slate-200"
                    }`} />
                    {!collapsed && (
                      <span className="truncate flex-1 text-left">{item.label}</span>
                    )}
                    {!collapsed && item.id === "analytics" && (
                      <span className="bg-emerald-500/20 text-emerald-400 text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider scale-90">
                        BI
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Workspace Plan Footer Card */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20">
        {!collapsed ? (
          <div className="bg-gradient-to-br from-indigo-950 to-slate-900 p-3 rounded-xl border border-indigo-900/40 relative overflow-hidden">
            <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-10">
              <Sparkles className="w-16 h-16 text-indigo-400" />
            </div>
            <div className="flex items-center gap-2 mb-1.5">
              <Sparkles className="w-4 h-4 text-emerald-400 animate-spin-slow" />
              <h4 className="text-xs font-bold text-slate-200">QRFusion Enterprise</h4>
            </div>
            <p className="text-[10px] text-slate-400 mb-2.5">
              Unlock Whitelabel, Multi-tenant and AI QR generator with Gemini.
            </p>
            <button 
              onClick={() => setCurrentTab("billing")}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[10px] py-1.5 rounded-lg transition"
            >
              Manage Billing
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setCurrentTab("billing")}
            className="w-10 h-10 bg-indigo-900/40 hover:bg-indigo-800/60 rounded-xl flex items-center justify-center text-indigo-300 mx-auto border border-indigo-700/30 transition"
            title="Upgrade Workspace"
          >
            <Sparkles className="w-4.5 h-4.5 text-emerald-400" />
          </button>
        )}
      </div>
    </aside>
  );
}
