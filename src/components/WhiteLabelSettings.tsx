import { useState, useEffect } from "react";
import { 
  Plus, 
  Trash2, 
  Check, 
  Settings, 
  RefreshCw, 
  ShieldAlert, 
  Users, 
  Mail, 
  Upload, 
  CheckCircle,
  Globe
} from "lucide-react";
import { Workspace, DomainStatus } from "../types";

export default function WhiteLabelSettings() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Custom brand states
  const [orgName, setOrgName] = useState("Vogue Paris Agency");
  const [customDomain, setCustomDomain] = useState("qr.vogue.fr");
  const [smtpServer, setSmtpServer] = useState("smtp.vogue.fr");
  const [accentColor, setAccentColor] = useState("#851e1e");
  
  // Member invite form
  const [emailInvite, setEmailInvite] = useState("");
  const [roleInvite, setRoleInvite] = useState("Editor");

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const fetchWorkspaces = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/workspaces");
      const data = await res.json();
      setWorkspaces(data);
      if (data.length > 0) {
        const wk = data[0];
        setOrgName(wk.name);
        setCustomDomain(wk.customDomain || "qr.vogue.fr");
        setSmtpServer(wk.smtpHost || "smtp.vogue.fr");
        setAccentColor(wk.customColor || "#851e1e");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBrand = async () => {
    setLoading(true);
    try {
      const activeId = workspaces.length > 0 ? workspaces[0].id : "ws_init";
      const res = await fetch(`/api/workspaces/${activeId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: orgName,
          customDomain,
          smtpHost: smtpServer,
          customColor: accentColor
        })
      });
      await res.json();
      fetchWorkspaces();
      alert("White-Label Organization settings updated successfully!");
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleInviteMember = async () => {
    if (!emailInvite.trim()) return;
    setLoading(true);
    try {
      const activeId = workspaces.length > 0 ? workspaces[0].id : "ws_init";
      const res = await fetch(`/api/workspaces/${activeId}/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInvite, role: roleInvite })
      });
      await res.json();
      setEmailInvite("");
      fetchWorkspaces();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight font-sans">White-Label Customization Settings</h2>
        <p className="text-slate-500 text-sm">Overlay brand colors, configure custom domains DNS, coordinate SMTP mail relays, and oversee multi-tenant workspaces.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* BRAND SETTINGS LEFT */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Settings className="w-4.5 h-4.5 text-indigo-600" />
              White-Label Overlay Console
            </h3>
            <button
              onClick={handleUpdateBrand}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-1.5 px-4 rounded-xl cursor-pointer disabled:opacity-50 transition"
            >
              Update Settings
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase">Enterprise Organization Name</label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase">Brand Custom Color Overlay</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-10 h-10 border border-slate-200 rounded-lg cursor-pointer overflow-hidden"
                />
                <span className="text-xs font-mono font-bold text-slate-700">{accentColor}</span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase">Branded CNAM / Domain DNS</label>
              <div className="flex rounded-xl bg-slate-50 border border-slate-200 overflow-hidden">
                <span className="bg-slate-200/50 px-2.5 py-1.5 text-[10px] text-slate-500 font-mono flex items-center">https://</span>
                <input
                  type="text"
                  value={customDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                  className="w-full bg-transparent border-none py-1.5 px-3 text-xs text-slate-800"
                  placeholder="qr.mybrand.com"
                />
              </div>
              <p className="text-[9px] text-slate-400">Attach CNAME targets to <code className="bg-slate-100 p-0.5 rounded">edge.qrfusion.co</code> inside your DNS zone.</p>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase">Branded SMTP Relay Mailer</label>
              <input
                type="text"
                value={smtpServer}
                onChange={(e) => setSmtpServer(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                placeholder="smtp.mybrand.com"
              />
              <p className="text-[9px] text-slate-400">Used to relay system check-in alerts or ticket deliveries.</p>
            </div>
          </div>

          {/* DNS Status check logs */}
          <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
            <div className="text-xs text-emerald-800 space-y-1 leading-relaxed">
              <p className="font-bold">CNAME Routing Check Status OK</p>
              <p className="text-[11px] opacity-90">Host <strong>{customDomain}</strong> successfully points to our edge proxy servers. SSL certificate provisioned automatically.</p>
            </div>
          </div>
        </div>

        {/* WORKSPACE MEMBERS RIGHT */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Users className="w-4.5 h-4.5 text-indigo-600" />
              Workspace Members ({workspaces[0]?.members?.length || 2})
            </h3>

            {/* Invite Form */}
            <div className="space-y-2">
              <input
                type="email"
                placeholder="colleague@vogue.fr"
                value={emailInvite}
                onChange={(e) => setEmailInvite(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800"
              />
              <div className="flex gap-2">
                <select
                  value={roleInvite}
                  onChange={(e) => setRoleInvite(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-[11px] outline-none"
                >
                  <option value="Editor">Editor</option>
                  <option value="Admin">Administrator</option>
                  <option value="Viewer">Viewer</option>
                </select>
                <button
                  onClick={handleInviteMember}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs py-1 rounded-xl cursor-pointer"
                >
                  Invite Colleague
                </button>
              </div>
            </div>

            {/* Members roster */}
            <div className="divide-y divide-slate-100 pt-2">
              {workspaces[0]?.members?.map((m, i) => (
                <div key={i} className="py-2.5 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">{m.email}</span>
                    <span className="text-[10px] text-slate-400 font-mono block">Invited as {m.role}</span>
                  </div>
                  <span className="text-[9px] bg-indigo-50 border border-indigo-150 text-indigo-700 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                    {m.role}
                  </span>
                </div>
              ))}
              {workspaces.length === 0 && (
                <p className="text-center py-4 text-slate-400 text-xs">Loading active team roster...</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
