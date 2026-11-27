-- Step 1: Create User records for existing Managers
-- For each manager without a corresponding user, create one
INSERT INTO users (
  id,
  email,
  passwordHash,
  firstName,
  lastName,
  phone,
  country,
  role,
  isEmailVerified,
  isActive,
  createdAt,
  updatedAt
)
SELECT
  UUID(),
  m.email,
  m.passwordHash,
  m.firstName,
  m.lastName,
  m.phone,
  NULL,
  'MANAGER',
  true,
  CASE WHEN m.status = 'ACTIVE' THEN true ELSE false END,
  m.createdAt,
  m.updatedAt
FROM managers m
WHERE NOT EXISTS (
  SELECT 1 FROM users u WHERE u.email = m.email
);

-- Step 2: Add userId column temporarily as nullable
ALTER TABLE managers ADD COLUMN userId VARCHAR(191);

-- Step 3: Link each manager to its corresponding user by email
UPDATE managers m
SET m.userId = (
  SELECT u.id FROM users u WHERE u.email = m.email LIMIT 1
)
WHERE m.userId IS NULL AND m.email IN (SELECT email FROM users WHERE role = 'MANAGER');

-- Step 4: Create unique index on userId
ALTER TABLE managers ADD CONSTRAINT managers_userId_key UNIQUE (userId);

-- Step 5: Add foreign key constraint
ALTER TABLE managers ADD CONSTRAINT managers_userId_fkey
FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE;

-- Step 6: Remove old columns from managers table (email, passwordHash, firstName, lastName, phone)
-- These are now stored in the users table
ALTER TABLE managers DROP COLUMN email;
ALTER TABLE managers DROP COLUMN passwordHash;
ALTER TABLE managers DROP COLUMN firstName;
ALTER TABLE managers DROP COLUMN lastName;
ALTER TABLE managers DROP COLUMN phone;

-- Step 7: Update User to have manager relation
-- This is handled by Prisma automatically via the schema

-- Add index on userId for manager queries
ALTER TABLE managers ADD INDEX managers_userId_idx (userId);
