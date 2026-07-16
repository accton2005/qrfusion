import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import QRGenerator from "./components/QRGenerator";
import LandingBuilder from "./components/LandingBuilder";
import Shortener from "./components/Shortener";
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import ApiPlayground from "./components/ApiPlayground";
import BarcodeGenerator from "./components/BarcodeGenerator";
import ScannerWidget from "./components/ScannerWidget";
import AssetTracker from "./components/AssetTracker";
import EventTicketing from "./components/EventTicketing";
import WhiteLabelSettings from "./components/WhiteLabelSettings";
import BillingCheckout from "./components/BillingCheckout";
import AiChatAssistant from "./components/AiChatAssistant";
import AuthScreen from "./components/AuthScreen";
import { Workspace, User } from "./types";
import { Sparkles, LogOut, Plus, X, Building2 } from "lucide-react";

// Intercept all outgoing fetch calls to automatically inject active tenant headers & session authorization
const originalFetch = window.fetch;
try {
  Object.defineProperty(window, "fetch", {
    value: async (input: RequestInfo | URL, init?: RequestInit) => {
      const token = localStorage.getItem("qrfusion_token");
      const activeWsId = localStorage.getItem("qrfusion_active_ws_id") || "";
      
      const headers = new Headers(init?.headers || {});
      if (token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      if (activeWsId && !headers.has("X-Workspace-Id")) {
        headers.set("X-Workspace-Id", activeWsId);
      }
      
      return originalFetch(input, {
        ...init,
        headers
      });
    },
    writable: true,
    configurable: true,
    enumerable: true
  });
} catch (e) {
  console.warn("Could not redefine window.fetch with Object.defineProperty, trying direct assignment fallback...", e);
  try {
    (window as any).fetch = async (input: any, init: any) => {
      const token = localStorage.getItem("qrfusion_token");
      const activeWsId = localStorage.getItem("qrfusion_active_ws_id") || "";
      
      const headers = new Headers(init?.headers || {});
      if (token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      if (activeWsId && !headers.has("X-Workspace-Id")) {
        headers.set("X-Workspace-Id", activeWsId);
      }
      
      return originalFetch(input, {
        ...init,
        headers
      });
    };
  } catch (err) {
    console.error("Failed to intercept window.fetch altogether", err);
  }
}

export default function App() {
  const [currentTab, setCurrentTab] = useState("qrs");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Tenant Workspace creation modal state
  const [showWorkspaceModal, setShowWorkspaceModal] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Authenticate on load
  useEffect(() => {
    checkActiveSession();
  }, []);

  const checkActiveSession = async () => {
    const token = localStorage.getItem("qrfusion_token");
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        setWorkspaces(data.workspaces);
        
        // Restore active workspace ID from storage
        const savedWsId = localStorage.getItem("qrfusion_active_ws_id");
        const match = data.workspaces.find((w: any) => w.id === savedWsId);
        
        if (match) {
          setActiveWorkspace(match);
        } else if (data.workspaces.length > 0) {
          setActiveWorkspace(data.workspaces[0]);
          localStorage.setItem("qrfusion_active_ws_id", data.workspaces[0].id);
        }
      } else {
        // Token stale
        handleLogoutLocal();
      }
    } catch (err) {
      console.error("Auth verification failed", err);
    } finally {
      setCheckingAuth(false);
    }
  };

  const handleAuthSuccess = (token: string, user: User, userWorkspaces: Workspace[]) => {
    setCurrentUser(user);
    setWorkspaces(userWorkspaces);
    if (userWorkspaces.length > 0) {
      setActiveWorkspace(userWorkspaces[0]);
      localStorage.setItem("qrfusion_active_ws_id", userWorkspaces[0].id);
    }
  };

  const handleLogoutClick = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (e) {
      // Ignore network errors on logout
    }
    handleLogoutLocal();
  };

  const handleLogoutLocal = () => {
    localStorage.removeItem("qrfusion_token");
    localStorage.removeItem("qrfusion_active_ws_id");
    setCurrentUser(null);
    setWorkspaces([]);
    setActiveWorkspace(null);
  };

  const handleSwitchWorkspace = (id: string) => {
    const selected = workspaces.find(w => w.id === id);
    if (selected) {
      setActiveWorkspace(selected);
      localStorage.setItem("qrfusion_active_ws_id", selected.id);
    }
  };

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName.trim()) return;

    setModalLoading(true);
    setModalError(null);

    try {
      const res = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newWorkspaceName.trim() })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Impossible de créer le tenant workspace.");
      }

      // Add to workspace listing and select it
      const updated = [...workspaces, data];
      setWorkspaces(updated);
      setActiveWorkspace(data);
      localStorage.setItem("qrfusion_active_ws_id", data.id);
      
      setNewWorkspaceName("");
      setShowWorkspaceModal(false);
    } catch (err: any) {
      setModalError(err.message || "Une erreur est survenue.");
    } finally {
      setModalLoading(false);
    }
  };

  const renderActiveView = () => {
    switch (currentTab) {
      case "qrs":
        return <QRGenerator />;
      case "shortlinks":
        return <Shortener />;
      case "landings":
        return <LandingBuilder />;
      case "analytics":
        return <AnalyticsDashboard />;
      case "barcodes":
        return <BarcodeGenerator />;
      case "api-keys":
        return <ApiPlayground />;
      case "scanner":
        return <ScannerWidget />;
      case "assets":
        return <AssetTracker />;
      case "tickets":
        return <EventTicketing />;
      case "whitelabel":
      case "team":
        return <WhiteLabelSettings />;
      case "billing":
        return <BillingCheckout />;
      case "ai_copilot":
        return <AiChatAssistant />;
      default:
        return <QRGenerator />;
    }
  };

  // Loading screen during initial authentication handshake
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100">
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono text-emerald-400 tracking-widest uppercase animate-pulse">
            Vérification de la passerelle QRFusion SaaS...
          </p>
        </div>
      </div>
    );
  }

  // Not logged in -> Show responsive Authentication Page
  if (!currentUser || !activeWorkspace) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-800 antialiased selection:bg-indigo-500 selection:text-white">
      
      {/* Sidebar navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        activeWorkspace={activeWorkspace}
        onSwitchWorkspace={handleSwitchWorkspace}
        workspaces={workspaces}
      />

      {/* Primary Shell Container */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* Global Organization Toolbar Header */}
        <header className="bg-white border-b border-slate-100 h-16 flex items-center justify-between px-6 md:px-8 shrink-0 sticky top-0 z-40 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="text-[10px] uppercase font-mono font-bold tracking-widest bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-150 flex items-center gap-1">
              🏢 {activeWorkspace.name}
            </span>
            <button
              onClick={() => setShowWorkspaceModal(true)}
              className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition flex items-center gap-1 text-[11px] font-bold cursor-pointer"
              title="Ajouter une organisation (SaaS Tenant)"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-500" />
              <span className="hidden sm:inline text-slate-400 font-medium">Nouveau Tenant</span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick AI Trigger button */}
            <button
              onClick={() => setCurrentTab("ai_copilot")}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              AI Assistant
            </button>

            <div className="h-6 w-px bg-slate-200" />

            {/* Profile Avatar and Info with Logout Option */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5">
                {currentUser.avatar ? (
                  <img 
                    src={currentUser.avatar} 
                    alt="User" 
                    className="w-8 h-8 rounded-full border border-slate-200 object-cover" 
                    referrerPolicy="no-referrer" 
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center border border-indigo-500">
                    {currentUser.name.substring(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="hidden md:block text-left">
                  <span className="font-bold text-xs text-slate-900 block leading-tight">{currentUser.name}</span>
                  <span className="text-[9px] text-slate-400 block leading-tight truncate max-w-[120px]">{currentUser.email}</span>
                </div>
              </div>

              {/* Secure Log Out action */}
              <button
                onClick={handleLogoutClick}
                className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                title="Déconnexion sécurisée"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Dynamic page container with scroll - Keyed to force complete tenant remounting for zero memory leakage! */}
        <main 
          key={activeWorkspace.id} 
          className="flex-1 overflow-y-auto p-6 md:p-8 max-w-7xl w-full mx-auto pb-16"
        >
          {renderActiveView()}
        </main>
      </div>

      {/* Creation Modal for a New Organization / Tenant Workspace */}
      {showWorkspaceModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-2 text-slate-800">
                <Building2 className="w-4.5 h-4.5 text-indigo-500" />
                <h3 className="font-extrabold text-sm text-slate-900">Nouveau Tenant SaaS</h3>
              </div>
              <button 
                onClick={() => {
                  setShowWorkspaceModal(false);
                  setModalError(null);
                }}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateWorkspace} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600">
                  {modalError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Nom du Workspace (Organisation)
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="ex: Vogue Paris Branch"
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div className="bg-slate-50 rounded-xl p-3 text-[10px] text-slate-500 leading-relaxed border border-slate-100">
                <p>
                  En créant une nouvelle organisation, vous instanciez un environnement de données isolé et étanche. Les membres du workspace principal n'y auront pas accès à moins d'y être invités.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowWorkspaceModal(false);
                    setModalError(null);
                  }}
                  className="px-4 py-2 border border-slate-200 text-slate-500 font-semibold rounded-xl text-xs hover:bg-slate-50 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={modalLoading || !newWorkspaceName.trim()}
                  className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl text-xs hover:bg-indigo-500 disabled:opacity-50 transition"
                >
                  {modalLoading ? "Création..." : "Instancier le Tenant"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
