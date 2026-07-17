import mysql from "mysql2/promise";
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
} from "./types.js";

// Database Configuration
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306", 10),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "qrfusion"
};

export interface UserDB {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
  avatar?: string;
}

export interface Session {
  token: string;
  userId: string;
  expiresAt: number;
}

// In-memory Data Cache
export const inMemoryStore = {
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

// Seed in-memory database with standard default values
const defaultSalt = "fbf39c57d76f0d7e63b65e9dc36f0dbf";
const defaultHash = "0a5521b3f7e59392e21074e64f7b6bcf64dfd60ebfe6790937a0e6cd1649280b1812bb15f5bc9e2730bf1834ea6cf7bd1343729e2bc896e38b02fc618fd5349e"; // Architect123!
inMemoryStore.users.push({
  id: "usr_j_elqelai",
  name: "Software Architect",
  email: "j.elqelai@gmail.com",
  passwordHash: defaultHash,
  salt: defaultSalt,
  createdAt: new Date().toISOString(),
  avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"
});

inMemoryStore.workspaces.push({
  id: "work_default",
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

inMemoryStore.members.push(
  { id: "mem_1", workspaceId: "work_default", name: "Software Architect", email: "j.elqelai@gmail.com", role: "owner", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80" },
  { id: "mem_2", workspaceId: "work_default", name: "Alex Mercer", email: "alex@qrfusion.co", role: "admin", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80" },
  { id: "mem_3", workspaceId: "work_default", name: "Mia Wong", email: "mia@qrfusion.co", role: "editor", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80" }
);

inMemoryStore.apiKeys.push({
  id: "key_1",
  name: "Production API Key",
  key: "qrf_live_83ba9c04df1a2e41",
  workspaceId: "work_default",
  createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  lastUsedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
});

inMemoryStore.qrCodes.push({
  id: "qr_menu",
  name: "La Piazza Menu",
  type: QRCodeType.RESTAURANT,
  workspaceId: "work_default",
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
});

inMemoryStore.shortLinks.push(
  {
    id: "link_menu",
    alias: "piazza-menu",
    originalUrl: "/l/piazza-menu",
    workspaceId: "work_default",
    title: "La Piazza Menu Redirect",
    clicks: 148,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  }
);

let pool: mysql.Pool | null = null;
let mysqlAvailable = false;
let isDirty = false;

// Initialize connection pool and synchronize database
export async function initializeDatabase() {
  try {
    pool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Test query
    await pool.query("SELECT 1");
    mysqlAvailable = true;
    console.log("=========================================");
    console.log("🎉 SUCCESS: Connected to local MySQL Database successfully!");
    console.log(`Host: ${dbConfig.host}:${dbConfig.port}`);
    console.log(`Database: ${dbConfig.database}`);
    console.log("=========================================");

    // Load any existing data from MySQL database
    await loadFromMysql();

  } catch (error) {
    mysqlAvailable = false;
    pool = null;
    console.log("=========================================");
    console.log("⚠️ WARNING: Local MySQL database is not running or unreachable.");
    console.log("Falling back automatically to the standard robust in-memory datastore.");
    console.log("This is expected in the online AI Studio workspace container.");
    console.log("Once exported, run XAMPP MySQL and create the database via schema.sql.");
    console.log("=========================================");
  }
}

export function isMysqlActive(): boolean {
  return mysqlAvailable && pool !== null;
}

export function markDatabaseDirty() {
  isDirty = true;
}

export function isDatabaseDirty(): boolean {
  return isDirty;
}

export function clearDatabaseDirty() {
  isDirty = false;
}

// JSON parse helper
function safeJsonParse(val: any, fallback: any = null) {
  if (!val) return fallback;
  if (typeof val === "object") return val;
  try {
    return JSON.parse(val);
  } catch (e) {
    return fallback;
  }
}

// Load from MySQL tables into inMemoryStore
export async function loadFromMysql() {
  if (!isMysqlActive()) return;
  try {
    // 1. users
    const [users] = await pool!.query("SELECT * FROM users");
    if ((users as any[]).length > 0) {
      inMemoryStore.users = (users as any[]).map(row => ({
        ...row,
        createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString()
      }));
    }

    // 2. workspaces
    const [workspaces] = await pool!.query("SELECT * FROM workspaces");
    if ((workspaces as any[]).length > 0) {
      inMemoryStore.workspaces = (workspaces as any[]).map(row => ({
        ...row,
        whiteLabel: safeJsonParse(row.whiteLabel, {}),
        createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString()
      }));
    }

    // 3. sessions
    const [sessions] = await pool!.query("SELECT * FROM sessions");
    if ((sessions as any[]).length > 0) {
      inMemoryStore.sessions = (sessions as any[]).map(row => ({
        ...row,
        expiresAt: Number(row.expiresAt)
      }));
    }

    // 4. members
    const [members] = await pool!.query("SELECT * FROM members");
    if ((members as any[]).length > 0) {
      inMemoryStore.members = members as WorkspaceMember[];
    }

    // 5. qr_codes
    const [qrCodes] = await pool!.query("SELECT * FROM qr_codes");
    if ((qrCodes as any[]).length > 0) {
      inMemoryStore.qrCodes = (qrCodes as any[]).map(row => ({
        ...row,
        isDynamic: !!row.isDynamic,
        isActive: !!row.isActive,
        design: safeJsonParse(row.design, {}),
        createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString()
      }));
    }

    // 6. short_links
    const [shortLinks] = await pool!.query("SELECT * FROM short_links");
    if ((shortLinks as any[]).length > 0) {
      inMemoryStore.shortLinks = (shortLinks as any[]).map(row => ({
        ...row,
        clicks: Number(row.clicks),
        createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString()
      }));
    }

    // 7. landing_pages
    const [landingPages] = await pool!.query("SELECT * FROM landing_pages");
    if ((landingPages as any[]).length > 0) {
      inMemoryStore.landingPages = (landingPages as any[]).map(row => ({
        ...row,
        blocks: safeJsonParse(row.blocks, []),
        theme: safeJsonParse(row.theme, {}),
        createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString()
      }));
    }

    // 8. bio_links
    const [bioLinks] = await pool!.query("SELECT * FROM bio_links");
    if ((bioLinks as any[]).length > 0) {
      inMemoryStore.bioLinks = (bioLinks as any[]).map(row => ({
        ...row,
        title: row.name,
        items: safeJsonParse(row.items, []),
        theme: safeJsonParse(row.theme, {}),
        views: Number(row.clicks),
        createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString()
      }));
    }

    // 9. analytics
    const [analytics] = await pool!.query("SELECT * FROM analytics");
    if ((analytics as any[]).length > 0) {
      inMemoryStore.analytics = (analytics as any[]).map(row => ({
        ...row,
        id: String(row.id),
        timestamp: row.timestamp ? new Date(row.timestamp).toISOString() : new Date().toISOString()
      }));
    }

    // 10. api_keys
    const [apiKeys] = await pool!.query("SELECT * FROM api_keys");
    if ((apiKeys as any[]).length > 0) {
      inMemoryStore.apiKeys = (apiKeys as any[]).map(row => ({
        ...row,
        createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString(),
        lastUsedAt: row.lastUsedAt ? new Date(row.lastUsedAt).toISOString() : undefined
      }));
    }

    // 11. assets
    const [assets] = await pool!.query("SELECT * FROM assets");
    if ((assets as any[]).length > 0) {
      inMemoryStore.assets = assets as AssetTracked[];
    }

    // 12. tickets
    const [tickets] = await pool!.query("SELECT * FROM tickets");
    if ((tickets as any[]).length > 0) {
      inMemoryStore.tickets = (tickets as any[]).map(row => ({
        id: row.id,
        eventName: row.eventName,
        ticketCode: row.ticketCode,
        attendeeName: row.attendeeName,
        attendeeEmail: row.attendeeEmail,
        isCheckedIn: !!row.isCheckedIn,
        workspaceId: row.workspaceId,
        checkedInAt: row.checkedInAt ? new Date(row.checkedInAt).toISOString() : undefined
      }));
    }

    console.log("Loaded all existing records successfully from MySQL database into memory caches!");
  } catch (err) {
    console.error("Failed to load records from MySQL:", err);
  }
}

// Synchronize inMemoryStore cache to MySQL database tables
export async function syncAllToMysql() {
  if (!isMysqlActive()) return;
  try {
    // Disable foreign key constraints temporarily to avoid sync sequence errors
    await pool!.query("SET FOREIGN_KEY_CHECKS = 0");

    // 1. users
    await pool!.query("DELETE FROM users");
    for (const item of inMemoryStore.users) {
      await pool!.query(
        "INSERT INTO users (id, name, email, passwordHash, salt, createdAt, avatar) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [item.id, item.name, item.email, item.passwordHash, item.salt, new Date(item.createdAt), item.avatar || null]
      );
    }

    // 2. workspaces
    await pool!.query("DELETE FROM workspaces");
    for (const item of inMemoryStore.workspaces) {
      await pool!.query(
        "INSERT INTO workspaces (id, name, slug, whiteLabel, plan, createdAt) VALUES (?, ?, ?, ?, ?, ?)",
        [item.id, item.name, item.slug, JSON.stringify(item.whiteLabel), item.plan, new Date(item.createdAt)]
      );
    }

    // 3. sessions
    await pool!.query("DELETE FROM sessions");
    for (const item of inMemoryStore.sessions) {
      await pool!.query(
        "INSERT INTO sessions (token, userId, expiresAt) VALUES (?, ?, ?)",
        [item.token, item.userId, item.expiresAt]
      );
    }

    // 4. members
    await pool!.query("DELETE FROM members");
    for (const item of inMemoryStore.members) {
      await pool!.query(
        "INSERT INTO members (id, workspaceId, name, email, role, avatar) VALUES (?, ?, ?, ?, ?, ?)",
        [item.id, item.workspaceId, item.name, item.email, item.role, item.avatar || null]
      );
    }

    // 5. qr_codes
    await pool!.query("DELETE FROM qr_codes");
    for (const item of inMemoryStore.qrCodes) {
      await pool!.query(
        "INSERT INTO qr_codes (id, name, type, workspaceId, isDynamic, destinationUrl, staticContent, shortUrlId, design, scanCount, createdAt, isActive) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          item.id,
          item.name,
          item.type,
          item.workspaceId,
          item.isDynamic ? 1 : 0,
          item.destinationUrl || null,
          item.staticContent || null,
          item.shortUrlId || null,
          JSON.stringify(item.design),
          item.scanCount || 0,
          new Date(item.createdAt),
          item.isActive ? 1 : 0
        ]
      );
    }

    // 6. short_links
    await pool!.query("DELETE FROM short_links");
    for (const item of inMemoryStore.shortLinks) {
      await pool!.query(
        "INSERT INTO short_links (id, alias, originalUrl, workspaceId, title, clicks, createdAt, expiresAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [
          item.id,
          item.alias,
          item.originalUrl,
          item.workspaceId,
          item.title || null,
          item.clicks || 0,
          new Date(item.createdAt),
          item.expiresAt || null
        ]
      );
    }

    // 7. landing_pages
    await pool!.query("DELETE FROM landing_pages");
    for (const item of inMemoryStore.landingPages) {
      await pool!.query(
        "INSERT INTO landing_pages (id, title, slug, workspaceId, blocks, theme, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          item.id,
          item.title || item.slug,
          item.slug,
          item.workspaceId,
          JSON.stringify(item.blocks),
          JSON.stringify(item.theme),
          new Date(item.createdAt)
        ]
      );
    }

    // 8. bio_links
    await pool!.query("DELETE FROM bio_links");
    for (const item of inMemoryStore.bioLinks) {
      await pool!.query(
        "INSERT INTO bio_links (id, name, slug, workspaceId, profileImage, bioText, items, theme, clicks, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          item.id,
          item.title || null,
          item.slug,
          item.workspaceId,
          item.profileImage || null,
          item.bioText || null,
          JSON.stringify(item.items),
          JSON.stringify(item.theme),
          item.views || 0,
          new Date(item.createdAt)
        ]
      );
    }

    // 9. analytics
    await pool!.query("DELETE FROM analytics");
    for (const item of inMemoryStore.analytics) {
      await pool!.query(
        "INSERT INTO analytics (qrId, shortLinkId, landingPageId, bioLinkId, timestamp, country, city, browser, os, device, language, referrer) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          item.qrId || null,
          item.shortLinkId || null,
          item.landingPageId || null,
          item.bioLinkId || null,
          new Date(item.timestamp),
          item.country || null,
          item.city || null,
          item.browser || null,
          item.os || null,
          item.device || "mobile",
          item.language || "en",
          item.referrer || "Direct Scan"
        ]
      );
    }

    // 10. api_keys
    await pool!.query("DELETE FROM api_keys");
    for (const item of inMemoryStore.apiKeys) {
      await pool!.query(
        "INSERT INTO api_keys (id, name, `key`, workspaceId, createdAt, lastUsedAt) VALUES (?, ?, ?, ?, ?, ?)",
        [
          item.id,
          item.name,
          item.key,
          item.workspaceId,
          new Date(item.createdAt),
          item.lastUsedAt ? new Date(item.lastUsedAt) : null
        ]
      );
    }

    // 11. assets
    await pool!.query("DELETE FROM assets");
    for (const item of inMemoryStore.assets) {
      await pool!.query(
        "INSERT INTO assets (id, name, sku, status, location, notes, workspaceId) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          item.id,
          item.name,
          item.sku || "",
          item.status || "available",
          item.location || null,
          item.notes || null,
          item.workspaceId
        ]
      );
    }

    // 12. tickets
    await pool!.query("DELETE FROM tickets");
    for (const item of inMemoryStore.tickets) {
      await pool!.query(
        "INSERT INTO tickets (id, eventName, ticketCode, attendeeName, attendeeEmail, isCheckedIn, workspaceId, checkedInAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [
          item.id,
          item.eventName,
          item.ticketCode,
          item.attendeeName,
          item.attendeeEmail,
          item.isCheckedIn ? 1 : 0,
          item.workspaceId,
          item.checkedInAt || null
        ]
      );
    }

    // Re-enable foreign key constraints
    await pool!.query("SET FOREIGN_KEY_CHECKS = 1");
    console.log("🎉 SUCCESS: Synced in-memory cache to local MySQL Database successfully!");
  } catch (error) {
    console.error("❌ ERROR: Failed synchronizing memory cache to MySQL:", error);
  }
}
