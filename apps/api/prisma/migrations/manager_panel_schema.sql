-- Add Manager models for Manager Panel functionality

-- Manager table
CREATE TABLE managers (
  id VARCHAR(36) PRIMARY KEY,
  managerId VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  passwordHash VARCHAR(255) NOT NULL,
  firstName VARCHAR(255) NOT NULL,
  lastName VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  status ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  requiresPasswordChange BOOLEAN NOT NULL DEFAULT TRUE,
  lastLoginAt DATETIME,
  lastLoginIp VARCHAR(45),
  createdByAdminId VARCHAR(36) NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_email (email),
  INDEX idx_createdAt (createdAt),
  CONSTRAINT fk_managers_admin FOREIGN KEY (createdByAdminId) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Manager Permissions table
CREATE TABLE manager_permissions (
  id VARCHAR(36) PRIMARY KEY,
  managerId VARCHAR(36) NOT NULL,
  permission VARCHAR(100) NOT NULL,
  granted BOOLEAN NOT NULL DEFAULT TRUE,
  grantedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  grantedBy VARCHAR(36) NOT NULL,
  INDEX idx_managerId (managerId),
  UNIQUE KEY uk_manager_permission (managerId, permission),
  CONSTRAINT fk_manager_perm_manager FOREIGN KEY (managerId) REFERENCES managers(id) ON DELETE CASCADE,
  CONSTRAINT fk_manager_perm_admin FOREIGN KEY (grantedBy) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User Manager Assignment table
CREATE TABLE user_manager_assignments (
  id VARCHAR(36) PRIMARY KEY,
  managerId VARCHAR(36) NOT NULL,
  userId VARCHAR(36) NOT NULL,
  assignedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  assignedBy VARCHAR(36) NOT NULL,
  notes LONGTEXT,
  INDEX idx_managerId (managerId),
  INDEX idx_userId (userId),
  UNIQUE KEY uk_manager_user (managerId, userId),
  CONSTRAINT fk_assign_manager FOREIGN KEY (managerId) REFERENCES managers(id) ON DELETE CASCADE,
  CONSTRAINT fk_assign_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_assign_admin FOREIGN KEY (assignedBy) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Manager Audit Log table
CREATE TABLE manager_audit_logs (
  id VARCHAR(36) PRIMARY KEY,
  managerId VARCHAR(36) NOT NULL,
  action VARCHAR(100) NOT NULL,
  entityType VARCHAR(50),
  entityId VARCHAR(36),
  metadata JSON,
  ipAddress VARCHAR(45),
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_manager_createdAt (managerId, createdAt),
  INDEX idx_action_createdAt (action, createdAt),
  INDEX idx_manager_action (managerId, action),
  CONSTRAINT fk_audit_manager FOREIGN KEY (managerId) REFERENCES managers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Manager Login History table
CREATE TABLE manager_login_history (
  id VARCHAR(36) PRIMARY KEY,
  managerId VARCHAR(36) NOT NULL,
  ipAddress VARCHAR(45),
  userAgent LONGTEXT,
  loginAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  logoutAt DATETIME,
  success BOOLEAN NOT NULL DEFAULT TRUE,
  failureReason LONGTEXT,
  INDEX idx_manager_loginAt (managerId, loginAt),
  INDEX idx_managerId (managerId),
  CONSTRAINT fk_login_manager FOREIGN KEY (managerId) REFERENCES managers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Update users table to add manager reference (if not already present)
ALTER TABLE users 
ADD COLUMN assignedManagerId VARCHAR(36),
ADD INDEX idx_assignedManager (assignedManagerId),
ADD CONSTRAINT fk_user_manager FOREIGN KEY (assignedManagerId) REFERENCES managers(id) ON DELETE SET NULL;
