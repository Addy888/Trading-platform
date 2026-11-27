-- Manager Panel Schema Implementation

-- Step 1: Update Role enum to include SUPER_ADMIN and MANAGER
-- This is handled by the schema definition (Prisma manages enums)

-- Step 2: Create Manager table
CREATE TABLE IF NOT EXISTS `managers` (
  `id` varchar(36) PRIMARY KEY,
  `managerId` varchar(50) NOT NULL UNIQUE,
  `email` varchar(255) NOT NULL UNIQUE,
  `passwordHash` varchar(255) NOT NULL,
  `firstName` varchar(255) NOT NULL,
  `lastName` varchar(255) NOT NULL,
  `phone` varchar(20),
  `status` ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  `requiresPasswordChange` boolean NOT NULL DEFAULT TRUE,
  `lastLoginAt` datetime,
  `lastLoginIp` varchar(45),
  `createdByAdminId` varchar(36) NOT NULL,
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_status` (`status`),
  INDEX `idx_email` (`email`),
  INDEX `idx_createdAt` (`createdAt`),
  CONSTRAINT `fk_managers_admin` FOREIGN KEY (`createdByAdminId`) REFERENCES `users`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Step 3: Create Manager Permissions table
CREATE TABLE IF NOT EXISTS `manager_permissions` (
  `id` varchar(36) PRIMARY KEY,
  `managerId` varchar(36) NOT NULL,
  `permission` varchar(100) NOT NULL,
  `granted` boolean NOT NULL DEFAULT TRUE,
  `grantedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `grantedBy` varchar(36) NOT NULL,
  INDEX `idx_managerId` (`managerId`),
  UNIQUE KEY `uk_manager_permission` (`managerId`, `permission`),
  CONSTRAINT `fk_manager_perm_manager` FOREIGN KEY (`managerId`) REFERENCES `managers`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_manager_perm_admin` FOREIGN KEY (`grantedBy`) REFERENCES `users`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Step 4: Create User Manager Assignment table
CREATE TABLE IF NOT EXISTS `user_manager_assignments` (
  `id` varchar(36) PRIMARY KEY,
  `managerId` varchar(36) NOT NULL,
  `userId` varchar(36) NOT NULL UNIQUE,
  `assignedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `assignedBy` varchar(36) NOT NULL,
  `notes` longtext,
  INDEX `idx_managerId` (`managerId`),
  INDEX `idx_userId` (`userId`),
  UNIQUE KEY `uk_manager_user` (`managerId`, `userId`),
  CONSTRAINT `fk_assign_manager` FOREIGN KEY (`managerId`) REFERENCES `managers`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_assign_user` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_assign_admin` FOREIGN KEY (`assignedBy`) REFERENCES `users`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Step 5: Create Manager Audit Log table
CREATE TABLE IF NOT EXISTS `manager_audit_logs` (
  `id` varchar(36) PRIMARY KEY,
  `managerId` varchar(36) NOT NULL,
  `action` varchar(100) NOT NULL,
  `entityType` varchar(50),
  `entityId` varchar(36),
  `metadata` json,
  `ipAddress` varchar(45),
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_manager_createdAt` (`managerId`, `createdAt`),
  INDEX `idx_action_createdAt` (`action`, `createdAt`),
  INDEX `idx_manager_action` (`managerId`, `action`),
  CONSTRAINT `fk_audit_manager` FOREIGN KEY (`managerId`) REFERENCES `managers`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Step 6: Create Manager Login History table
CREATE TABLE IF NOT EXISTS `manager_login_history` (
  `id` varchar(36) PRIMARY KEY,
  `managerId` varchar(36) NOT NULL,
  `ipAddress` varchar(45),
  `userAgent` longtext,
  `loginAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `logoutAt` datetime,
  `success` boolean NOT NULL DEFAULT TRUE,
  `failureReason` longtext,
  INDEX `idx_manager_loginAt` (`managerId`, `loginAt`),
  INDEX `idx_managerId` (`managerId`),
  CONSTRAINT `fk_login_manager` FOREIGN KEY (`managerId`) REFERENCES `managers`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Note: The Role enum update and User table modifications are handled by Prisma schema
-- When Prisma runs, it will automatically:
-- 1. Add SUPER_ADMIN and MANAGER to the Role enum
-- 2. Add any necessary columns to the users table
