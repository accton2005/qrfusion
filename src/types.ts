export enum QRCodeType {
  URL = "url",
  TEXT = "text",
  WIFI = "wifi",
  EMAIL = "email",
  SMS = "sms",
  PHONE = "phone",
  VCARD = "vcard",
  MAPS = "maps",
  STRIPE = "stripe",
  CRYPTO = "crypto",
  SOCIAL = "social",
  RESTAURANT = "restaurant",
  FILE = "file"
}

export type QRStyleType = "square" | "dots" | "rounded" | "extra-rounded" | "classy" | "classy-rounded";
export type QREyeStyleType = "square" | "circle" | "rounded" | "leaf" | "shield" | "elegant";

export interface QRDesign {
  dotsColor: string;
  dotsStyle: QRStyleType;
  eyesColor: string;
  eyesStyle: QREyeStyleType;
  bgColor: string;
  bgGradientType: "none" | "linear" | "radial";
  bgGradientStart?: string;
  bgGradientEnd?: string;
  logoUrl?: string;
  logoSize: number; // 0.1 to 0.3
  logoMargin: boolean;
  frameStyle: "none" | "simple" | "badge" | "sticker" | "bubble";
  frameText?: string;
  frameColor?: string;
  frameTextColor?: string;
  isCustomEyeColor: boolean;
  eyesOuterColor?: string;
  eyesInnerColor?: string;
  errorCorrectionLevel: "L" | "M" | "Q" | "H";
}

export interface QRCodeItem {
  id: string;
  name: string;
  type: QRCodeType;
  workspaceId: string;
  isDynamic: boolean;
  destinationUrl: string; // The redirect URL for dynamic QR or direct URL for static QR
  staticContent: string; // Used for static text, wifi, vcard info, maps, etc.
  shortUrlId?: string; // Reference to shortener link if dynamic
  design: QRDesign;
  scanCount: number;
  createdAt: string;
  expiresAt?: string;
  scanLimit?: number;
  password?: string;
  isActive: boolean;
}

export interface ShortLink {
  id: string;
  alias: string;
  originalUrl: string;
  workspaceId: string;
  title: string;
  clicks: number;
  createdAt: string;
  expiresAt?: string;
  password?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

export interface LandingBlock {
  id: string;
  type: "hero" | "gallery" | "video" | "pricing" | "testimonials" | "contact" | "social" | "vcard" | "menu-item" | "text" | "button" | "divider";
  content: any;
}

export interface LandingPage {
  id: string;
  title: string;
  slug: string;
  workspaceId: string;
  blocks: LandingBlock[];
  theme: {
    fontFamily: string;
    bgColor: string;
    textColor: string;
    accentColor: string;
    cardBg: string;
    buttonRadius: string;
  };
  isPublished: boolean;
  createdAt: string;
  views: number;
}

export interface BioLinkItem {
  id: string;
  type: "link" | "header" | "social" | "vcard" | "youtube" | "spotify";
  title: string;
  url: string;
  icon?: string;
  isActive: boolean;
}

export interface BioLink {
  id: string;
  title: string;
  slug: string;
  workspaceId: string;
  profileImage?: string;
  bioText?: string;
  items: BioLinkItem[];
  theme: {
    bgColor: string;
    textColor: string;
    buttonBg: string;
    buttonTextColor: string;
    buttonStyle: "flat" | "rounded" | "shadow" | "outline";
    fontFamily: string;
  };
  createdAt: string;
  views: number;
}

export interface AnalyticsScan {
  id: string;
  qrId?: string;
  shortLinkId?: string;
  landingPageId?: string;
  bioLinkId?: string;
  timestamp: string;
  country: string;
  city: string;
  browser: string;
  os: string;
  device: "desktop" | "mobile" | "tablet";
  language: string;
  referrer: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  whiteLabel: {
    customDomain?: string;
    domainStatus: "none" | "pending" | "active";
    brandColor: string;
    companyName: string;
    customSMTP: boolean;
    smtpHost?: string;
  };
  plan: "free" | "pro" | "enterprise";
  createdAt: string;
}

export interface WorkspaceMember {
  id: string;
  workspaceId?: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "editor" | "viewer";
  avatar?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export interface APIKey {
  id: string;
  name: string;
  key: string;
  workspaceId: string;
  createdAt: string;
  lastUsedAt?: string;
}

export interface AssetTracked {
  id: string;
  name: string;
  sku: string;
  workspaceId: string;
  status: "available" | "checked_out" | "maintenance" | "retired";
  assignedTo?: string;
  lastCheckedAt?: string;
  location?: string;
  notes?: string;
}

export type AssetTrackerItem = AssetTracked;

export interface EventTicket {
  id: string;
  eventName: string;
  attendeeName: string;
  attendeeEmail: string;
  workspaceId: string;
  ticketCode: string;
  isCheckedIn: boolean;
  checkedInAt?: string;
}

export interface TicketAttendee {
  id: string;
  name: string;
  email: string;
  ticketType: string;
  checkedIn: boolean;
}

export type DomainStatus = "none" | "pending" | "active";
