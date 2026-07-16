import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import crypto from "crypto";
import { 
  QRCodeItem, 
  ShortLink, 
  LandingPage, 
  BioLink, 
  AnalyticsScan, 
  Workspace, 
  WorkspaceMember, 
  APIKey,
  AssetTracked,
  EventTicket,
  QRCodeType
} from "./src/types.js";

// Load environment variables
dotenv.config();

// Initialize Gemini SDK with telemetry header
const ai = process.env.GEMINI_API_KEY 
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    })
  : null;

interface UserDB {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
  avatar?: string;
}

interface Session {
  token: string;
  userId: string;
  expiresAt: number;
}

// Hash password with salt using PBKDF2
function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return { hash, salt };
}

// Verify password against salt and hash
function verifyPassword(password: string, salt: string, hash: string): boolean {
  const verifyHash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return verifyHash === hash;
}

// Mock database in-memory
const dataStore = {
  users: [] as UserDB[],
  sessions: [] as Session[],
  workspaces: [] as Workspace[],
  members: [] as WorkspaceMember[],
  qrCodes: [] as QRCodeItem[],
  shortLinks: [] as ShortLink[],
  landingPages: [] as LandingPage[],
  bioLinks: [] as BioLink[],
  analytics: [] as AnalyticsScan[],
  apiKeys: [] as APIKey[],
  assets: [] as AssetTracked[],
  tickets: [] as EventTicket[]
};

// Seed the default secure user (Architect)
const defaultUserPwdObj = hashPassword("Architect123!");
dataStore.users.push({
  id: "usr_j_elqelai",
  name: "Software Architect",
  email: "j.elqelai@gmail.com",
  passwordHash: defaultUserPwdObj.hash,
  salt: defaultUserPwdObj.salt,
  createdAt: new Date().toISOString(),
  avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"
});

// Populate initial workspace and user data
const DEFAULT_WORKSPACE_ID = "work_default";
dataStore.workspaces.push({
  id: DEFAULT_WORKSPACE_ID,
  name: "Vogue Paris Agency",
  slug: "vogue-paris-agency",
  whiteLabel: {
    customDomain: "qr.vogue.fr",
    domainStatus: "active",
    brandColor: "#851e1e",
    companyName: "Vogue Paris Agency",
    customSMTP: false
  },
  plan: "enterprise",
  createdAt: new Date().toISOString()
});

dataStore.members.push(
  { id: "mem_1", workspaceId: DEFAULT_WORKSPACE_ID, name: "Software Architect", email: "j.elqelai@gmail.com", role: "owner", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80" },
  { id: "mem_2", workspaceId: DEFAULT_WORKSPACE_ID, name: "Alex Mercer", email: "alex@qrfusion.co", role: "admin", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80" },
  { id: "mem_3", workspaceId: DEFAULT_WORKSPACE_ID, name: "Mia Wong", email: "mia@qrfusion.co", role: "editor", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80" }
);

dataStore.apiKeys.push({
  id: "key_1",
  name: "Production API Key",
  key: "qrf_live_83ba9c04df1a2e41",
  workspaceId: DEFAULT_WORKSPACE_ID,
  createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  lastUsedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
});

// Create beautiful initial data
const initDummyData = () => {
  // Pre-populate some QR Codes
  const qr1: QRCodeItem = {
    id: "qr_menu",
    name: "La Piazza Menu",
    type: QRCodeType.RESTAURANT,
    workspaceId: DEFAULT_WORKSPACE_ID,
    isDynamic: true,
    destinationUrl: "/l/piazza-menu",
    staticContent: "La Piazza Italian Restaurant Digital Menu",
    shortUrlId: "link_menu",
    design: {
      dotsColor: "#851e1e",
      dotsStyle: "classy",
      eyesColor: "#22421b",
      eyesStyle: "leaf",
      bgColor: "#fffcf7",
      bgGradientType: "none",
      logoSize: 0.18,
      logoMargin: true,
      frameStyle: "sticker",
      frameText: "SCAN FOR MENU",
      frameColor: "#851e1e",
      frameTextColor: "#ffffff",
      isCustomEyeColor: true,
      eyesOuterColor: "#22421b",
      eyesInnerColor: "#851e1e",
      errorCorrectionLevel: "H"
    },
    scanCount: 148,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    isActive: true
  };

  const qr2: QRCodeItem = {
    id: "qr_feedback",
    name: "Customer Feedback Form",
    type: QRCodeType.URL,
    workspaceId: DEFAULT_WORKSPACE_ID,
    isDynamic: true,
    destinationUrl: "https://forms.google.com/mock-feedback",
    staticContent: "https://forms.google.com/mock-feedback",
    shortUrlId: "link_feedback",
    design: {
      dotsColor: "#4f46e5",
      dotsStyle: "rounded",
      eyesColor: "#4f46e5",
      eyesStyle: "rounded",
      bgColor: "#ffffff",
      bgGradientType: "linear",
      bgGradientStart: "#ffffff",
      bgGradientEnd: "#e0e7ff",
      logoSize: 0.15,
      logoMargin: true,
      frameStyle: "bubble",
      frameText: "RATE US",
      frameColor: "#4f46e5",
      frameTextColor: "#ffffff",
      isCustomEyeColor: false,
      errorCorrectionLevel: "M"
    },
    scanCount: 94,
    createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    isActive: true
  };

  const qr3: QRCodeItem = {
    id: "qr_wifi",
    name: "HQ Guest WiFi",
    type: QRCodeType.WIFI,
    workspaceId: DEFAULT_WORKSPACE_ID,
    isDynamic: false,
    destinationUrl: "",
    staticContent: "WIFI:S:QRFusion HQ;T:WPA;P:SuperSecretPass123;;",
    design: {
      dotsColor: "#1e293b",
      dotsStyle: "square",
      eyesColor: "#1e293b",
      eyesStyle: "square",
      bgColor: "#ffffff",
      bgGradientType: "none",
      logoSize: 0.15,
      logoMargin: false,
      frameStyle: "none",
      isCustomEyeColor: false,
      errorCorrectionLevel: "M"
    },
    scanCount: 32,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    isActive: true
  };

  dataStore.qrCodes.push(qr1, qr2, qr3);

  // Short Links
  dataStore.shortLinks.push(
    {
      id: "link_menu",
      alias: "piazza-menu",
      originalUrl: "/l/piazza-menu",
      workspaceId: DEFAULT_WORKSPACE_ID,
      title: "La Piazza Menu Redirect",
      clicks: 148,
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "link_feedback",
      alias: "feedback",
      originalUrl: "https://forms.google.com/mock-feedback",
      workspaceId: DEFAULT_WORKSPACE_ID,
      title: "Feedback Form Short Link",
      clicks: 94,
      createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "link_discount",
      alias: "summer50",
      originalUrl: "https://mybrand.com/promo/summer-50-off",
      workspaceId: DEFAULT_WORKSPACE_ID,
      title: "Summer Promo Campaign",
      clicks: 215,
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      utmSource: "qr_flyer",
      utmMedium: "print",
      utmCampaign: "summer_sale"
    }
  );

  // Landing pages
  dataStore.landingPages.push({
    id: "piazza-menu",
    title: "La Piazza Italian Restaurant Menu",
    slug: "piazza-menu",
    workspaceId: DEFAULT_WORKSPACE_ID,
    blocks: [
      {
        id: "block_1",
        type: "hero",
        content: {
          title: "Benvenuti a La Piazza",
          subtitle: "Genuine Italian Flavors crafted with love & fresh ingredients",
          image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
          buttonText: "Explore Culinary Selection",
          buttonLink: "#menu"
        }
      },
      {
        id: "block_2",
        type: "text",
        content: {
          title: "Our Story",
          body: "Since 1984, our family has brought the taste of Rome to your neighborhood. Every pasta strand, every tomato base, and every pizza dough is hand-crafted and woodfired to golden crisp perfection."
        }
      },
      {
        id: "block_3",
        type: "menu-item",
        content: {
          items: [
            { name: "Woodfired Margherita Pizza", desc: "San Marzano tomatoes, fresh buffalo mozzarella, fresh basil, extra virgin olive oil", price: "$14.50" },
            { name: "Truffle Tagliolini", desc: "Hand-rolled egg pasta, shaved black truffle, aged parmigiano-reggiano cream, wild mushrooms", price: "$22.00" },
            { name: "Classic Roman Carbonara", desc: "Spaghetti, crispy guanciale, pecorino romano DOP, farm-fresh egg yolks, cracked black pepper", price: "$18.50" }
          ]
        }
      },
      {
        id: "block_4",
        type: "contact",
        content: {
          title: "Book your table",
          phone: "+1 (555) 432-8899",
          address: "410 Via Roma Ave, San Francisco, CA",
          hours: "Mon-Sun: 12:00 PM - 10:30 PM"
        }
      }
    ],
    theme: {
      fontFamily: "serif",
      bgColor: "#fffcf7",
      textColor: "#2e2112",
      accentColor: "#851e1e",
      cardBg: "#ffffff",
      buttonRadius: "rounded-lg"
    },
    isPublished: true,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    views: 194
  });

  // Bio links
  dataStore.bioLinks.push({
    id: "bio_sarah",
    title: "Sarah Connor - Creative Director",
    slug: "sarahc",
    workspaceId: DEFAULT_WORKSPACE_ID,
    profileImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    bioText: "Creative Director at QRFusion. Passionate about design systems, photography, and building digital brands.",
    items: [
      { id: "b_item_1", type: "link", title: "My Professional Portfolio", url: "https://sarahconnor.design", icon: "briefcase", isActive: true },
      { id: "b_item_2", type: "social", title: "Twitter Profile", url: "https://twitter.com/sarahcodesign", icon: "twitter", isActive: true },
      { id: "b_item_3", type: "link", title: "Latest Case Study (PDF)", url: "https://qrfusion.co/assets/case-study.pdf", icon: "file-text", isActive: true },
      { id: "b_item_4", type: "spotify", title: "Design Deep Focus Playlist", url: "https://open.spotify.com/playlist/37i9dQZF1DX8U7vQR638v0", isActive: true }
    ],
    theme: {
      bgColor: "#f1f5f9",
      textColor: "#0f172a",
      buttonBg: "#ffffff",
      buttonTextColor: "#4f46e5",
      buttonStyle: "shadow",
      fontFamily: "sans"
    },
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    views: 312
  });

  // Assets tracking items
  dataStore.assets.push(
    { id: "asset_1", name: "High-End Laser Projector", sku: "PROJ-LAZ-99", workspaceId: DEFAULT_WORKSPACE_ID, status: "available", location: "Meeting Room Alpha", notes: "Maintained in June 2026." },
    { id: "asset_2", name: "Dell XPS 15 Laptop", sku: "LAP-DXP-04", workspaceId: DEFAULT_WORKSPACE_ID, status: "checked_out", assignedTo: "Sarah Connor", lastCheckedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), location: "Remote Work", notes: "Equipped with design suite." },
    { id: "asset_3", name: "Rode Podcaster Microphone", sku: "MIC-ROD-12", workspaceId: DEFAULT_WORKSPACE_ID, status: "maintenance", location: "Studio Room C", notes: "Testing loose XLR connector." }
  );

  // Ticketing & Attendance items
  dataStore.tickets.push(
    { id: "t_1", eventName: "QRFusion Annual Summit 2026", attendeeName: "Jane Doe", attendeeEmail: "jane@gmail.com", workspaceId: DEFAULT_WORKSPACE_ID, ticketCode: "TKT-SUM-93821", isCheckedIn: true, checkedInAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
    { id: "t_2", eventName: "QRFusion Annual Summit 2026", attendeeName: "John Smith", attendeeEmail: "john@smith.com", workspaceId: DEFAULT_WORKSPACE_ID, ticketCode: "TKT-SUM-58193", isCheckedIn: false }
  );

  // Generate historical analytics scans (last 30 days)
  const countries = ["US", "FR", "MA", "CA", "DE", "GB", "JP", "ES"];
  const cities: Record<string, string[]> = {
    US: ["San Francisco", "New York", "Chicago", "Miami"],
    FR: ["Paris", "Lyon", "Marseille"],
    MA: ["Casablanca", "Marrakech", "Rabat"],
    CA: ["Toronto", "Vancouver", "Montreal"],
    DE: ["Berlin", "Munich", "Frankfurt"],
    GB: ["London", "Manchester"],
    JP: ["Tokyo", "Osaka"],
    ES: ["Madrid", "Barcelona"]
  };
  const browsers = ["Chrome", "Safari", "Firefox", "Edge", "Samsung Internet"];
  const osList = ["iOS", "Android", "Windows", "macOS", "Linux"];
  const devices: ("desktop" | "mobile" | "tablet")[] = ["mobile", "mobile", "desktop", "tablet"]; // Weight towards mobile
  const referrers = ["Direct", "Instagram", "Facebook", "Twitter / X", "LinkedIn", "Google Scans", "Email Newsletter"];
  const languages = ["fr-FR", "en-US", "en-GB", "ar-MA", "de-DE", "es-ES"];

  const now = Date.now();
  // We want to generate ~200 scans distributed across qr_menu, qr_feedback and short links
  const totalScans = 280;

  for (let i = 0; i < totalScans; i++) {
    const isQr = Math.random() > 0.3;
    const targetQr = isQr ? dataStore.qrCodes[Math.floor(Math.random() * 2)] : null; // menu or feedback
    const targetShort = !isQr ? dataStore.shortLinks[Math.floor(Math.random() * dataStore.shortLinks.length)] : null;
    
    // Distribute time over last 30 days, heavier density in recent days
    const dayAgo = Math.pow(Math.random(), 1.5) * 30; // Biased towards 0 (recent)
    const scanTime = new Date(now - dayAgo * 24 * 60 * 60 * 1000);

    const country = countries[Math.floor(Math.random() * countries.length)];
    const cityOptions = cities[country] || ["Other"];
    const city = cityOptions[Math.floor(Math.random() * cityOptions.length)];

    dataStore.analytics.push({
      id: `scan_${i}`,
      qrId: targetQr?.id,
      shortLinkId: targetShort?.id || targetQr?.shortUrlId,
      timestamp: scanTime.toISOString(),
      country,
      city,
      browser: browsers[Math.floor(Math.random() * browsers.length)],
      os: osList[Math.floor(Math.random() * osList.length)],
      device: devices[Math.floor(Math.random() * devices.length)],
      language: languages[Math.floor(Math.random() * languages.length)],
      referrer: referrers[Math.floor(Math.random() * referrers.length)]
    });
  }
};

initDummyData();

// Start Express setup
const app = express();
app.use(express.json());

// Helper function to log a real scan action
const recordScan = (params: { qrId?: string; shortLinkId?: string; landingPageId?: string; bioLinkId?: string }, req: express.Request) => {
  const userAgent = req.headers["user-agent"] || "";
  
  // Parse simple device
  let device: "desktop" | "mobile" | "tablet" = "desktop";
  if (/mobile/i.test(userAgent)) device = "mobile";
  else if (/ipad|tablet/i.test(userAgent)) device = "tablet";

  // Parse simple OS
  let os = "Other";
  if (/iphone|ipad|ipod/i.test(userAgent)) os = "iOS";
  else if (/android/i.test(userAgent)) os = "Android";
  else if (/windows/i.test(userAgent)) os = "Windows";
  else if (/mac/i.test(userAgent)) os = "macOS";
  else if (/linux/i.test(userAgent)) os = "Linux";

  // Parse simple Browser
  let browser = "Other";
  if (/chrome|crios/i.test(userAgent)) browser = "Chrome";
  else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) browser = "Safari";
  else if (/firefox|fxios/i.test(userAgent)) browser = "Firefox";
  else if (/edge|edg/i.test(userAgent)) browser = "Edge";

  const referrer = req.headers["referer"] || "Direct Scan";
  const language = (req.headers["accept-language"] || "en-US").split(",")[0];

  // Pick a realistic geolocation
  const countries = ["US", "FR", "MA", "CA", "DE", "GB"];
  const country = countries[Math.floor(Math.random() * countries.length)];
  const cities: Record<string, string> = { US: "New York", FR: "Paris", MA: "Casablanca", CA: "Toronto", DE: "Berlin", GB: "London" };
  const city = cities[country] || "London";

  const scan: AnalyticsScan = {
    id: `scan_live_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    ...params,
    timestamp: new Date().toISOString(),
    country,
    city,
    browser,
    os,
    device,
    language,
    referrer
  };

  dataStore.analytics.push(scan);

  // Increment local click metrics
  if (params.qrId) {
    const qr = dataStore.qrCodes.find(q => q.id === params.qrId);
    if (qr) qr.scanCount++;
  }
  if (params.shortLinkId) {
    const sl = dataStore.shortLinks.find(s => s.id === params.shortLinkId);
    if (sl) sl.clicks++;
  }
  if (params.landingPageId) {
    const lp = dataStore.landingPages.find(l => l.id === params.landingPageId);
    if (lp) lp.views++;
  }
  if (params.bioLinkId) {
    const bl = dataStore.bioLinks.find(b => b.id === params.bioLinkId);
    if (bl) bl.views++;
  }
};

// -------------------------------------------------------------
// REDIRECT ENDPOINTS (Dynamic QR / Shortlinks / Landings)
// -------------------------------------------------------------

// Short URL Redirect
app.get("/s/:alias", (req, res) => {
  const { alias } = req.params;
  const link = dataStore.shortLinks.find(s => s.alias.toLowerCase() === alias.toLowerCase());
  if (!link) {
    return res.status(404).send("<h1>404 Link Not Found</h1><p>QRFusion link shortener could not find this redirect alias.</p>");
  }

  // Record stats
  recordScan({ shortLinkId: link.id }, req);

  // If redirect is internal relative path, redirect locally or prepend host
  let target = link.originalUrl;
  if (target.startsWith("/")) {
    target = `${req.protocol}://${req.get("host")}${target}`;
  }
  res.redirect(target);
});

// Dynamic QR Redirect (which handles device checks, stats, redirection)
app.get("/q/:qrId", (req, res) => {
  const { qrId } = req.params;
  const qr = dataStore.qrCodes.find(q => q.id === qrId);
  if (!qr) {
    return res.status(404).send("<h1>404 QR Code Not Found</h1>");
  }

  if (!qr.isActive) {
    return res.status(403).send("<h1>QR Code Paused</h1><p>The owner of this QR Code has temporarily deactivated it.</p>");
  }

  // Record stats
  recordScan({ qrId: qr.id, shortLinkId: qr.shortUrlId }, req);

  // Resolve target url
  let target = qr.destinationUrl;
  if (!target) {
    // If it's static WIFI or Text, we display an interactive info page
    return res.send(`
      <html>
        <head>
          <title>${qr.name} - QRFusion</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body class="bg-slate-50 text-slate-800 flex flex-col items-center justify-center min-h-screen p-4">
          <div class="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-slate-100 text-center">
            <div class="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl">QR</div>
            <h1 class="text-2xl font-bold text-slate-900 mb-2">${qr.name}</h1>
            <p class="text-sm text-slate-500 mb-6">Type: Static Content</p>
            <div class="bg-slate-50 p-4 rounded-xl text-left border border-slate-150 font-mono text-sm break-all mb-6">
              ${qr.staticContent}
            </div>
            <p class="text-xs text-slate-400">Scan tracked successfully via QRFusion Engine.</p>
          </div>
        </body>
      </html>
    `);
  }

  if (target.startsWith("/")) {
    target = `${req.protocol}://${req.get("host")}${target}`;
  }
  res.redirect(target);
});

// Dynamic Landing Page Route
app.get("/l/:slug", (req, res) => {
  const { slug } = req.params;
  const landing = dataStore.landingPages.find(l => l.slug === slug);
  if (!landing) {
    return res.status(404).send("<h1>404 Landing Page Not Found</h1>");
  }

  // Record scan
  recordScan({ landingPageId: landing.id }, req);

  // Return elegant HTML representing the Landing Page
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${landing.title}</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=JetBrains+Mono&display=swap" rel="stylesheet">
        <style>
          body {
            font-family: ${landing.theme.fontFamily === "serif" ? "'Playfair Display', serif" : landing.theme.fontFamily === "mono" ? "'JetBrains Mono', monospace" : "'Inter', sans-serif"};
            background-color: ${landing.theme.bgColor};
            color: ${landing.theme.textColor};
          }
        </style>
      </head>
      <body class="min-h-screen">
        <div class="max-w-2xl mx-auto px-4 py-8">
          ${landing.blocks.map(block => {
            if (block.type === "hero") {
              return `
                <div class="text-center py-12 border-b border-stone-200/50">
                  ${block.content.image ? `<img src="${block.content.image}" class="w-full h-48 object-cover rounded-2xl mb-6 shadow-md" referrerPolicy="no-referrer" />` : ""}
                  <h1 class="text-4xl font-extrabold tracking-tight mb-4" style="color: ${landing.theme.accentColor}">${block.content.title}</h1>
                  <p class="text-lg opacity-80 max-w-lg mx-auto mb-6">${block.content.subtitle}</p>
                  ${block.content.buttonText ? `
                    <a href="${block.content.buttonLink || '#'}" class="inline-block px-8 py-3 font-semibold text-white ${landing.theme.buttonRadius} transition hover:opacity-90" style="background-color: ${landing.theme.accentColor}">
                      ${block.content.buttonText}
                    </a>
                  ` : ""}
                </div>
              `;
            }
            if (block.type === "text") {
              return `
                <div class="py-8 border-b border-stone-200/50">
                  <h2 class="text-2xl font-bold mb-3">${block.content.title}</h2>
                  <p class="text-base leading-relaxed opacity-90 whitespace-pre-line">${block.content.body}</p>
                </div>
              `;
            }
            if (block.type === "menu-item") {
              return `
                <div id="menu" class="py-8 border-b border-stone-200/50">
                  <h2 class="text-2xl font-bold mb-6">Culinary Specialties</h2>
                  <div class="space-y-6">
                    ${block.content.items?.map((it: any) => `
                      <div class="flex justify-between items-start">
                        <div class="flex-1 pr-4">
                          <h3 class="text-lg font-semibold text-slate-900">${it.name}</h3>
                          <p class="text-sm opacity-70 mt-1">${it.desc}</p>
                        </div>
                        <div class="font-bold text-lg" style="color: ${landing.theme.accentColor}">${it.price}</div>
                      </div>
                    `).join("") || ""}
                  </div>
                </div>
              `;
            }
            if (block.type === "contact") {
              return `
                <div class="py-8">
                  <h2 class="text-2xl font-bold mb-4">${block.content.title || "Contact Details"}</h2>
                  <div class="space-y-3 opacity-90">
                    ${block.content.phone ? `<p><strong>Phone:</strong> <a href="tel:${block.content.phone}" class="underline">${block.content.phone}</a></p>` : ""}
                    ${block.content.address ? `<p><strong>Location:</strong> ${block.content.address}</p>` : ""}
                    ${block.content.hours ? `<p><strong>Hours:</strong> ${block.content.hours}</p>` : ""}
                  </div>
                </div>
              `;
            }
            return "";
          }).join("")}

          <div class="mt-16 pt-8 border-t border-stone-200 text-center text-xs opacity-50">
            Powered by <span class="font-bold">QRFusion Smart Engine</span> • Built elegantly
          </div>
        </div>
      </body>
    </html>
  `);
});

// Dynamic Bio Link Route
app.get("/b/:slug", (req, res) => {
  const { slug } = req.params;
  const bio = dataStore.bioLinks.find(b => b.slug === slug);
  if (!bio) {
    return res.status(404).send("<h1>404 Bio Link Profile Not Found</h1>");
  }

  // Record scan
  recordScan({ bioLinkId: bio.id }, req);

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${bio.title}</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono&display=swap" rel="stylesheet">
        <style>
          body {
            font-family: ${bio.theme.fontFamily === "mono" ? "'JetBrains Mono', monospace" : "'Inter', sans-serif"};
            background-color: ${bio.theme.bgColor};
            color: ${bio.theme.textColor};
          }
        </style>
      </head>
      <body class="min-h-screen flex items-center justify-center p-4">
        <div class="max-w-md w-full text-center">
          ${bio.profileImage ? `
            <img src="${bio.profileImage}" class="w-24 h-24 object-cover rounded-full mx-auto mb-4 border-4 border-white shadow-lg" referrerPolicy="no-referrer" />
          ` : `
            <div class="w-24 h-24 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-2xl mx-auto mb-4 shadow-lg">
              ${bio.title.substring(0, 2).toUpperCase()}
            </div>
          `}
          <h1 class="text-2xl font-bold mb-1">${bio.title}</h1>
          ${bio.bioText ? `<p class="text-sm opacity-80 max-w-sm mx-auto mb-8">${bio.bioText}</p>` : ""}

          <div class="space-y-4">
            ${bio.items.filter(it => it.isActive).map(item => {
              if (item.type === "link") {
                return `
                  <a href="${item.url}" target="_blank" class="block w-full py-4 px-6 rounded-xl font-medium text-center transition hover:scale-[1.02] duration-200 ${
                    bio.theme.buttonStyle === "shadow" ? "bg-white text-slate-800 shadow-md border border-slate-100" :
                    bio.theme.buttonStyle === "outline" ? "border-2 text-current bg-transparent" :
                    "text-white shadow-sm"
                  }" style="${
                    bio.theme.buttonStyle === "flat" ? `background-color: ${bio.theme.buttonBg}; color: ${bio.theme.buttonTextColor};` : ""
                  }${
                    bio.theme.buttonStyle === "outline" ? `border-color: ${bio.theme.buttonBg}; color: ${bio.theme.buttonBg};` : ""
                  }">
                    ${item.title}
                  </a>
                `;
              }
              if (item.type === "social") {
                return `
                  <a href="${item.url}" target="_blank" class="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-lg bg-slate-200/50 hover:bg-slate-200 mx-1 transition">
                    ${item.title}
                  </a>
                `;
              }
              if (item.type === "spotify") {
                return `
                  <div class="rounded-xl overflow-hidden shadow-sm">
                    <iframe src="https://open.spotify.com/embed/playlist/${item.url.split("/playlist/")[1]?.split("?")[0] || ""}" width="100%" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe>
                  </div>
                `;
              }
              return "";
            }).join("")}
          </div>

          <p class="text-xs text-slate-400 mt-12">Powered by QRFusion Smart Bio links</p>
        </div>
      </body>
    </html>
  `);
});

// -------------------------------------------------------------
// CORE API ENDPOINTS
// -------------------------------------------------------------

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Helper functions for security validation
function getAuthUser(req: express.Request): UserDB | null {
  const authHeader = req.headers["authorization"] || "";
  const token = authHeader.replace("Bearer ", "").trim();
  if (!token) return null;
  const session = dataStore.sessions.find(s => s.token === token && s.expiresAt > Date.now());
  if (!session) return null;
  return dataStore.users.find(u => u.id === session.userId) || null;
}

function isWorkspaceMember(userEmail: string, workspaceId: string): boolean {
  return dataStore.members.some(
    m => m.workspaceId === workspaceId && m.email.toLowerCase() === userEmail.toLowerCase()
  );
}

// -------------------------------------------------------------
// AUTHENTICATION ENDPOINTS
// -------------------------------------------------------------

// Sign Up
app.post("/api/auth/signup", (req, res) => {
  const { email, password, name, companyName } = req.body;
  if (!email || !password || !name || !companyName) {
    return res.status(400).json({ error: "Tous les champs (email, password, nom, organisation) sont obligatoires." });
  }

  const existing = dataStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: "Cette adresse email est déjà enregistrée." });
  }

  // Create User
  const { hash, salt } = hashPassword(password);
  const userId = `usr_${Date.now()}`;
  const newUser: UserDB = {
    id: userId,
    name,
    email: email.toLowerCase(),
    passwordHash: hash,
    salt,
    createdAt: new Date().toISOString(),
    avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 999999)}?auto=format&fit=crop&w=150&q=80`
  };
  dataStore.users.push(newUser);

  // Create workspace (SaaS Tenant)
  const workspaceId = `work_${Date.now()}`;
  const slug = companyName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const newWorkspace: Workspace = {
    id: workspaceId,
    name: companyName,
    slug,
    whiteLabel: {
      customDomain: `qr.${slug}.com`,
      domainStatus: "none",
      brandColor: "#4f46e5",
      companyName: companyName,
      customSMTP: false
    },
    plan: "pro",
    createdAt: new Date().toISOString()
  };
  dataStore.workspaces.push(newWorkspace);

  // Add user as Owner member of the workspace
  dataStore.members.push({
    id: `mem_${Date.now()}`,
    workspaceId,
    name,
    email: email.toLowerCase(),
    role: "owner",
    avatar: newUser.avatar
  });

  // Seed default data for this new workspace so the user doesn't start with a blank screen!
  dataStore.qrCodes.push({
    id: `qr_${Date.now()}_seed`,
    name: "Bienvenue sur QRFusion !",
    type: QRCodeType.URL,
    workspaceId,
    isDynamic: true,
    destinationUrl: "https://vogue.fr",
    staticContent: "https://vogue.fr",
    design: {
      dotsColor: "#4f46e5",
      dotsStyle: "rounded",
      eyesColor: "#4f46e5",
      eyesStyle: "rounded",
      bgColor: "#ffffff",
      bgGradientType: "none",
      logoSize: 0.15,
      logoMargin: true,
      frameStyle: "bubble",
      frameText: "WELCOME",
      frameColor: "#4f46e5",
      frameTextColor: "#ffffff",
      isCustomEyeColor: false,
      errorCorrectionLevel: "H"
    },
    scanCount: 12,
    createdAt: new Date().toISOString(),
    isActive: true
  });

  // Generate Session Token
  const token = crypto.randomBytes(32).toString("hex");
  dataStore.sessions.push({
    token,
    userId,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000 // 24h
  });

  res.status(201).json({
    token,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, avatar: newUser.avatar },
    workspaces: [{ ...newWorkspace, members: [dataStore.members[dataStore.members.length - 1]] }]
  });
});

// Login
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Adresse email et mot de passe requis." });
  }

  const user = dataStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
    return res.status(401).json({ error: "Adresse email ou mot de passe incorrect." });
  }

  // Get user's workspaces
  const myWorkspaceIds = dataStore.members
    .filter(m => m.email.toLowerCase() === user.email.toLowerCase())
    .map(m => m.workspaceId);

  const myWorkspaces = dataStore.workspaces.filter(w => myWorkspaceIds.includes(w.id)).map(w => {
    const wsMembers = dataStore.members.filter(m => m.workspaceId === w.id);
    return { ...w, members: wsMembers };
  });

  // Generate Session Token
  const token = crypto.randomBytes(32).toString("hex");
  dataStore.sessions.push({
    token,
    userId: user.id,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000
  });

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar },
    workspaces: myWorkspaces
  });
});

// Logout
app.post("/api/auth/logout", (req, res) => {
  const authHeader = req.headers["authorization"] || "";
  const token = authHeader.replace("Bearer ", "").trim();
  const index = dataStore.sessions.findIndex(s => s.token === token);
  if (index !== -1) {
    dataStore.sessions.splice(index, 1);
  }
  res.json({ success: true });
});

// Me (Session Verification)
app.get("/api/auth/me", (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: "Session expirée ou non autorisée." });
  }

  // Get user's workspaces
  const myWorkspaceIds = dataStore.members
    .filter(m => m.email.toLowerCase() === user.email.toLowerCase())
    .map(m => m.workspaceId);

  const myWorkspaces = dataStore.workspaces.filter(w => myWorkspaceIds.includes(w.id)).map(w => {
    const wsMembers = dataStore.members.filter(m => m.workspaceId === w.id);
    return { ...w, members: wsMembers };
  });

  res.json({
    user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar },
    workspaces: myWorkspaces
  });
});

// -------------------------------------------------------------
// TENANT & WORKSPACE MANAGEMENT
// -------------------------------------------------------------

// Workspaces List
app.get("/api/workspaces", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const myWorkspaceIds = dataStore.members
    .filter(m => m.email.toLowerCase() === user.email.toLowerCase())
    .map(m => m.workspaceId);

  const myWorkspaces = dataStore.workspaces.filter(w => myWorkspaceIds.includes(w.id)).map(w => {
    const wsMembers = dataStore.members.filter(m => m.workspaceId === w.id);
    return { ...w, members: wsMembers };
  });

  res.json(myWorkspaces);
});

// Create new Workspace Tenant
app.post("/api/workspaces", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const { name, plan } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Le nom de l'organisation est requis." });
  }

  const workspaceId = `work_${Date.now()}`;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const newWorkspace: Workspace = {
    id: workspaceId,
    name,
    slug,
    whiteLabel: {
      customDomain: `qr.${slug}.com`,
      domainStatus: "none",
      brandColor: "#4f46e5",
      companyName: name,
      customSMTP: false
    },
    plan: plan || "pro",
    createdAt: new Date().toISOString()
  };
  dataStore.workspaces.push(newWorkspace);

  // User is Owner member
  dataStore.members.push({
    id: `mem_${Date.now()}`,
    workspaceId,
    name: user.name,
    email: user.email,
    role: "owner",
    avatar: user.avatar
  });

  res.status(201).json({ ...newWorkspace, members: [dataStore.members[dataStore.members.length - 1]] });
});

// Update Workspace
app.put("/api/workspaces/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const { id } = req.params;
  if (!isWorkspaceMember(user.email, id)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const index = dataStore.workspaces.findIndex(w => w.id === id);
  if (index !== -1) {
    // Keep essential whiteLabel values if omitted
    const existing = dataStore.workspaces[index];
    dataStore.workspaces[index] = {
      ...existing,
      name: req.body.name || existing.name,
      whiteLabel: {
        ...existing.whiteLabel,
        customDomain: req.body.customDomain !== undefined ? req.body.customDomain : existing.whiteLabel.customDomain,
        brandColor: req.body.customColor !== undefined ? req.body.customColor : existing.whiteLabel.brandColor,
        companyName: req.body.name || existing.whiteLabel.companyName,
        smtpHost: req.body.smtpHost !== undefined ? req.body.smtpHost : existing.whiteLabel.smtpHost
      }
    };
    res.json(dataStore.workspaces[index]);
  } else {
    res.status(404).json({ error: "Workspace non trouvé" });
  }
});

// Invite collaborator
app.post("/api/workspaces/:id/invite", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const { id } = req.params;
  const { email, role } = req.body;
  if (!email) {
    return res.status(400).json({ error: "L'adresse email du collaborateur est requise." });
  }

  const myMembership = dataStore.members.find(
    m => m.workspaceId === id && m.email.toLowerCase() === user.email.toLowerCase()
  );
  if (!myMembership || (myMembership.role !== "owner" && myMembership.role !== "admin")) {
    return res.status(403).json({ error: "Privilèges insuffisants pour inviter des membres." });
  }

  const newMember: WorkspaceMember = {
    id: `mem_${Date.now()}`,
    workspaceId: id,
    name: email.split("@")[0],
    email: email.toLowerCase(),
    role: (role?.toLowerCase() || "editor") as any,
    avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 999999)}?auto=format&fit=crop&w=150&q=80`
  };
  dataStore.members.push(newMember);
  res.status(201).json(newMember);
});

// List members of specific workspace
app.get("/api/members", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const wsMembers = dataStore.members.filter(m => m.workspaceId === workspaceId);
  res.json(wsMembers);
});

// -------------------------------------------------------------
// CORES SUITES (TENANT ISOLATED QR, LINK, PAGES, ASSETS, TICKETS)
// -------------------------------------------------------------

// QR Codes
app.get("/api/qrs", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const filtered = dataStore.qrCodes.filter(q => q.workspaceId === workspaceId);
  res.json(filtered);
});

app.post("/api/qrs", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const qr: QRCodeItem = {
    id: `qr_${Date.now()}`,
    scanCount: 0,
    createdAt: new Date().toISOString(),
    isActive: true,
    workspaceId,
    ...req.body
  };

  if (qr.isDynamic && qr.destinationUrl) {
    const alias = `qr-${Math.random().toString(36).substring(2, 7)}`;
    const shortLink: ShortLink = {
      id: `link_${Date.now()}`,
      alias,
      originalUrl: qr.destinationUrl,
      workspaceId,
      title: `${qr.name} Short Link`,
      clicks: 0,
      createdAt: new Date().toISOString()
    };
    dataStore.shortLinks.push(shortLink);
    qr.shortUrlId = shortLink.id;
    qr.destinationUrl = `/s/${alias}`;
  }

  dataStore.qrCodes.push(qr);
  res.status(201).json(qr);
});

app.put("/api/qrs/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const { id } = req.params;
  const index = dataStore.qrCodes.findIndex(q => q.id === id && q.workspaceId === workspaceId);
  if (index !== -1) {
    const oldQr = dataStore.qrCodes[index];
    const updated = { ...oldQr, ...req.body };

    if (updated.isDynamic && updated.destinationUrl && oldQr.shortUrlId) {
      const shortLinkIndex = dataStore.shortLinks.findIndex(sl => sl.id === oldQr.shortUrlId);
      if (shortLinkIndex !== -1) {
        dataStore.shortLinks[shortLinkIndex].originalUrl = updated.destinationUrl;
      }
    }

    dataStore.qrCodes[index] = updated;
    res.json(updated);
  } else {
    res.status(404).json({ error: "QR Code non trouvé dans ce tenant" });
  }
});

app.delete("/api/qrs/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const { id } = req.params;
  const index = dataStore.qrCodes.findIndex(q => q.id === id && q.workspaceId === workspaceId);
  if (index !== -1) {
    const qr = dataStore.qrCodes[index];
    if (qr.shortUrlId) {
      const sIndex = dataStore.shortLinks.findIndex(sl => sl.id === qr.shortUrlId);
      if (sIndex !== -1) dataStore.shortLinks.splice(sIndex, 1);
    }
    dataStore.qrCodes.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "QR Code non trouvé" });
  }
});

// Short links
app.get("/api/shortlinks", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const filtered = dataStore.shortLinks.filter(s => s.workspaceId === workspaceId);
  res.json(filtered);
});

app.post("/api/shortlinks", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const alias = req.body.alias || Math.random().toString(36).substring(2, 7);

  if (dataStore.shortLinks.some(s => s.alias.toLowerCase() === alias.toLowerCase())) {
    return res.status(400).json({ error: "Cet alias est déjà utilisé." });
  }

  const shortLink: ShortLink = {
    id: `link_${Date.now()}`,
    alias,
    originalUrl: req.body.originalUrl,
    workspaceId,
    title: req.body.title || `Lien court ${alias}`,
    clicks: 0,
    createdAt: new Date().toISOString(),
    expiresAt: req.body.expiresAt,
    password: req.body.password,
    utmSource: req.body.utmSource,
    utmMedium: req.body.utmMedium,
    utmCampaign: req.body.utmCampaign
  };

  dataStore.shortLinks.push(shortLink);
  res.status(201).json(shortLink);
});

app.put("/api/shortlinks/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const { id } = req.params;
  const index = dataStore.shortLinks.findIndex(s => s.id === id && s.workspaceId === workspaceId);
  if (index !== -1) {
    const updated = { ...dataStore.shortLinks[index], ...req.body };
    dataStore.shortLinks[index] = updated;
    res.json(updated);
  } else {
    res.status(404).json({ error: "Lien court non trouvé" });
  }
});

app.delete("/api/shortlinks/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const { id } = req.params;
  const index = dataStore.shortLinks.findIndex(s => s.id === id && s.workspaceId === workspaceId);
  if (index !== -1) {
    dataStore.shortLinks.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Lien court non trouvé" });
  }
});

// Landing Pages API
app.get("/api/landings", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const filtered = dataStore.landingPages.filter(l => l.workspaceId === workspaceId);
  res.json(filtered);
});

app.post("/api/landings", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const slug = req.body.slug || `page-${Math.random().toString(36).substring(2, 7)}`;
  const landing: LandingPage = {
    id: `page_${Date.now()}`,
    title: req.body.title,
    slug,
    workspaceId,
    blocks: req.body.blocks || [],
    theme: req.body.theme || {
      fontFamily: "sans",
      bgColor: "#ffffff",
      textColor: "#1e293b",
      accentColor: "#4f46e5",
      cardBg: "#f8fafc",
      buttonRadius: "rounded-lg"
    },
    isPublished: req.body.isPublished ?? true,
    createdAt: new Date().toISOString(),
    views: 0
  };
  dataStore.landingPages.push(landing);
  res.status(201).json(landing);
});

app.put("/api/landings/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const { id } = req.params;
  const index = dataStore.landingPages.findIndex(l => l.id === id && l.workspaceId === workspaceId);
  if (index !== -1) {
    const updated = { ...dataStore.landingPages[index], ...req.body };
    dataStore.landingPages[index] = updated;
    res.json(updated);
  } else {
    res.status(404).json({ error: "Page d'atterrissage non trouvée" });
  }
});

app.delete("/api/landings/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const { id } = req.params;
  const index = dataStore.landingPages.findIndex(l => l.id === id && l.workspaceId === workspaceId);
  if (index !== -1) {
    dataStore.landingPages.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Page d'atterrissage non trouvée" });
  }
});

// Bio links CRUD
app.get("/api/biolinks", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const filtered = dataStore.bioLinks.filter(b => b.workspaceId === workspaceId);
  res.json(filtered);
});

app.post("/api/biolinks", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const slug = req.body.slug || `bio-${Math.random().toString(36).substring(2, 7)}`;
  const bio: BioLink = {
    id: `bio_${Date.now()}`,
    title: req.body.title,
    slug,
    workspaceId,
    profileImage: req.body.profileImage,
    bioText: req.body.bioText,
    items: req.body.items || [],
    theme: req.body.theme || {
      bgColor: "#0f172a",
      textColor: "#ffffff",
      buttonBg: "#1e293b",
      buttonTextColor: "#ffffff",
      buttonStyle: "rounded",
      fontFamily: "sans"
    },
    createdAt: new Date().toISOString(),
    views: 0
  };
  dataStore.bioLinks.push(bio);
  res.status(201).json(bio);
});

app.put("/api/biolinks/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const { id } = req.params;
  const index = dataStore.bioLinks.findIndex(b => b.id === id && b.workspaceId === workspaceId);
  if (index !== -1) {
    const updated = { ...dataStore.bioLinks[index], ...req.body };
    dataStore.bioLinks[index] = updated;
    res.json(updated);
  } else {
    res.status(404).json({ error: "Profil Bio Link non trouvé" });
  }
});

app.delete("/api/biolinks/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const { id } = req.params;
  const index = dataStore.bioLinks.findIndex(b => b.id === id && b.workspaceId === workspaceId);
  if (index !== -1) {
    dataStore.bioLinks.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Profil Bio Link non trouvé" });
  }
});

// Analytics Access
app.get("/api/analytics", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  // Get all QRs and short links belonging to active workspace
  const myQrIds = dataStore.qrCodes.filter(q => q.workspaceId === workspaceId).map(q => q.id);
  const myShortLinkIds = dataStore.shortLinks.filter(s => s.workspaceId === workspaceId).map(s => s.id);

  const filtered = dataStore.analytics.filter(a => 
    (a.qrId && myQrIds.includes(a.qrId)) || 
    (a.shortLinkId && myShortLinkIds.includes(a.shortLinkId))
  );

  res.json(filtered);
});

// Asset tracking
app.get("/api/assets", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const filtered = dataStore.assets.filter(a => a.workspaceId === workspaceId);
  res.json(filtered);
});

app.post("/api/assets", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const asset: AssetTracked = {
    id: `asset_${Date.now()}`,
    workspaceId,
    status: "available",
    ...req.body
  };
  dataStore.assets.push(asset);
  res.status(201).json(asset);
});

app.put("/api/assets/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const { id } = req.params;
  const index = dataStore.assets.findIndex(a => a.id === id && a.workspaceId === workspaceId);
  if (index !== -1) {
    dataStore.assets[index] = { ...dataStore.assets[index], ...req.body };
    res.json(dataStore.assets[index]);
  } else {
    res.status(404).json({ error: "Équipement non trouvé" });
  }
});

// Event ticket badges
app.get("/api/tickets", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const filtered = dataStore.tickets.filter(t => t.workspaceId === workspaceId);
  res.json(filtered);
});

app.post("/api/tickets", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const ticket: EventTicket = {
    id: `t_${Date.now()}`,
    workspaceId,
    ticketCode: `TKT-SUM-${Math.floor(10000 + Math.random() * 90000)}`,
    isCheckedIn: false,
    ...req.body
  };
  dataStore.tickets.push(ticket);
  res.status(201).json(ticket);
});

app.put("/api/tickets/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const { id } = req.params;
  const index = dataStore.tickets.findIndex(t => t.id === id && t.workspaceId === workspaceId);
  if (index !== -1) {
    dataStore.tickets[index] = { ...dataStore.tickets[index], ...req.body };
    res.json(dataStore.tickets[index]);
  } else {
    res.status(404).json({ error: "Billet non trouvé" });
  }
});

// Dynamic scan simulation endpoint to quickly test a physical QR scan from UI
app.post("/api/simulation/scan", (req, res) => {
  const { qrId, shortLinkId, device, os, browser, country, city, referrer } = req.body;
  const scan: AnalyticsScan = {
    id: `scan_sim_${Date.now()}`,
    qrId,
    shortLinkId,
    timestamp: new Date().toISOString(),
    country: country || "FR",
    city: city || "Paris",
    browser: browser || "Chrome",
    os: os || "iOS",
    device: device || "mobile",
    language: "fr-FR",
    referrer: referrer || "Direct Scan Simulator"
  };
  dataStore.analytics.push(scan);

  if (qrId) {
    const qr = dataStore.qrCodes.find(q => q.id === qrId);
    if (qr) qr.scanCount++;
  }
  if (shortLinkId) {
    const sl = dataStore.shortLinks.find(s => s.id === shortLinkId);
    if (sl) sl.clicks++;
  }

  res.json({ success: true, scan });
});

// API keys list & create
app.get("/api/apikeys", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const filtered = dataStore.apiKeys.filter(k => k.workspaceId === workspaceId);
  res.json(filtered);
});

app.post("/api/apikeys", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const key: APIKey = {
    id: `key_${Date.now()}`,
    name: req.body.name || "Clé API",
    key: `qrf_live_${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`,
    workspaceId,
    createdAt: new Date().toISOString()
  };
  dataStore.apiKeys.push(key);
  res.status(201).json(key);
});

app.delete("/api/apikeys/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Non authentifié." });

  const workspaceId = req.headers["x-workspace-id"] as string;
  if (!workspaceId || !isWorkspaceMember(user.email, workspaceId)) {
    return res.status(403).json({ error: "Accès refusé au tenant." });
  }

  const { id } = req.params;
  const idx = dataStore.apiKeys.findIndex(k => k.id === id && k.workspaceId === workspaceId);
  if (idx !== -1) {
    dataStore.apiKeys.splice(idx, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Clé API non trouvée dans ce tenant" });
  }
});

// Mock External Developers API Sandbox (Module 13)
app.post("/api/v1/generate", (req, res) => {
  const authHeader = req.headers["authorization"] || "";
  const apiKey = authHeader.replace("Bearer ", "");
  
  const keyObj = dataStore.apiKeys.find(k => k.key === apiKey);
  if (!keyObj) {
    return res.status(401).json({ error: "Unauthorized. Invalid API Key." });
  }
  
  keyObj.lastUsedAt = new Date().toISOString();
  
  const { name, type, destinationUrl, staticContent } = req.body;
  if (!name || !type) {
    return res.status(400).json({ error: "Bad Request. 'name' and 'type' are required." });
  }

  const newQr: QRCodeItem = {
    id: `qr_api_${Date.now()}`,
    name,
    type: type as QRCodeType,
    workspaceId: keyObj.workspaceId,
    isDynamic: req.body.isDynamic || false,
    destinationUrl: destinationUrl || "",
    staticContent: staticContent || destinationUrl || "",
    design: {
      dotsColor: "#000000",
      dotsStyle: "square",
      eyesColor: "#000000",
      eyesStyle: "square",
      bgColor: "#ffffff",
      bgGradientType: "none",
      logoSize: 0.15,
      logoMargin: false,
      frameStyle: "none",
      isCustomEyeColor: false,
      errorCorrectionLevel: "M"
    },
    scanCount: 0,
    createdAt: new Date().toISOString(),
    isActive: true
  };

  dataStore.qrCodes.push(newQr);
  res.status(201).json({
    message: "QR Code created successfully via API",
    qr: newQr,
    scannableUrl: `${req.protocol}://${req.get("host")}/q/${newQr.id}`
  });
});

app.post("/api/v1/shorten", (req, res) => {
  const authHeader = req.headers["authorization"] || "";
  const apiKey = authHeader.replace("Bearer ", "");
  
  const keyObj = dataStore.apiKeys.find(k => k.key === apiKey);
  if (!keyObj) {
    return res.status(401).json({ error: "Unauthorized. Invalid API Key." });
  }
  
  keyObj.lastUsedAt = new Date().toISOString();

  const { originalUrl, alias, title } = req.body;
  if (!originalUrl) {
    return res.status(400).json({ error: "Bad Request. 'originalUrl' is required." });
  }

  const realAlias = alias || Math.random().toString(36).substring(2, 7);
  
  if (dataStore.shortLinks.some(s => s.alias.toLowerCase() === realAlias.toLowerCase())) {
    return res.status(400).json({ error: "Alias already in use." });
  }

  const shortLink: ShortLink = {
    id: `link_api_${Date.now()}`,
    alias: realAlias,
    originalUrl,
    workspaceId: keyObj.workspaceId,
    title: title || `API Short Link ${realAlias}`,
    clicks: 0,
    createdAt: new Date().toISOString()
  };

  dataStore.shortLinks.push(shortLink);
  res.status(201).json({
    message: "URL shortened successfully via API",
    shortLink,
    shortenedUrl: `${req.protocol}://${req.get("host")}/s/${realAlias}`
  });
});

// -------------------------------------------------------------
// AI GENERATIVE ENDPOINTS (Gemini API Integration)
// -------------------------------------------------------------

// Suggest QR code theme and custom design settings
app.post("/api/ai/suggest-design", async (req, res) => {
  if (!ai) {
    // Elegant fallback if GEMINI_API_KEY is not configured
    return res.json({
      dotsColor: "#d97706",
      dotsStyle: "classy",
      eyesColor: "#78350f",
      eyesStyle: "elegant",
      bgColor: "#fef3c7",
      bgGradientType: "linear",
      bgGradientStart: "#fef3c7",
      bgGradientEnd: "#fffbeb",
      frameStyle: "sticker",
      frameText: "DELIZIOSO",
      frameColor: "#d97706",
      frameTextColor: "#ffffff",
      isCustomEyeColor: true,
      eyesOuterColor: "#78350f",
      eyesInnerColor: "#b45309",
      aiThemeDescription: "Italian warm sunset style. (Mocked - configure GEMINI_API_KEY for real AI design suggestions!)"
    });
  }

  try {
    const { prompt } = req.body;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are an expert Brand & QR Code Visual Designer. Based on the user's prompt: "${prompt}", design a cohesive QR code style config.
Return a structured JSON object ONLY. Use exactly these property names and strict value ranges:
{
  "dotsColor": "hex string",
  "dotsStyle": "square" | "dots" | "rounded" | "extra-rounded" | "classy" | "classy-rounded",
  "eyesColor": "hex string",
  "eyesStyle": "square" | "circle" | "rounded" | "leaf" | "shield" | "elegant",
  "bgColor": "hex string",
  "bgGradientType": "none" | "linear" | "radial",
  "bgGradientStart": "hex string",
  "bgGradientEnd": "hex string",
  "frameStyle": "none" | "simple" | "badge" | "sticker" | "bubble",
  "frameText": "short text label (max 15 chars)",
  "frameColor": "hex string",
  "frameTextColor": "hex string",
  "isCustomEyeColor": boolean,
  "eyesOuterColor": "hex string",
  "eyesInnerColor": "hex string",
  "aiThemeDescription": "1-sentence marketing pitch about why these stylistic choices match the theme beautifully"
}`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText.trim());
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Conversational AI Copymagic and Slogans
app.post("/api/ai/assistant", async (req, res) => {
  if (!ai) {
    return res.json({
      text: "I am ready! However, GEMINI_API_KEY is not configured yet. Set your secret key in 'Settings > Secrets' to activate real Gemini-powered copywriting, dynamic slogans, SEO optimization advice, and Restaurant Menu builders instantly!"
    });
  }

  try {
    const { message, contextType } = req.body;
    let systemInstruction = "You are QRFusion's premium AI product marketing consultant. You specialize in creating highly engaging marketing copy, CTA titles, slogans, and complete landing page structures.";
    
    if (contextType === "copymagic") {
      systemInstruction += " Focus strictly on generating 5 catchy high-converting slogans, elegant CTA texts, or SEO description keywords.";
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: message,
      config: {
        systemInstruction
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Start Express server + Vite Integration
async function startServer() {
  const PORT = 3000;

  // Mount Vite development server middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server connected.");
  } else {
    // Production serving of built assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`QRFusion Backend Server is running successfully at http://localhost:${PORT}`);
  });
}

startServer();
