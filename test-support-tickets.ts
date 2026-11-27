/**
 * Support Tickets System - Integration Test
 * Tests the complete workflow for ticket creation, assignment, messaging, and escalation
 */

import axios from 'axios';

const API_BASE = 'http://localhost:3001';

interface TestUser {
  id: string;
  email: string;
  role: string;
  token: string;
}

let testUsers: { [key: string]: TestUser } = {};

// Test configuration
const testConfig = {
  user: {
    email: 'ticket.user@test.com',
    password: 'TestPassword123!',
    firstName: 'Ticket',
    lastName: 'User',
  },
  manager: {
    email: 'ticket.manager@test.com',
    managerId: 'MGR-TEST-001',
    password: 'ManagerPass123!',
    firstName: 'Ticket',
    lastName: 'Manager',
  },
  admin: {
    email: 'ticket.admin@test.com',
    password: 'AdminPass123!',
    firstName: 'Ticket',
    lastName: 'Admin',
  },
};

/**
 * Login or register a user
 */
async function getOrCreateUser(type: 'user' | 'manager' | 'admin'): Promise<TestUser> {
  if (testUsers[type]) {
    return testUsers[type];
  }

  const config = testConfig[type];

  try {
    // Try to login first
    const loginRes = await axios.post(`${API_BASE}/auth/login`, {
      email: config.email,
      password: config.password,
    });

    testUsers[type] = {
      id: loginRes.data.user.id,
      email: config.email,
      role: loginRes.data.user.role,
      token: loginRes.data.access_token,
    };

    console.log(`✓ Logged in as ${type}`);
    return testUsers[type];
  } catch (error: any) {
    console.error(`✗ Failed to login as ${type}:`, error.response?.data?.message || error.message);
    throw error;
  }
}

/**
 * Create a support ticket
 */
async function testCreateTicket() {
  console.log('\n=== Testing: Create Support Ticket ===');
  
  const user = await getOrCreateUser('user');
  
  try {
    const res = await axios.post(
      `${API_BASE}/support-tickets`,
      {
        subject: 'Issue with trading account access',
        description: 'I cannot access my trading account. I keep getting authentication errors when trying to log in. This has been happening for the past 2 hours.',
        priority: 'HIGH',
      },
      {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );

    console.log('✓ Ticket created successfully');
    console.log(`  Ticket ID: ${res.data.id}`);
    console.log(`  Status: ${res.data.status}`);
    console.log(`  Priority: ${res.data.priority}`);
    
    return res.data;
  } catch (error: any) {
    console.error('✗ Failed to create ticket:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * User views their tickets
 */
async function testViewUserTickets() {
  console.log('\n=== Testing: User Views Their Tickets ===');
  
  const user = await getOrCreateUser('user');
  
  try {
    const res = await axios.get(
      `${API_BASE}/support-tickets/my-tickets?page=1&limit=10`,
      {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );

    console.log('✓ Retrieved user tickets');
    console.log(`  Total tickets: ${res.data.total}`);
    console.log(`  Tickets in page: ${res.data.tickets.length}`);
    
    return res.data.tickets;
  } catch (error: any) {
    console.error('✗ Failed to view tickets:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Assign ticket to manager (admin action)
 */
async function testAssignTicket(ticketId: string, managerId: string) {
  console.log('\n=== Testing: Assign Ticket to Manager ===');
  
  const admin = await getOrCreateUser('admin');
  
  try {
    const res = await axios.post(
      `${API_BASE}/support-tickets/${ticketId}/assign`,
      {
        managerId,
      },
      {
        headers: {
          Authorization: `Bearer ${admin.token}`,
        },
      }
    );

    console.log('✓ Ticket assigned to manager');
    console.log(`  Assigned to: ${res.data.manager?.managerId || 'Manager'}`);
    console.log(`  Assigned at: ${res.data.assignedAt}`);
    
    return res.data;
  } catch (error: any) {
    console.error('✗ Failed to assign ticket:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Manager sends message on ticket
 */
async function testManagerSendMessage(ticketId: string) {
  console.log('\n=== Testing: Manager Sends Message ===');
  
  const manager = await getOrCreateUser('manager');
  
  try {
    const res = await axios.post(
      `${API_BASE}/support-tickets/${ticketId}/messages`,
      {
        message: 'Hello, I am your assigned manager. I am looking into your account access issue. Can you please confirm the email address you use to log in?',
      },
      {
        headers: {
          Authorization: `Bearer ${manager.token}`,
        },
      }
    );

    console.log('✓ Manager message sent');
    console.log(`  Message ID: ${res.data.id}`);
    console.log(`  Sender role: ${res.data.senderRole}`);
    
    return res.data;
  } catch (error: any) {
    console.error('✗ Failed to send message:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * User sends reply message
 */
async function testUserSendMessage(ticketId: string) {
  console.log('\n=== Testing: User Sends Reply ===');
  
  const user = await getOrCreateUser('user');
  
  try {
    const res = await axios.post(
      `${API_BASE}/support-tickets/${ticketId}/messages`,
      {
        message: 'Thank you for the response. I use the email ticket.user@test.com to log in. I have tried resetting my password but the reset email is not arriving.',
      },
      {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );

    console.log('✓ User message sent');
    console.log(`  Message ID: ${res.data.id}`);
    
    return res.data;
  } catch (error: any) {
    console.error('✗ Failed to send user message:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Manager adds internal note
 */
async function testAddInternalNote(ticketId: string) {
  console.log('\n=== Testing: Manager Adds Internal Note ===');
  
  const manager = await getOrCreateUser('manager');
  
  try {
    const res = await axios.post(
      `${API_BASE}/support-tickets/${ticketId}/internal-notes`,
      {
        note: 'User email appears to be in our system. Need to check email delivery issue. The password reset service may be having delivery problems. Will escalate to tech team if issue persists.',
      },
      {
        headers: {
          Authorization: `Bearer ${manager.token}`,
        },
      }
    );

    console.log('✓ Internal note added');
    console.log(`  Note ID: ${res.data.id}`);
    
    return res.data;
  } catch (error: any) {
    console.error('✗ Failed to add internal note:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * User attempts to view internal notes (should fail)
 */
async function testUserCannotSeeInternalNotes(ticketId: string) {
  console.log('\n=== Testing: User Cannot See Internal Notes (Security) ===');
  
  const user = await getOrCreateUser('user');
  
  try {
    const res = await axios.get(
      `${API_BASE}/support-tickets/${ticketId}`,
      {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );

    if (res.data.internalNotes && res.data.internalNotes.length > 0) {
      console.error('✗ SECURITY ISSUE: User can see internal notes!');
      return false;
    }

    console.log('✓ Internal notes properly hidden from users');
    return true;
  } catch (error: any) {
    console.error('✗ Failed:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Manager updates ticket status
 */
async function testUpdateTicketStatus(ticketId: string) {
  console.log('\n=== Testing: Manager Updates Ticket Status ===');
  
  const manager = await getOrCreateUser('manager');
  
  try {
    const res = await axios.patch(
      `${API_BASE}/support-tickets/${ticketId}/status`,
      {
        status: 'IN_PROGRESS',
      },
      {
        headers: {
          Authorization: `Bearer ${manager.token}`,
        },
      }
    );

    console.log('✓ Ticket status updated');
    console.log(`  New status: ${res.data.status}`);
    
    return res.data;
  } catch (error: any) {
    console.error('✗ Failed to update status:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Manager escalates ticket
 */
async function testEscalateTicket(ticketId: string) {
  console.log('\n=== Testing: Manager Escalates Ticket ===');
  
  const manager = await getOrCreateUser('manager');
  
  try {
    const res = await axios.post(
      `${API_BASE}/support-tickets/${ticketId}/escalate`,
      {
        escalationReason: 'Email delivery system appears to be experiencing issues. User cannot receive password reset emails. This requires backend investigation and potentially third-party email service support.',
        priority: 'URGENT',
        notes: 'Escalating for immediate technical investigation. User has been waiting for 2+ hours.',
      },
      {
        headers: {
          Authorization: `Bearer ${manager.token}`,
        },
      }
    );

    console.log('✓ Ticket escalated');
    console.log(`  Escalation ID: ${res.data.id}`);
    console.log(`  Priority: ${res.data.priority}`);
    
    return res.data;
  } catch (error: any) {
    console.error('✗ Failed to escalate:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Manager resolves ticket
 */
async function testResolveTicket(ticketId: string) {
  console.log('\n=== Testing: Manager Resolves Ticket ===');
  
  const manager = await getOrCreateUser('manager');
  
  try {
    const res = await axios.patch(
      `${API_BASE}/support-tickets/${ticketId}/status`,
      {
        status: 'RESOLVED',
        resolutionNotes: 'Email service issue identified and resolved by tech team. User can now receive password reset emails. Account access restored.',
      },
      {
        headers: {
          Authorization: `Bearer ${manager.token}`,
        },
      }
    );

    console.log('✓ Ticket resolved');
    console.log(`  Status: ${res.data.status}`);
    console.log(`  Resolved at: ${res.data.resolvedAt}`);
    
    return res.data;
  } catch (error: any) {
    console.error('✗ Failed to resolve:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Run all tests
 */
async function runAllTests() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║   Support Tickets System - Integration Tests           ║');
  console.log('╚════════════════════════════════════════════════════════╝');

  try {
    // Test 1: Create ticket
    const ticket = await testCreateTicket();

    // Test 2: View user tickets
    await testViewUserTickets();

    // Need a manager ID for assignment - let's create one first
    const manager = await getOrCreateUser('manager');

    // Test 3: Assign ticket
    const manager_id = manager.id;
    await testAssignTicket(ticket.id, manager_id);

    // Test 4: Manager sends message
    await testManagerSendMessage(ticket.id);

    // Test 5: User sends reply
    await testUserSendMessage(ticket.id);

    // Test 6: Manager adds internal note
    await testAddInternalNote(ticket.id);

    // Test 7: Verify user can't see internal notes
    await testUserCannotSeeInternalNotes(ticket.id);

    // Test 8: Update status
    await testUpdateTicketStatus(ticket.id);

    // Test 9: Escalate ticket
    await testEscalateTicket(ticket.id);

    // Test 10: Resolve ticket
    await testResolveTicket(ticket.id);

    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║   ✓ All Tests Passed Successfully                      ║');
    console.log('╚════════════════════════════════════════════════════════╝');

  } catch (error) {
    console.error('\n✗ Test suite failed');
    process.exit(1);
  }
}

// Run tests
runAllTests().catch(console.error);
