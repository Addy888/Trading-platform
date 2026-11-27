const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function verifyTables() {
  try {
    console.log('Checking support ticket tables...\n');

    // Try to query each table with a count
    const checks = [
      { name: 'SupportTicket', model: prisma.supportTicket },
      { name: 'SupportMessage', model: prisma.supportMessage },
      { name: 'TicketInternalNote', model: prisma.ticketInternalNote },
      { name: 'TicketStatusHistory', model: prisma.ticketStatusHistory },
      { name: 'TicketEscalation', model: prisma.ticketEscalation },
      { name: 'SupportAttachment', model: prisma.supportAttachment },
    ];

    for (const check of checks) {
      try {
        const count = await check.model.count();
        console.log(`✓ ${check.name} table exists (${count} records)`);
      } catch (error) {
        console.error(`✗ ${check.name} table NOT found: ${error.message}`);
      }
    }

    console.log('\n✓ Database verification complete');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

verifyTables();
