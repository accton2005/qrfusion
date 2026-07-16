import { useState, useEffect } from "react";
import { 
  Layers, 
  Plus, 
  Trash2, 
  Eye, 
  Save, 
  RefreshCw, 
  Grid, 
  Utensils, 
  User, 
  FileText, 
  DollarSign, 
  Settings,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Link2
} from "lucide-react";
import { LandingPage, LandingBlock } from "../types";

export default function LandingBuilder() {
  const [landings, setLandings] = useState<LandingPage[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiMagicLoading, setAiMagicLoading] = useState(false);

  // Form states
  const [title, setTitle] = useState("My Brand Promo");
  const [slug, setSlug] = useState("promo-deal");
  const [selectedTheme, setSelectedTheme] = useState("warm");
  const [isPublished, setIsPublished] = useState(true);

  // Blocks inside the active page builder
  const [blocks, setBlocks] = useState<LandingBlock[]>([
    {
      id: "hero_init",
      type: "hero",
      content: {
        title: "Flash Summer Sale 50% Off",
        subtitle: "Exclusive online discount for our premium items. Grab yours now!",
        buttonText: "Claim Discount Code",
        buttonLink: "#coupon"
      }
    }
  ]);

  // Selected existing ID for editing
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchLandings();
  }, []);

  const fetchLandings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/landings");
      const data = await res.json();
      setLandings(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getThemeConfig = () => {
    switch (selectedTheme) {
      case "warm":
        return {
          fontFamily: "serif",
          bgColor: "#fffcf7",
          textColor: "#2e2112",
          accentColor: "#851e1e",
          cardBg: "#ffffff",
          buttonRadius: "rounded-lg"
        };
      case "dark-cyber":
        return {
          fontFamily: "mono",
          bgColor: "#090d16",
          textColor: "#e2e8f0",
          accentColor: "#10b981",
          cardBg: "#111827",
          buttonRadius: "rounded-none"
        };
      case "sleek-tech":
      default:
        return {
          fontFamily: "sans",
          bgColor: "#f8fafc",
          textColor: "#0f172a",
          accentColor: "#4f46e5",
          cardBg: "#ffffff",
          buttonRadius: "rounded-2xl"
        };
    }
  };

  const addBlock = (type: LandingBlock["type"]) => {
    let content = {};
    if (type === "text") {
      content = { title: "Headline Title", body: "Write your body details here." };
    } else if (type === "hero") {
      content = { title: "Awesome Hero Heading", subtitle: "Insert your description subtitle lines.", buttonText: "Click Me", buttonLink: "#" };
    } else if (type === "menu-item") {
      content = {
        items: [
          { name: "Specialty Item One", desc: "Crafted with fresh local ingredients", price: "$10.00" }
        ]
      };
    } else if (type === "contact") {
      content = { title: "Get in Touch", phone: "+1 (555) 012-3456", address: "123 Main St, New York" };
    }

    setBlocks([...blocks, { id: `block_${Date.now()}`, type, content }]);
  };

  const removeBlock = (id: string) => {
    setBlocks(blocks.filter(b => b.id !== id));
  };

  const updateBlockContent = (id: string, newContent: any) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, content: newContent } : b));
  };

  const handleSaveLanding = async () => {
    setLoading(true);
    const payload = {
      title,
      slug,
      blocks,
      theme: getThemeConfig(),
      isPublished
    };

    try {
      const url = editingId ? `/api/landings/${editingId}` : "/api/landings";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      await res.json();
      fetchLandings();
      setEditingId(null);
      setBlocks([]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const triggerAiGenerativeLanding = async () => {
    setAiMagicLoading(true);
    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Generate a gorgeous content block for a landing page titled "${title}". Return structured content for a "hero" block and a "text" block in an elegant format. Keep response concise, focusing purely on beautiful copy text.`,
          contextType: "copymagic"
        })
      });
      const data = await res.json();
      if (data && data.text) {
        // Append generated block
        setBlocks([
          ...blocks,
          {
            id: `block_ai_${Date.now()}`,
            type: "text",
            content: {
              title: `AI Brand Slogan For ${title}`,
              body: data.text
            }
          }
        ]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiMagicLoading(false);
    }
  };

  const selectForEdit = (lp: LandingPage) => {
    setEditingId(lp.id);
    setTitle(lp.title);
    setSlug(lp.slug);
    setBlocks(lp.blocks);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Landing & Bio-Links Builder</h2>
          <p className="text-slate-500 text-sm">Design modular digital business card hubs, restaurant menus and mobile-first promotional websites.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* BUILDER SIDEBAR: ADD BLOCKS */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Layers className="w-4.5 h-4.5 text-indigo-600" />
              Page Block Architect
            </h3>
            <button
              onClick={triggerAiGenerativeLanding}
              disabled={aiMagicLoading}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold text-[10px] px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {aiMagicLoading ? <RefreshCw className="w-3 animate-spin" /> : <Sparkles className="w-3 text-amber-500" />}
              AI Copywriter Block
            </button>
          </div>

          {/* Core Fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase">Page Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2.5 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase">Custom Slug Path</label>
              <div className="flex rounded-lg bg-slate-50 border border-slate-200 overflow-hidden">
                <span className="bg-slate-200/50 px-2.5 py-1.5 text-[10px] text-slate-500 font-mono flex items-center">/l/</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full bg-transparent border-none py-1 px-2 text-xs text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase">Theme Preset</label>
              <select
                value={selectedTheme}
                onChange={(e) => setSelectedTheme(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2.5 text-xs text-slate-800 outline-none"
              >
                <option value="sleek-tech">Sleek Tech Modern (Sans)</option>
                <option value="warm">La Piazza Italian (Serif)</option>
                <option value="dark-cyber">Cyber Retro Neon (Mono)</option>
              </select>
            </div>
          </div>

          {/* Add Block Toolbar */}
          <div className="space-y-2 pt-2">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Append Sections</h4>
            <div className="flex gap-2 flex-wrap">
              {[
                { id: "hero", label: "Hero Banner", icon: Grid },
                { id: "text", label: "Text Block", icon: FileText },
                { id: "menu-item", label: "Item Catalog / Pricing", icon: Utensils },
                { id: "contact", label: "Contact Details", icon: User }
              ].map((btn) => {
                const Icon = btn.icon;
                return (
                  <button
                    key={btn.id}
                    onClick={() => addBlock(btn.id as any)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 text-slate-700 text-xs font-semibold rounded-lg transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-indigo-500" />
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Draggable/Editable Stack list */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Page Layout Stack ({blocks.length} Blocks)</h4>

            {blocks.map((block, index) => (
              <div 
                key={block.id}
                className="bg-slate-50 rounded-xl p-4 border border-slate-200 relative group transition-all duration-200 hover:border-indigo-200"
              >
                <div className="absolute right-3 top-3 flex items-center gap-2">
                  <button
                    onClick={() => removeBlock(block.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-white border border-transparent hover:border-rose-100"
                    title="Remove Block"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="text-[9px] font-black uppercase bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md">
                  {block.type.toUpperCase()} BLOCK
                </span>

                {/* Individual block editors */}
                <div className="mt-3 space-y-3">
                  {block.type === "hero" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">Heading Title</label>
                        <input
                          type="text"
                          value={block.content.title || ""}
                          onChange={(e) => updateBlockContent(block.id, { ...block.content, title: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">CTA Label</label>
                        <input
                          type="text"
                          value={block.content.buttonText || ""}
                          onChange={(e) => updateBlockContent(block.id, { ...block.content, buttonText: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        />
                      </div>
                      <div className="md:col-span-2 space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">Subtitle Copy</label>
                        <input
                          type="text"
                          value={block.content.subtitle || ""}
                          onChange={(e) => updateBlockContent(block.id, { ...block.content, subtitle: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {block.type === "text" && (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">Headline</label>
                        <input
                          type="text"
                          value={block.content.title || ""}
                          onChange={(e) => updateBlockContent(block.id, { ...block.content, title: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">Paragraph Content</label>
                        <textarea
                          rows={3}
                          value={block.content.body || ""}
                          onChange={(e) => updateBlockContent(block.id, { ...block.content, body: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded p-2 text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {block.type === "menu-item" && (
                    <div className="space-y-3">
                      <label className="text-[10px] font-bold text-slate-500">Catalog Pricing Rows</label>
                      {block.content.items?.map((it: any, itemIndex: number) => (
                        <div key={itemIndex} className="grid grid-cols-12 gap-2">
                          <input
                            type="text"
                            placeholder="Specialty item"
                            value={it.name}
                            onChange={(e) => {
                              const updatedItems = [...block.content.items];
                              updatedItems[itemIndex].name = e.target.value;
                              updateBlockContent(block.id, { items: updatedItems });
                            }}
                            className="col-span-6 bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Price"
                            value={it.price}
                            onChange={(e) => {
                              const updatedItems = [...block.content.items];
                              updatedItems[itemIndex].price = e.target.value;
                              updateBlockContent(block.id, { items: updatedItems });
                            }}
                            className="col-span-2 bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Brief details"
                            value={it.desc}
                            onChange={(e) => {
                              const updatedItems = [...block.content.items];
                              updatedItems[itemIndex].desc = e.target.value;
                              updateBlockContent(block.id, { items: updatedItems });
                            }}
                            className="col-span-4 bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                          />
                        </div>
                      ))}
                      <button
                        onClick={() => {
                          const updatedItems = [...(block.content.items || [])];
                          updatedItems.push({ name: "New specialty", desc: "Description here", price: "$5.00" });
                          updateBlockContent(block.id, { items: updatedItems });
                        }}
                        className="text-[10px] font-bold text-indigo-600 flex items-center gap-1 hover:underline"
                      >
                        <Plus className="w-3.5 h-3.5" /> Append Item
                      </button>
                    </div>
                  )}

                  {block.type === "contact" && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">Call Title</label>
                        <input
                          type="text"
                          value={block.content.title || ""}
                          onChange={(e) => updateBlockContent(block.id, { ...block.content, title: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">Contact Number</label>
                        <input
                          type="text"
                          value={block.content.phone || ""}
                          onChange={(e) => updateBlockContent(block.id, { ...block.content, phone: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">Open Hours / Info</label>
                        <input
                          type="text"
                          value={block.content.hours || ""}
                          onChange={(e) => updateBlockContent(block.id, { ...block.content, hours: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              onClick={handleSaveLanding}
              disabled={blocks.length === 0}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 px-6 rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              Publish Dynamic Landing Page
            </button>
          </div>
        </div>

        {/* DYNAMIC LIVE TEMPLATE PREVIEW RIGHT */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 text-slate-100 rounded-3xl p-5 border border-slate-800 shadow-xl space-y-4">
            <span className="text-[10px] uppercase font-mono bg-indigo-600/30 border border-indigo-500/20 text-emerald-300 font-bold px-2.5 py-1 rounded-full block text-center">
              Mobile Preview Screen
            </span>

            {/* Simulated Smartphone viewport wrapper */}
            <div className="bg-white text-slate-800 rounded-2xl h-96 overflow-y-auto p-4 border-4 border-slate-750 relative scrollbar-none shadow-inner">
              <div className="text-center font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4 text-xs">
                📱 {title}
              </div>

              {/* Draw blocks dynamically */}
              <div className="space-y-4 text-xs">
                {blocks.map((b) => (
                  <div key={b.id} className="p-2.5 bg-slate-50 border border-slate-150 rounded-lg">
                    <span className="text-[8px] uppercase font-bold text-indigo-600 tracking-wider">
                      {b.type}
                    </span>
                    <h5 className="font-bold text-slate-900 mt-1">{b.content?.title || b.content?.name || "Placeholder Block"}</h5>
                    <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-3">{b.content?.subtitle || b.content?.body || ""}</p>
                  </div>
                ))}
                {blocks.length === 0 && (
                  <p className="text-slate-400 text-center py-12">No layout blocks appended yet.</p>
                )}
              </div>
            </div>
            <p className="text-[10px] text-slate-400 text-center">
              A real public dynamic URL is generated on our Cloud infrastructure upon publishing.
            </p>
          </div>
        </div>

      </div>

      {/* LIVE PAGES REGISTRY */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 space-y-6">
        <div>
          <h3 className="font-bold text-slate-900 text-base">Active Site Registry</h3>
          <p className="text-xs text-slate-500">Live modular campaigns and restaurant catalogs managed in this workspace.</p>
        </div>

        {landings.length === 0 ? (
          <p className="text-center py-8 text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            No custom websites published yet. Use the block editor above!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {landings.map((lp) => (
              <div 
                key={lp.id}
                className="bg-slate-50 p-4 rounded-2xl border border-slate-150 flex flex-col justify-between hover:border-indigo-200 transition"
              >
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-md border border-emerald-200">
                      LIVE WEBSITE
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-700">Views: {lp.views}</span>
                  </div>
                  <h4 className="font-bold text-xs text-slate-900">{lp.title}</h4>
                  <p className="text-[10px] text-slate-500 font-mono">Slug: /l/{lp.slug}</p>
                </div>

                <div className="flex gap-2.5 pt-3 mt-4 border-t border-slate-250/50 justify-end">
                  <a
                    href={`/l/${lp.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg flex items-center gap-1 transition"
                  >
                    <Eye className="w-3.5 h-3.5" /> Visit Page
                  </a>
                  <button
                    onClick={() => selectForEdit(lp)}
                    className="text-[10px] font-bold text-slate-600 hover:bg-slate-150 px-3 py-1.5 rounded-lg transition cursor-pointer"
                  >
                    Modify Stack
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
