-- QRFusion SaaS Platform - MySQL / XAMPP Database Schema
-- --------------------------------------------------------

CREATE DATABASE IF NOT EXISTS `qrfusion` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `qrfusion`;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `passwordHash` VARCHAR(255) NOT NULL,
  `salt` VARCHAR(50) NOT NULL,
  `createdAt` DATETIME NOT NULL,
  `avatar` VARCHAR(500) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Workspaces Table (SaaS Tenant)
CREATE TABLE IF NOT EXISTS `workspaces` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL UNIQUE,
  `whiteLabel` JSON DEFAULT NULL,
  `plan` VARCHAR(50) DEFAULT 'pro',
  `createdAt` DATETIME NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Sessions Table
CREATE TABLE IF NOT EXISTS `sessions` (
  `token` VARCHAR(100) NOT NULL,
  `userId` VARCHAR(50) NOT NULL,
  `expiresAt` BIGINT NOT NULL,
  PRIMARY KEY (`token`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Workspace Members Table
CREATE TABLE IF NOT EXISTS `members` (
  `id` VARCHAR(50) NOT NULL,
  `workspaceId` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `role` VARCHAR(50) DEFAULT 'editor',
  `avatar` VARCHAR(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_members_workspace` FOREIGN KEY (`workspaceId`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Short Links Table (associated with QRs or independent URL Shortener)
CREATE TABLE IF NOT EXISTS `short_links` (
  `id` VARCHAR(50) NOT NULL,
  `alias` VARCHAR(100) NOT NULL UNIQUE,
  `originalUrl` TEXT NOT NULL,
  `workspaceId` VARCHAR(50) NOT NULL,
  `title` VARCHAR(200) DEFAULT NULL,
  `clicks` INT DEFAULT 0,
  `createdAt` DATETIME NOT NULL,
  `expiresAt` VARCHAR(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_short_links_workspace` FOREIGN KEY (`workspaceId`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. QR Codes Table
CREATE TABLE IF NOT EXISTS `qr_codes` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `type` VARCHAR(50) NOT NULL,
  `workspaceId` VARCHAR(50) NOT NULL,
  `isDynamic` TINYINT(1) DEFAULT 1,
  `destinationUrl` TEXT DEFAULT NULL,
  `staticContent` TEXT DEFAULT NULL,
  `shortUrlId` VARCHAR(50) DEFAULT NULL,
  `design` JSON DEFAULT NULL,
  `scanCount` INT DEFAULT 0,
  `createdAt` DATETIME NOT NULL,
  `isActive` TINYINT(1) DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_qr_codes_workspace` FOREIGN KEY (`workspaceId`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Landing Pages Table
CREATE TABLE IF NOT EXISTS `landing_pages` (
  `id` VARCHAR(50) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `slug` VARCHAR(100) NOT NULL UNIQUE,
  `workspaceId` VARCHAR(50) NOT NULL,
  `blocks` JSON DEFAULT NULL,
  `theme` JSON DEFAULT NULL,
  `createdAt` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_landing_pages_workspace` FOREIGN KEY (`workspaceId`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Bio Links Table
CREATE TABLE IF NOT EXISTS `bio_links` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(150) DEFAULT NULL,
  `slug` VARCHAR(100) NOT NULL UNIQUE,
  `workspaceId` VARCHAR(50) NOT NULL,
  `profileImage` VARCHAR(500) DEFAULT NULL,
  `bioText` TEXT DEFAULT NULL,
  `items` JSON DEFAULT NULL,
  `theme` JSON DEFAULT NULL,
  `clicks` INT DEFAULT 0,
  `createdAt` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_bio_links_workspace` FOREIGN KEY (`workspaceId`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Analytics Scan Table
CREATE TABLE IF NOT EXISTS `analytics` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `qrId` VARCHAR(50) DEFAULT NULL,
  `shortLinkId` VARCHAR(50) DEFAULT NULL,
  `timestamp` DATETIME NOT NULL,
  `ip` VARCHAR(45) DEFAULT NULL,
  `userAgent` VARCHAR(500) DEFAULT NULL,
  `country` VARCHAR(100) DEFAULT NULL,
  `city` VARCHAR(100) DEFAULT NULL,
  `device` VARCHAR(100) DEFAULT NULL,
  `referrer` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. API Keys Table
CREATE TABLE IF NOT EXISTS `api_keys` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `key` VARCHAR(100) NOT NULL UNIQUE,
  `workspaceId` VARCHAR(50) NOT NULL,
  `createdAt` DATETIME NOT NULL,
  `lastUsedAt` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_api_keys_workspace` FOREIGN KEY (`workspaceId`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Assets Table
CREATE TABLE IF NOT EXISTS `assets` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `type` VARCHAR(100) DEFAULT NULL,
  `location` VARCHAR(150) DEFAULT NULL,
  `status` VARCHAR(50) DEFAULT 'available',
  `serialNumber` VARCHAR(100) DEFAULT NULL,
  `lastInspected` VARCHAR(50) DEFAULT NULL,
  `workspaceId` VARCHAR(50) NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_assets_workspace` FOREIGN KEY (`workspaceId`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Event Tickets Table
CREATE TABLE IF NOT EXISTS `tickets` (
  `id` VARCHAR(50) NOT NULL,
  `eventName` VARCHAR(150) NOT NULL,
  `ticketCode` VARCHAR(100) NOT NULL UNIQUE,
  `attendeeName` VARCHAR(100) NOT NULL,
  `attendeeEmail` VARCHAR(191) NOT NULL,
  `isCheckedIn` TINYINT(1) DEFAULT 0,
  `workspaceId` VARCHAR(50) NOT NULL,
  `createdAt` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_tickets_workspace` FOREIGN KEY (`workspaceId`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- --------------------------------------------------------
-- SEED INITIAL DATA
-- --------------------------------------------------------

-- Default user: Software Architect (j.elqelai@gmail.com / Password: Architect123!)
-- Hash generated using pbkdf2 with salt 'fbf39c57d76f0d7e63b65e9dc36f0dbf' and password 'Architect123!'
INSERT INTO `users` (`id`, `name`, `email`, `passwordHash`, `salt`, `createdAt`, `avatar`) 
VALUES (
  'usr_j_elqelai', 
  'Software Architect', 
  'j.elqelai@gmail.com', 
  '0a5521b3f7e59392e21074e64f7b6bcf64dfd60ebfe6790937a0e6cd1649280b1812bb15f5bc9e2730bf1834ea6cf7bd1343729e2bc896e38b02fc618fd5349e', 
  'fbf39c57d76f0d7e63b65e9dc36f0dbf', 
  NOW(), 
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
) ON DUPLICATE KEY UPDATE `id`=`id`;

-- Default Workspace (Tenant)
INSERT INTO `workspaces` (`id`, `name`, `slug`, `whiteLabel`, `plan`, `createdAt`) 
VALUES (
  'work_default', 
  'Vogue Paris Agency', 
  'vogue-paris-agency', 
  '{"brandColor": "#851e1e", "companyName": "Vogue Paris Agency", "customSMTP": false, "customDomain": "qr.vogue.fr", "domainStatus": "active"}', 
  'enterprise', 
  NOW()
) ON DUPLICATE KEY UPDATE `id`=`id`;

-- Workspace members
INSERT INTO `members` (`id`, `workspaceId`, `name`, `email`, `role`, `avatar`) 
VALUES 
  ('mem_1', 'work_default', 'Software Architect', 'j.elqelai@gmail.com', 'owner', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'),
  ('mem_2', 'work_default', 'Alex Mercer', 'alex@qrfusion.co', 'admin', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'),
  ('mem_3', 'work_default', 'Mia Wong', 'mia@qrfusion.co', 'editor', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- Default API Key
INSERT INTO `api_keys` (`id`, `name`, `key`, `workspaceId`, `createdAt`, `lastUsedAt`)
VALUES (
  'key_1',
  'Production API Key',
  'qrf_live_83ba9c04df1a2e41',
  'work_default',
  SUBDATE(NOW(), INTERVAL 15 DAY),
  SUBDATE(NOW(), INTERVAL 2 HOUR)
) ON DUPLICATE KEY UPDATE `id`=`id`;

-- Default QR Code
INSERT INTO `qr_codes` (`id`, `name`, `type`, `workspaceId`, `isDynamic`, `destinationUrl`, `staticContent`, `shortUrlId`, `design`, `scanCount`, `createdAt`, `isActive`)
VALUES (
  'qr_menu',
  'La Piazza Menu',
  'RESTAURANT',
  'work_default',
  1,
  '/l/piazza-menu',
  'La Piazza Italian Restaurant Digital Menu',
  'link_menu',
  '{"bgColor": "#fffcf7", "dotsColor": "#851e1e", "eyesColor": "#22421b", "logoSize": 0.18, "dotsStyle": "classy", "eyesStyle": "leaf", "frameColor": "#851e1e", "frameStyle": "sticker", "logoMargin": true, "frameTextColor": "#ffffff", "bgGradientType": "none", "eyesInnerColor": "#851e1e", "eyesOuterColor": "#22421b", "isCustomEyeColor": true, "errorCorrectionLevel": "H"}',
  148,
  SUBDATE(NOW(), INTERVAL 30 DAY),
  1
) ON DUPLICATE KEY UPDATE `id`=`id`;
