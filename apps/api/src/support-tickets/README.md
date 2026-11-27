# Support Tickets Module

Complete support ticket management system for the ASSETS FUNDED Manager Operations Panel.

## Overview

The Support Tickets module enables users to create support tickets, managers to handle and respond to tickets, and admins to manage ticket assignments and escalations.

## Features

### User Features
- Create support tickets
- View own tickets (with pagination)
- View full ticket details with message history
- Send messages on tickets
- Cannot view internal staff notes (enforced)

### Manager Features
- View assigned tickets (with pagination)
- View ticket details
- Send messages to users
- Update ticket status and priority
- Add staff-only internal notes
- View internal notes
- Escalate tickets to admin

### Admin Features
- View all tickets (no scope restriction)
- Assign tickets to managers
- View all internal notes
- Review all escalations
- Update ticket status
- Full audit trail access

## Architecture

### Module Structure

```
support-tickets/
├── dto/
│   ├── create-ticket.dto.ts
│   ├── update-ticket.dto.ts
│   ├── send-message.dto.ts
│   ├── escalate-ticket.dto.ts
│   ├── assign-ticket.dto.ts
│   └── add-internal-note.dto.ts
├── support-tickets.module.ts
├── support-tickets.service.ts
├── support-tickets.controller.ts
└── README.md (this file)
```

### Database Models

#### SupportTicket
Main ticket entity with status, priority, and tracking fields.

```typescript
{
  id: string
  userId: string
  managerId?: string
  status: TicketStatus
  priority: TicketPriority
  subject: string
  description: string
  assignedAt?: Date
  assignedBy?: string
  resolvedAt?: Date
  resolvedBy?: string
  resolutionNotes?: string
  escalatedAt?: Date
  escalationReason?: string
  escalationNotes?: string
  createdAt: Date
  updatedAt: Date
}
```

#### SupportMessage
Messages in ticket conversation between users and managers.

#### TicketInternalNote
Staff-only notes that never appear in user API responses.

#### TicketStatusHistory
Audit trail of all status changes.

#### TicketEscalation
Records of escalations to admin.

#### SupportAttachment
Attachment metadata for file uploads (structure ready, upload not yet implemented).

## API Endpoints

### User Endpoints

#### Create Ticket
```http
POST /support-tickets
Content-Type: application/json
Authorization: Bearer <user-token>

{
  "subject": "Issue with trading account",
  "description": "Cannot access my trading account...",
  "priority": "HIGH"  // optional, defaults to MEDIUM
}

Response: 201 Created
{
  "id": "uuid",
  "userId": "uuid",
  "status": "OPEN",
  "priority": "HIGH",
  "subject": "Issue with trading account",
  "createdAt": "2026-11-27T22:40:00Z",
  ...
}
```

#### View My Tickets
```http
GET /support-tickets/my-tickets?page=1&limit=20&status=OPEN
Authorization: Bearer <user-token>

Response: 200 OK
{
  "tickets": [
    {
      "id": "uuid",
      "subject": "...",
      "status": "OPEN",
      "priority": "MEDIUM",
      "createdAt": "...",
      "messages": [...]
    }
  ],
  "total": 42,
  "page": 1,
  "limit": 20,
  "pages": 3
}
```

#### View Ticket Details
```http
GET /support-tickets/:id
Authorization: Bearer <user-token>

Response: 200 OK
{
  "id": "uuid",
  "userId": "uuid",
  "status": "OPEN",
  "subject": "...",
  "messages": [
    {
      "id": "uuid",
      "senderId": "uuid",
      "senderRole": "USER",
      "message": "Issue with...",
      "createdAt": "...",
      "attachments": []
    }
  ],
  "internalNotes": []  // Always empty for users
}
```

#### Send Message
```http
POST /support-tickets/:id/messages
Authorization: Bearer <user-token>

{
  "message": "Thank you for the response..."
}

Response: 201 Created
{
  "id": "uuid",
  "ticketId": "uuid",
  "senderId": "uuid",
  "senderRole": "USER",
  "message": "Thank you...",
  "createdAt": "..."
}
```

### Manager Endpoints

#### View Assigned Tickets
```http
GET /support-tickets/assigned?page=1&limit=20&status=OPEN
Authorization: Bearer <manager-token>

Response: 200 OK
{
  "tickets": [...],
  "total": 15,
  "page": 1
}
```

#### Update Ticket Status
```http
PATCH /support-tickets/:id/status
Authorization: Bearer <manager-token>

{
  "status": "RESOLVED",
  "priority": "HIGH",
  "resolutionNotes": "Issue resolved by..."
}

Response: 200 OK
{
  "id": "uuid",
  "status": "RESOLVED",
  "resolvedAt": "...",
  "resolvedBy": "manager-id"
}
```

#### Add Internal Note
```http
POST /support-tickets/:id/internal-notes
Authorization: Bearer <manager-token>

{
  "note": "User contacted support. Issue appears to be..."
}

Response: 201 Created
{
  "id": "uuid",
  "ticketId": "uuid",
  "managerId": "uuid",
  "note": "User contacted support...",
  "createdAt": "..."
}
```

#### View Internal Notes
```http
GET /support-tickets/:id/internal-notes
Authorization: Bearer <manager-token>

Response: 200 OK
[
  {
    "id": "uuid",
    "note": "User contacted support...",
    "manager": { "id": "uuid", "managerId": "MGR-001" },
    "createdAt": "..."
  }
]
```

#### Escalate Ticket
```http
POST /support-tickets/:id/escalate
Authorization: Bearer <manager-token>

{
  "escalationReason": "Issue requires database access...",
  "priority": "URGENT",
  "notes": "User is waiting..."  // optional
}

Response: 200 OK
{
  "id": "uuid",
  "ticketId": "uuid",
  "managerId": "uuid",
  "escalationReason": "Issue requires...",
  "priority": "URGENT",
  "escalatedAt": "..."
}
```

### Admin Endpoints

#### Assign Ticket
```http
POST /support-tickets/:id/assign
Authorization: Bearer <admin-token>

{
  "managerId": "manager-uuid"
}

Response: 200 OK
{
  "id": "uuid",
  "managerId": "manager-uuid",
  "assignedAt": "...",
  "assignedBy": "admin-id"
}
```

#### View Escalations
```http
GET /support-tickets/:id/escalations
Authorization: Bearer <admin-token>

Response: 200 OK
[
  {
    "id": "uuid",
    "ticketId": "uuid",
    "managerId": "uuid",
    "escalationReason": "...",
    "priority": "URGENT",
    "escalatedAt": "..."
  }
]
```

## Security

### Authentication
All endpoints require a valid JWT token with `Authorization: Bearer <token>` header.

### Authorization
- **Users** can only access their own tickets
- **Managers** can only access tickets assigned to them
- **Admins** can access all tickets
- **Internal notes** are never visible to users, even if they somehow access the endpoint

### Validation
- All inputs validated with class-validator decorators
- Enum values strictly validated (TicketStatus, TicketPriority)
- String lengths enforced (5-200 chars for subject, 10-5000 for description)

### Audit Logging
All sensitive operations are logged to the AuditLog table:
- Ticket creation
- Status changes
- Escalations
- Assignment changes

## Usage Examples

### As a User

```typescript
import axios from 'axios';

const userToken = 'jwt_token_here';

// Create a ticket
const ticket = await axios.post('http://api/support-tickets', {
  subject: 'Cannot access trading account',
  description: 'I keep getting authentication errors...',
  priority: 'HIGH'
}, {
  headers: { Authorization: `Bearer ${userToken}` }
});

// View my tickets
const myTickets = await axios.get(
  'http://api/support-tickets/my-tickets?page=1&limit=20',
  { headers: { Authorization: `Bearer ${userToken}` } }
);

// Send message on ticket
await axios.post(
  `http://api/support-tickets/${ticket.id}/messages`,
  { message: 'Thank you for the update!' },
  { headers: { Authorization: `Bearer ${userToken}` } }
);
```

### As a Manager

```typescript
const managerToken = 'manager_jwt_here';

// View assigned tickets
const tickets = await axios.get(
  'http://api/support-tickets/assigned?status=OPEN',
  { headers: { Authorization: `Bearer ${managerToken}` } }
);

// Update ticket status
await axios.patch(
  `http://api/support-tickets/${ticketId}/status`,
  { status: 'IN_PROGRESS', priority: 'HIGH' },
  { headers: { Authorization: `Bearer ${managerToken}` } }
);

// Add internal note
await axios.post(
  `http://api/support-tickets/${ticketId}/internal-notes`,
  { note: 'User email is on file. Investigating authentication issue.' },
  { headers: { Authorization: `Bearer ${managerToken}` } }
);

// Escalate if needed
await axios.post(
  `http://api/support-tickets/${ticketId}/escalate`,
  {
    escalationReason: 'Issue requires database access',
    priority: 'URGENT',
    notes: 'User is experiencing account lockout'
  },
  { headers: { Authorization: `Bearer ${managerToken}` } }
);
```

### As an Admin

```typescript
const adminToken = 'admin_jwt_here';

// Assign ticket to manager
await axios.post(
  `http://api/support-tickets/${ticketId}/assign`,
  { managerId: 'manager-uuid' },
  { headers: { Authorization: `Bearer ${adminToken}` } }
);

// View all escalations
const escalations = await axios.get(
  `http://api/support-tickets/${ticketId}/escalations`,
  { headers: { Authorization: `Bearer ${adminToken}` } }
);
```

## Status Codes

- `200 OK` - Successful GET/PATCH
- `201 Created` - Successful POST
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Missing or invalid authentication
- `403 Forbidden` - Insufficient permissions or scope
- `404 Not Found` - Resource not found

## Error Responses

```json
{
  "statusCode": 400,
  "message": "Subject must be at least 5 characters",
  "error": "Bad Request"
}
```

## Testing

The module includes comprehensive test cases for:
- All 12 endpoints
- RBAC enforcement
- Scope enforcement
- Internal notes protection
- Database integrity
- Error handling

See `PHASE_1_TESTING_READINESS.md` for detailed test cases.

## Performance

- Ticket list queries use pagination (default 20 per page)
- Database indexes on frequently filtered columns
- N+1 query prevention via eager loading
- Typical response time < 200ms

## Future Enhancements

- [ ] File attachment upload/download
- [ ] Email notifications on ticket events
- [ ] Template responses for common issues
- [ ] SLA tracking and alerts
- [ ] Ticket search/full-text search
- [ ] Custom fields
- [ ] Integration with external support systems
- [ ] Ticket surveys/satisfaction rating

## Contributing

When making changes to this module:
1. Update DTOs with validation rules
2. Add service methods with proper access control
3. Implement controller endpoints with appropriate guards
4. Update database models if needed
5. Add audit logging for sensitive operations
6. Test security boundaries

## License

Part of ASSETS FUNDED trading platform.

---

For questions or issues, contact the development team.
