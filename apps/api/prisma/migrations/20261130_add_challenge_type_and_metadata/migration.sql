-- Add ChallengeType enum and new fields to challenge_plans
ALTER TABLE `challenge_plans` 
ADD COLUMN `challengeType` ENUM('TWO_STEP', 'ONE_STEP', 'INSTANT_FUNDING') NOT NULL DEFAULT 'TWO_STEP' AFTER `currency`,
ADD COLUMN `displayOrder` INTEGER NOT NULL DEFAULT 0 AFTER `status`,
ADD COLUMN `isFeatured` BOOLEAN NOT NULL DEFAULT false AFTER `displayOrder`;

-- Create index for display order and featured status
CREATE INDEX `challenge_plans_displayOrder_idx` ON `challenge_plans`(`displayOrder`);
CREATE INDEX `challenge_plans_isFeatured_idx` ON `challenge_plans`(`isFeatured`);
CREATE INDEX `challenge_plans_status_idx` ON `challenge_plans`(`status`);
