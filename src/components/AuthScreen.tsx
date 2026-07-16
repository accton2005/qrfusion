import React, { useState } from "react";
import { 
  QrCode, 
  Lock, 
  Mail, 
  User, 
  Building2, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  UserCheck 
} from "lucide-react";

interface AuthScreenProps {
  onAuthSuccess: (token: string, user: any, workspaces: any[]) => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  // UX States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Simple validation
  const validateForm = () => {
    if (!email || !email.includes("@")) {
      setError("Veuillez saisir une adresse email valide.");
      return false;
    }
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return false;
    }
    if (mode === "signup") {
      if (!name) {
        setError("Veuillez saisir votre nom complet.");
        return false;
      }
      if (!companyName) {
        setError("Veuillez spécifier le nom de votre organisation.");
        return false;
      }
    }
    setError(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError(null);
    setSuccess(null);

    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
    const payload = mode === "login" 
      ? { email, password } 
      : { email, password, name, companyName };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Une erreur s'est produite lors de l'authentification.");
      }

      setSuccess(mode === "login" ? "Connexion réussie !" : "Compte SaaS créé avec succès ! Initialisation du tenant...");
      
      // Store token in localStorage
      localStorage.setItem("qrfusion_token", data.token);

      // Delay slightly for visual feedback
      setTimeout(() => {
        onAuthSuccess(data.token, data.user, data.workspaces);
      }, 800);

    } catch (err: any) {
      setError(err.message || "Impossible de se connecter. Veuillez vérifier vos accès.");
    } finally {
      setLoading(false);
    }
  };

  // Helper to prefill demo developer or architect credentials
  const handlePrefillDemo = () => {
    setEmail("j.elqelai@gmail.com");
    setPassword("Architect123!");
    setMode("login");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col md:flex-row text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Visual Product Feature Column (Left side) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-950 via-slate-900 to-emerald-950 p-12 flex-col justify-between relative overflow-hidden border-r border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />

        {/* Logo and Brand Header */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 bg-gradient-to-tr from-emerald-400 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <QrCode className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-emerald-400 to-indigo-300 bg-clip-text text-transparent">
              QRFusion SaaS
            </h1>
            <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-400">
              Multi-Tenant Gateway v2.5
            </span>
          </div>
        </div>

        {/* Marketing Feature highlights */}
        <div className="my-auto space-y-8 relative z-10 max-w-lg">
          <div className="space-y-3">
            <span className="text-xs font-mono uppercase bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-3 py-1 rounded-full font-bold">
              ⚡ SaaS Multi-Tenant natif
            </span>
            <h2 className="text-4xl font-extrabold text-white tracking-tight leading-tight">
              Gérez vos codes QR, liens courts et tickets en équipe.
            </h2>
          </div>

          <div className="space-y-5 text-slate-300">
            <div className="flex gap-4 items-start">
              <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">Isolation totale des données</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Chaque organisation possède son propre tenant (workspace) hermétique, sécurisé par chiffrement de bout en bout et jetons d'authentification uniques.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <Building2 className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">Création et commutation de Tenants</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Basculez instantanément d'une organisation à une autre depuis la barre latérale. Idéal pour les agences, franchises et grands groupes.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">Membres et rôles fins</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Invitez vos collaborateurs (Sarah Connor, Alex Mercer) avec des rôles précis (Owner, Administrator, Editor, Viewer).
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footnote */}
        <p className="text-[11px] text-slate-500 font-mono relative z-10">
          Système d'authentification robuste conforme aux normes de sécurité OWASP.
        </p>
      </div>

      {/* Auth Form Column (Right side) */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-12 bg-slate-950 relative">
        <div className="w-full max-w-md space-y-8 relative z-10">
          
          {/* Logo only visible on mobile */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-tr from-emerald-400 to-indigo-600 rounded-lg flex items-center justify-center">
              <QrCode className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-emerald-400 to-indigo-300 bg-clip-text text-transparent">
              QRFusion SaaS
            </span>
          </div>

          {/* Form Header */}
          <div className="text-center lg:text-left space-y-2">
            <h3 className="text-2xl font-black text-white tracking-tight">
              {mode === "login" ? "Connexion Workspace" : "Créer un compte SaaS"}
            </h3>
            <p className="text-xs text-slate-400">
              {mode === "login" 
                ? "Renseignez vos accès pour charger votre organisation sécurisée." 
                : "Rejoignez QRFusion et configurez votre premier tenant d'entreprise."}
            </p>
          </div>

          {/* Messages Feedbacks */}
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-2 text-xs text-rose-400 leading-relaxed animate-shake">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start gap-2 text-xs text-emerald-400 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* Auth form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {mode === "signup" && (
              <>
                {/* Full Name field */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Votre nom complet
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                      <User className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Sarah Connor"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    />
                  </div>
                </div>

                {/* Tenant / Organization Company Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Nom de votre Entreprise / Tenant
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                      <Building2 className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="La Piazza Group ou Vogue Paris"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    />
                  </div>
                  <p className="text-[9px] text-slate-500">Cela servira d'identifiant pour votre premier espace multi-tenant isolé.</p>
                </div>
              </>
            )}

            {/* Email Address field */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Adresse Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="j.elqelai@gmail.com"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                />
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Mot de passe
                </label>
                {mode === "login" && (
                  <button 
                    type="button"
                    onClick={() => alert("Pour cette démo SaaS, vous pouvez vous inscrire gratuitement ou utiliser le bouton pré-remplir ci-dessous !")}
                    className="text-[10px] text-indigo-400 hover:underline hover:text-indigo-300"
                  >
                    Mot de passe oublié ?
                  </button>
                )}
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-200 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Password Strength Meter (only on Sign Up) */}
            {mode === "signup" && password && (
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[9px] text-slate-400">
                  <span>Sécurité du mot de passe :</span>
                  <span className={password.length >= 8 ? "text-emerald-400 font-bold" : "text-amber-400"}>
                    {password.length >= 8 ? "Sécurisé" : "Faible (Recommandé: >= 8)"}
                  </span>
                </div>
                <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${password.length >= 8 ? "w-full bg-emerald-500" : "w-1/2 bg-amber-500"}`} 
                  />
                </div>
              </div>
            )}

            {/* Action button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-indigo-600/10 mt-6"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>{mode === "login" ? "Se connecter au Dashboard" : "Créer mon Espace SaaS"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Toggle login / signup */}
          <div className="text-center">
            <button
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setError(null);
                setSuccess(null);
              }}
              className="text-xs text-slate-400 hover:text-white transition"
            >
              {mode === "login" 
                ? "Pas encore de compte ? S'inscrire gratuitement" 
                : "Vous avez déjà un compte ? Se connecter"}
            </button>
          </div>

          <div className="h-px bg-slate-800 my-4" />

          {/* Demo helper */}
          <div className="bg-indigo-950/40 border border-indigo-900/40 rounded-2xl p-4 text-center space-y-2.5">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-indigo-300">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <span>Accès Démo Architecte</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Pour une évaluation immédiate avec des données pré-peuplées, cliquez sur le bouton ci-dessous pour utiliser le compte de démonstration.
            </p>
            <button
              type="button"
              onClick={handlePrefillDemo}
              className="inline-flex items-center gap-1.5 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/30 text-indigo-200 font-bold text-[10px] px-3.5 py-1.5 rounded-xl transition cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              Pré-remplir les accès démo
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}
