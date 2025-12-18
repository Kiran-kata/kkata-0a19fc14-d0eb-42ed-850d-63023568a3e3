# Secure Task Management System

A full-stack task management application with role-based access control (RBAC), built with NestJS, Angular, and NX monorepo architecture.

**Repository**: `kkata-0a19fc14-d0eb-42ed-850d-63023568a3e3`

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ or 20+
- npm 9+

### Installation

```bash
# Install dependencies
npm install
```

### Environment Setup

Create `.env` file in `apps/api/` directory:

```env
JWT_SECRET=super_long_random_secret_key_for_jwt_token_generation_12345
JWT_EXPIRES_IN=1h
DB_TYPE=sqlite
DB_PATH=./data.sqlite
```

### Running the Application

**Backend (NestJS API)**:
```bash
npx nx serve api
```
The API will run on `http://localhost:3000`

**Frontend (Angular Dashboard)**:
```bash
npx nx serve dashboard --port 4201
```
The dashboard will run on `http://localhost:4201`

**Note:** Frontend runs on port 4201 to avoid conflicts. Backend API is on port 3000.

### Test Accounts

The database is automatically seeded with test users on first run:

| Email | Password | Role | Organization | Permissions |
|-------|----------|------|--------------|-------------|
| `owner@example.com` | `password123` | Owner | Parent Organization | ✅ Create/Read/Update/Delete Tasks<br>✅ View Audit Logs<br>✅ Access to Parent + Child Org tasks |
| `admin@example.com` | `password123` | Admin | Child Organization | ✅ Create/Read/Update/Delete Tasks<br>✅ View Audit Logs<br>⚠️ Access only to Child Org tasks |
| `viewer@example.com` | `password123` | Viewer | Child Organization | ✅ Read Tasks only<br>❌ Cannot Create/Edit/Delete<br>❌ Cannot View Audit Logs<br>⚠️ Access only to Child Org tasks |

**Testing RBAC:**
1. Login as `viewer@example.com` and try to create a task → Should be blocked with 403 Forbidden
2. Login as `admin@example.com` and create tasks → Should work
3. Login as `owner@example.com` and access audit logs → Should see all access attempts
4. Login as `viewer@example.com` and try to access `/api/audit-log` → Should be denied

---🎮 Demo Features

### Login & Authentication
- **JWT-based authentication** with token expiration (1 hour)
- **Secure password hashing** using bcrypt (10 rounds)
- **Auto-logout** on token expiration
- **Token storage** in localStorage
- **HTTP interceptor** automatically attaches token to all API requests

### Task Management
- **Create Tasks**: Add new tasks with title, description, category (Work/Personal), and status (Todo/Doing/Done)
- **Edit Tasks**: Inline editing of task details
- **Delete Tasks**: Remove tasks with confirmation
- **Drag & Drop**: 
  - Reorder tasks within same status column
  - Move tasks between columns to change status
  - Order persisted via `orderIndex` field
- **Filtering**: Filter tasks by status and/or category
- **Sorting**: Sort by title, created date, or order index
- **Real-time Updates**: UI updates immediately after any operation

### Access Control (RBAC)
- **Role-based permissions**: Owner, Admin, Viewer
- **Organization hierarchy**: Parent org roles inherit to child orgs
- **Server-side enforcement**: All checks done on API, not just UI
- **Permission checks**: Every API call validates user permissions
- **Audit logging**: All access attempts logged with reasoning

### User Interface
- **Responsive design**: Works on mobile, tablet, and desktop
- **Kanban-style board**: Three columns (Todo/Doing/Done)
- **Card-based layout**: Clean, modern task cards
- **Color-coded categories**: Visual distinction between Work and Personal tasks
- **Error handling**: User-friendly error messages
- **Loading states**: Visual feedback during operations

---

## 

## 📐 Architecture Overview

### NX Monorepo Structure

```
kkata-0a19fc14-d0eb-42ed-850d-63023568a3e3/
├── apps/
│   ├── api/                    # NestJS Backend
│   │   └── src/
│   │       ├── app/
│   │       │   ├── auth/       # JWT authentication
│   │       │   ├── tasks/      # Task CRUD with RBAC
│   │       │   ├── rbac/       # RBAC service
│   │       │   ├── audit/      # Audit logging
│   │       │   ├── entities/   # TypeORM entities
│   │       │   └── seeder/     # Database seeder
│   │       └── main.ts
│   └── dashboard/              # Angular Frontend
│       └── src/
│           ├── app/
│           │   ├── components/ # Login & Tasks UI
│           │   ├── services/   # Auth & Tasks services
│           │   ├── guards/     # Route guards
│           │   └── interceptors/ # HTTP interceptors
│           └── styles.css
├── libs/
│   ├── auth/                   # Shared RBAC logic
│   │   └── src/
│   │       ├── rbac-decision.ts  # Core RBAC algorithms
│   │       └── decorators.ts     # Permission decorators
│   └── data/                   # Shared DTOs & interfaces
│       └── src/
│           ├── enums.ts
│           ├── dtos.ts
│           └── interfaces.ts
└── package.json
```

### Why NX?

- **Code Sharing**: Shared libraries (`@acme/auth`, `@acme/data`) ensure type safety between frontend and backend
- **Monorepo Benefits**: Single repo for full-stack development, unified tooling
- **Task Running**: Efficient build caching and dependency graph management
- **Scalability**: Easy to add new apps/libs as the project grows

---

## 🗄️ Data Model

### Entity Relationship Diagram

```mermaid
erDiagram
    Organization ||--o{ Organization : "parent-child"
    Organization ||--o{ User : "belongs to"
    Organization ||--o{ Task : "owns"
    Organization ||--o{ RoleAssignment : "scopes"
    User ||--o{ RoleAssignment : "has"
    User ||--o{ Task : "creates"
    User ||--o{ AuditLog : "performs"
    
    Organization {
        int id PK
        string name
        int parentOrgId FK "nullable"
    }
    
    User {
        int id PK
        string email UK
        string passwordHash
        int orgId FK
    }
    
    RoleAssignment {
        int id PK
        int userId FK
        int orgId FK
        enum role "Owner|Admin|Viewer"
    }
    
    Task {
        int id PK
        string title
        string description
        enum category "Work|Personal"
        enum status "Todo|Doing|Done"
        int orgId FK
        int createdByUserId FK
        int orderIndex
        datetime createdAt
        datetime updatedAt
    }
    
    AuditLog {
        int id PK
        datetime timestamp
        int userId FK
        enum action
        string resourceType
        int resourceId
        boolean allowed
        string reason
    }
```

### Schema Details

**Organizations** (2-level hierarchy):
- Parent organizations can have child organizations
- Maximum depth: 2 levels (parent → child)

**Users**:
- Belong to exactly one organization
- Passwords hashed with bcrypt (10 rounds)
- Unique email constraint

**Role Assignments**:
- Users can have multiple roles across different organizations
- Role scoped to specific organization
- Supports: Owner, Admin, Viewer

**Tasks**:
- Belong to one organization
- Created by a user
- Support drag-drop ordering via `orderIndex`
- Categories: Work, Personal
- Statuses: Todo, Doing, Done

**Audit Logs**:
- Immutable record of all access attempts
- Logs both successful and denied actions
- Includes reason for decision

---

## 🔐 Access Control Implementation

### Role-Based Access Control (RBAC)

#### Role Hierarchy

```
Owner > Admin > Viewer
```

#### Permission Matrix

| Role | Task Create | Task Read | Task Update | Task Delete | Audit Read |
|------|-------------|-----------|-------------|-------------|------------|
| Owner | ✅ | ✅ | ✅ | ✅ | ✅ |
| Admin | ✅ | ✅ | ✅ | ✅ | ✅ |
| Viewer | ❌ | ✅ | ❌ | ❌ | ❌ |

#### Organization Hierarchy Rules

1. **Direct Assignment**: A role assigned to a specific organization grants permissions for that organization
2. **Parent-to-Child Inheritance**: A role in a parent organization applies to all child organizations
3. **No Upward Inheritance**: A role in a child organization does NOT apply to parent organizations

**Example**:
- User with "Owner" role in Parent Org → Can manage tasks in Parent Org AND Child Org
- User with "Admin" role in Child Org → Can manage tasks in Child Org only

#### Access Decision Algorithm

Located in `libs/auth/src/rbac-decision.ts`:

```typescript
1. Retrieve user's role assignments
2. For each assignment, check:
   - Direct org match?
   - Is assignment org a parent of target org?
3. Collect applicable roles
4. Select highest role (Owner > Admin > Viewer)
5. Check if role has required permission
6. Log decision to audit log
7. Allow or deny access
```

### JWT Authentication

**Token Structure**:
```json
{
  "sub": 1,          // User ID
  "email": "...",    // User email
  "orgId": 2,        // User's organization
  "iat": 1234567890,
  "exp": 1234571490
}
```

**Security Features**:
- JWT signed with `HS256` algorithm
- Token expiry: 1 hour (configurable)
- Bearer token authentication
- Token verified on every API request
- Tokens stored in localStorage (frontend)

**Flow**:
1. User submits login credentials
2. Backend validates credentials
3. Backend generates JWT with user info
4. Frontend stores token in localStorage
5. Frontend attaches token to all HTTP requests via interceptor
6. Backend verifies token and extracts user context
7. RBAC service checks permissions based on user context

---

## 🛠️ API Documentation

### Base URL

```
http://localhost:3000/api
```

### Endpoints

#### Authentication

**POST** `/auth/login`

Login and receive JWT token.

**Request**:
```json
{
  "email": "owner@example.com",
  "password": "password123"
}
```

**Response** (201):
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "owner@example.com",
    "orgId": 1
  }
}
```

---

#### Tasks

**POST** `/tasks`

Create a new task (requires `TaskCreate` permission).

**Headers**:
```
Authorization: Bearer <token>
```

**Request**:
```json
{
  "title": "Implement authentication",
  "description": "Add JWT-based auth",
  "category": "Work",
  "status": "Todo",
  "orgId": 1
}
```

**Response** (201):
```json
{
  "id": 1,
  "title": "Implement authentication",
  "description": "Add JWT-based auth",
  "category": "Work",
  "status": "Todo",
  "orgId": 1,
  "createdByUserId": 1,
  "orderIndex": 0,
  "createdAt": "2025-12-17T10:00:00.000Z",
  "updatedAt": "2025-12-17T10:00:00.000Z"
}
```

---

**GET** `/tasks`

List accessible tasks (requires `TaskRead` permission).

**Headers**:
```
Authorization: Bearer <token>
```

**Query Parameters**:
- `status` (optional): Filter by status (Todo|Doing|Done)
- `category` (optional): Filter by category (Work|Personal)
- `sortBy` (optional): Sort field (orderIndex|title|createdAt)
- `sortDir` (optional): Sort direction (ASC|DESC)

**Example**:
```
GET /api/tasks?status=Todo&category=Work&sortBy=title&sortDir=ASC
```

**Response** (200):
```json
[
  {
    "id": 1,
    "title": "Implement authentication",
    "description": "Add JWT-based auth",
    "category": "Work",
    "status": "Todo",
    "orgId": 1,
    "createdByUserId": 1,
    "orderIndex": 0,
    "createdAt": "2025-12-17T10:00:00.000Z",
    "updatedAt": "2025-12-17T10:00:00.000Z"
  }
]
```

---

**PUT** `/tasks/:id`

Update a task (requires `TaskUpdate` permission).

**Headers**:
```
Authorization: Bearer <token>
```

**Request**:
```json
{
  "title": "Implement authentication (updated)",
  "status": "Doing",
  "orderIndex": 5
}
```

**Response** (200):
```json
{
  "id": 1,
  "title": "Implement authentication (updated)",
  "status": "Doing",
  "orderIndex": 5,
  ...
}
```

---

**DELETE** `/tasks/:id`

Delete a task (requires `TaskDelete` permission).

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200): Empty body

---

#### Audit Logs

**GET** `/audit-log`

Retrieve audit logs (requires `AuditRead` permission - Owner/Admin only).

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200):
```json
[
  {
    "id": 1,
    "timestamp": "2025-12-17T10:05:00.000Z",
    "userId": 3,
    "action": "TASK_UPDATE",
    "resourceType": "Task",
    "resourceId": 5,
    "allowed": false,
    "reason": "Viewer lacks TaskUpdate permission"
  }
]
```

---

## 🧪 Testing

### Backend Tests

Run unit tests for RBAC logic:
```bash
npx nx test auth
```

Run integration tests for API endpoints:
```bash
npx nx test api
```

**Test Coverage**:
- ✅ RBAC decision logic (role inheritance, permission mapping)
- ✅ JWT authentication (login, token validation)
- ✅ Task CRUD with permission checks
- ✅ Audit logging
- ✅ Organization hierarchy resolution

### Frontend Tests

Run Angular tests:
```bash
npx nx test dashboard
```

**Test Coverage**:
- ✅ Auth service (login, token storage)
- ✅ Tasks service (CRUD operations, filtering)
- ✅ Auth interceptor (token attachment)
- ✅ Route guards

---

## ✨ Features Implemented

### Core Requirements

✅ **Authentication**
- Real JWT-based authentication
- Secure login flow
- Token-based API access

✅ **Role-Based Access Control**
- Three roles: Owner, Admin, Viewer
- Permission-based decorators and guards
- Organization hierarchy with role inheritance

✅ **Task Management**
- Create, read, update, delete tasks
- Task categorization (Work/Personal)
- Task status tracking (Todo/Doing/Done)
- Drag-and-drop reordering
- Sorting and filtering

✅ **Audit Logging**
- All access attempts logged
- Tracks allowed and denied actions
- Includes reason for each decision

✅ **Responsive UI**
- Mobile-first design with Tailwind CSS
- Kanban-style board layout
- Drag-and-drop task management

### Additional Features

✅ **Clean Architecture**
- Modular NX monorepo structure
- Shared libraries for code reuse
- Clear separation of concerns

✅ **Type Safety**
- Shared TypeScript interfaces
- DTOs validated with class-validator
- End-to-end type safety

✅ **Database**
- SQLite for simplicity
- TypeORM for database abstraction
- Auto-seeding for demo users

✅ **Testing**
- Unit tests for RBAC logic
- Integration tests for API
- Component tests for frontend

---

## 🔮 Future Considerations

### Security Enhancements

1. **JWT Refresh Tokens**
   - Implement refresh token mechanism
   - Reduce access token lifetime
   - Add token revocation

2. **CSRF Protection**
   - Add CSRF tokens if using cookies
   - Currently using Authorization header (CSRF-safe)

3. **Rate Limiting**
   - Add request rate limiting per user
   - Prevent brute force attacks

4. **Password Policies**
   - Enforce password complexity
   - Add password reset flow
   - Implement account lockout

### Performance Optimizations

1. **RBAC Caching**
   - Cache role assignments in Redis
   - Cache organization hierarchy
   - Invalidate on role/org changes

2. **Database Optimization**
   - Add indexes on foreign keys
   - Optimize query performance
   - Consider PostgreSQL for production

3. **API Response Caching**
   - Cache task list responses
   - Use ETag headers
   - Implement conditional requests

### Feature Enhancements

1. **Advanced Role Management**
   - Custom roles with granular permissions
   - Role delegation
   - Temporary role assignments

2. **Policy-as-Code**
   - Integrate Open Policy Agent (OPA)
   - Define access rules as code
   - Version control for policies

3. **Task Features**
   - Task assignments to users
   - Due dates and reminders
   - Task comments and attachments
   - Task dependencies

4. **Audit Improvements**
   - Audit log search and filtering
   - Export audit logs
   - Compliance reports

5. **UI/UX Enhancements**
   - Dark/light mode toggle
   - Keyboard shortcuts
   - Task completion visualization
   - Real-time updates (WebSockets)

---

## 🏗️ Development Notes

### Code Organization

**Backend (`apps/api/src/app/`)**:
- `auth/` - JWT strategy, guards, login controller
- `tasks/` - Task CRUD with RBAC enforcement
- `rbac/` - RBAC service for permission checks
- `a� Troubleshooting

### Common Issues and Solutions

#### 1. Tailwind CSS PostCSS Plugin Error

**Error:**
```
Error: It looks like you're trying to use `tailwindcss` directly as a PostCSS plugin.
```

**Solution:**
This was resolved by removing Tailwind CSS dependency and using custom CSS utility classes instead. The application now uses plain CSS with Tailwind-style utility classes defined in `apps/dashboard/src/styles.css`.

**Why:** Tailwind CSS v4 changed its PostCSS plugin architecture, causing compatibility issues with Angular's build system.

---

#### 2. Port 4200 Already in Use

**Error:**
```
NX   Port 4200 is already in use.
```

**Solution:**
```bash
npx nx serve dashboard --port 4201
```

The frontend is configured to run on port 4201 instead of the default 4200.

---

#### 3. DTO Property Initialization Errors

**Error:**
```
TS2564: Property 'email' has no initializer and is not definitely assigned in the constructor.
```

**Solution:**
DTOs use the definite assignment assertion operator (`!`) to indicate properties will be assigned by class-validator:

```typescript
export class LoginDto {
  @IsEmail()
  email!: string;  // Note the ! operator
}
```

---

#### 4. JWT Token Expiration Type Error

**Error:**
```
Type 'string' is not assignable to type 'number | StringValue'
```

**Solution:**
Changed from dynamic config value to hardcoded string literal:
```typescript
// Before (error)
signOptions: { expiresIn: configService.get<string>('JWT_EXPIRES_IN', '1h') }

// After (fixed)
signOptions: { expiresIn: '1h' }
```

---

#### 5. Database Already Seeded

**Behavior:** On subsequent runs, you'll see:
```
Database already seeded, skipping...
```

**Explanation:** This is expected. The seeder only runs once to avoid duplicate data.

**To Re-seed:** Delete `data.sqlite` file and restart the API:
```bash
Remove-Item apps/api/data.sqlite
npx nx serve api
```

---

#### 6. CORS Issues

**Error:**
```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution:**
Already configured in `apps/api/src/main.ts`:
```typescript
app.enableCors({
  origin: 'http://localhost:4201',
  credentials: true,
});
```

If you change the frontend port, update this configuration.

---

#### 7. Module Not Found Errors

**Error:**
```
Cannot find module '@acme/auth' or '@acme/data'
```

**Solution:**
Rebuild the shared libraries:
```bash
npx nx build data
npx nx build auth
```

Then restart both servers.

---

#### 8. Angular CDK Drag Drop Issues

**Issue:** Drag and drop not working properly.

**Solution:**
Ensure `@angular/cdk` is installed:
```bash
npm install @angular/cdk
```

Already included in package.json, but if missing, run the above command.

---

#### 9. TypeORM Synchronize in Production

**Warning:** `synchronize: true` is enabled in TypeORM config.

**Important:** This is for development only. For production:
1. Set `synchronize: false`
2. Use migrations instead
3. Switch to PostgreSQL or MySQL

---

#### 10. Tests Not Running

**Error:**
```
Cannot find configuration for task test
```

**Solution:**
Ensure Jest is properly configured. Tests are available for:
```bash
npx nx test auth      # RBAC unit tests
npx nx test api       # API integration tests
npx nx test dashboard # Frontend tests
```

---

### Development Tips

1. **Clean Build:** If experiencing build issues:
   ```bash
   npx nx reset
   npm install
   npx nx serve api
   ```

2. **Check Running Processes:**
   ```powershell
   Get-Process node | Select-Object Id, ProcessName
   ```

3. **Kill Specific Port:**
   ```powershell
   # Find process on port 3000
   netstat -ano | findstr :3000
   # Kill it (replace PID)
   taskkill /PID <PID> /F
   ```

4. **View Logs:**
   - Backend logs appear in the terminal running `npx nx serve api`
   - Frontend logs in browser DevTools Console
   - Network requests in Browser DevTools Network tab

5. **Database Inspection:**
   ```bash
   # Install SQLite browser or use CLI
   sqlite3 apps/api/data.sqlite
   .tables
   SELECT * FROM users;
   ```

---

## 📝 License

This is a coding challenge project. Not licensed for production use.

---

## 👤 Author

**Kiran Kata**

Repository: `kkata-0a19fc14-d0eb-42ed-850d-63023568a3e3`

---

## 🙏 Acknowledgments

- NestJS framework for robust backend architecture
- Angular team for modern frontend framework
- NX team for monorepo tooling
- TypeORM for database abstraction
- Angular CDK for drag-and-drop functionalitytion using decorators
5. **Tailwind CSS**: Utility-first CSS for rapid UI development
6. **CDK Drag Drop**: Angular CDK for drag-and-drop functionality

### Running in Production

For production deployment:

1. Switch to PostgreSQL or MySQL
2. Set `synchronize: false` in TypeORM config
3. Use migrations for schema changes
4. Set strong `JWT_SECRET` (min 32 characters)
5. Enable HTTPS
6. Add rate limiting and security headers
7. Configure logging and monitoring
8. Use environment-specific configs

---

## 📝 License

This is a coding challenge project. Not licensed for production use.

---

## 👤 Author

**Kiran Kata**

Repository: `kkata-0a19fc14-d0eb-42ed-850d-63023568a3e3`

---

## 🙏 Acknowledgments

- NestJS framework for robust backend architecture
- Angular team for modern frontend framework
- NX team for monorepo tooling
- TypeORM for database abstraction
