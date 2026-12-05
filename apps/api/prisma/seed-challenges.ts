import { PrismaClient, ChallengeStatus, ChallengeType, RuleType } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import * as dotenv from 'dotenv';
import Decimal from 'decimal.js';

dotenv.config();

const adapter = new PrismaMariaDb({
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'trading_app',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'tradeing_db',
  allowPublicKeyRetrieval: true,
  connectionLimit: 10,
  acquireTimeout: 10000,
  idleTimeout: 60000,
});

const prisma = new PrismaClient({ adapter });

// Challenge pricing matrix from requirements
const CHALLENGE_MATRIX = [
  { accountSize: 5000, twoStep: 19, oneStep: 27, instantFunding: 49 },
  { accountSize: 10000, twoStep: 32, oneStep: 45, instantFunding: 79 },
  { accountSize: 25000, twoStep: 79, oneStep: 99, instantFunding: 189 },
  { accountSize: 50000, twoStep: 139, oneStep: 179, instantFunding: 399 },
  { accountSize: 100000, twoStep: 219, oneStep: 269, instantFunding: 799 },
];

async function getOrCreateRuleSet(
  name: string,
  profitTarget: number,
  dailyLoss: number,
  maxDrawdown: number,
  minTradingDays: number,
) {
  let ruleSet = await prisma.ruleSet.findFirst({
    where: { name },
  });

  if (ruleSet) {
    return ruleSet;
  }

  // Create rule set with rules
  const rules = await Promise.all([
    // Profit Target Rule
    prisma.tradingRule.create({
      data: {
        name: `Profit Target ${profitTarget}%`,
        type: RuleType.PROFIT_TARGET,
        value: new Decimal(profitTarget),
        isPercentage: true,
        isActive: true,
      },
    }),
    // Daily Loss Rule
    prisma.tradingRule.create({
      data: {
        name: `Daily Loss Limit ${dailyLoss}%`,
        type: RuleType.DAILY_LOSS,
        value: new Decimal(dailyLoss),
        isPercentage: true,
        isActive: true,
      },
    }),
    // Max Drawdown Rule
    prisma.tradingRule.create({
      data: {
        name: `Max Drawdown ${maxDrawdown}%`,
        type: RuleType.MAX_DRAWDOWN,
        value: new Decimal(maxDrawdown),
        isPercentage: true,
        isActive: true,
      },
    }),
    // Min Trading Days Rule
    prisma.tradingRule.create({
      data: {
        name: `Minimum Trading Days ${minTradingDays}`,
        type: RuleType.MIN_TRADING_DAYS,
        value: new Decimal(minTradingDays),
        isPercentage: false,
        isActive: true,
      },
    }),
  ]);

  ruleSet = await prisma.ruleSet.create({
    data: {
      name,
      description: `Rule set for ${name}`,
      isActive: true,
      ruleSetRules: {
        create: rules.map((rule) => ({
          ruleId: rule.id,
        })),
      },
    },
    include: {
      ruleSetRules: {
        include: {
          rule: true,
        },
      },
    },
  });

  return ruleSet;
}

async function main() {
  console.log('🌱 Seeding Challenge Plans...\n');

  let createdCount = 0;
  let existingCount = 0;
  let displayOrder = 0;

  // Define challenge rules (same for all sizes/types in this version)
  const standardRules = {
    profitTarget: 10, // 10% profit target
    dailyLoss: 5, // 5% daily loss limit
    maxDrawdown: 10, // 10% max drawdown
    minTradingDays: 1, // Minimum 1 trading day
  };

  for (const item of CHALLENGE_MATRIX) {
    const accountSize = item.accountSize;

    // Create rule set for this account size
    const ruleSet = await getOrCreateRuleSet(
      `Rules - $${accountSize} Account`,
      standardRules.profitTarget,
      standardRules.dailyLoss,
      standardRules.maxDrawdown,
      standardRules.minTradingDays,
    );

    // Create three challenge types for this account size
    const challenges = [
      {
        name: `${accountSize === 5000 ? 'Starter' : accountSize === 10000 ? 'Intermediate' : accountSize === 25000 ? 'Advanced' : accountSize === 50000 ? 'Expert' : 'Master'} Challenge - 2-Step ($${accountSize})`,
        type: ChallengeType.TWO_STEP,
        price: item.twoStep,
        order: displayOrder++,
      },
      {
        name: `${accountSize === 5000 ? 'Starter' : accountSize === 10000 ? 'Intermediate' : accountSize === 25000 ? 'Advanced' : accountSize === 50000 ? 'Expert' : 'Master'} Challenge - 1-Step ($${accountSize})`,
        type: ChallengeType.ONE_STEP,
        price: item.oneStep,
        order: displayOrder++,
      },
      {
        name: `${accountSize === 5000 ? 'Starter' : accountSize === 10000 ? 'Intermediate' : accountSize === 25000 ? 'Advanced' : accountSize === 50000 ? 'Expert' : 'Master'} Challenge - Instant ($${accountSize})`,
        type: ChallengeType.INSTANT_FUNDING,
        price: item.instantFunding,
        order: displayOrder++,
      },
    ];

    for (const challenge of challenges) {
      const existing = await prisma.challengePlan.findFirst({
        where: {
          name: challenge.name,
        },
      });

      if (existing) {
        console.log(`⏭️  Challenge already exists: ${challenge.name}`);
        existingCount++;
        continue;
      }

      const plan = await prisma.challengePlan.create({
        data: {
          name: challenge.name,
          description: `${challenge.type} challenge with $${accountSize} account size`,
          accountSize: new Decimal(accountSize),
          price: new Decimal(challenge.price),
          currency: 'USD',
          challengeType: challenge.type,
          status: ChallengeStatus.ACTIVE,
          displayOrder: challenge.order,
          isFeatured: accountSize === 25000 || accountSize === 50000, // Feature mid-tier challenges
          ruleSetId: ruleSet.id,
        },
      });

      console.log(
        `✅ Created: ${challenge.name} - $${challenge.price} (Type: ${challenge.type})`,
      );
      createdCount++;
    }
  }

  console.log(`\n📊 Seed Summary:`);
  console.log(`   - Created: ${createdCount} challenges`);
  console.log(`   - Existing: ${existingCount} challenges`);
  console.log(`\n✨ Challenge Store is ready!\n`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding challenges:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
