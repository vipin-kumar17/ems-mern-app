# API Documentation

Base URL: `http://localhost:5000/api`

All protected routes require a JWT, sent either as:
- `Authorization: Bearer <token>` header, or
- an httpOnly `token` cookie (set automatically on login)

---

## Auth

### POST `/auth/login`
Public. Authenticates a user and returns a JWT.

**Body:**
```json
{ "email": "admin@ems.com", "password": "Admin@123" }
```

**Response 200:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOi...",
  "user": { "_id": "...", "name": "Super Admin", "role": "super_admin", ... }
}
```

**Errors:** `400` validation, `401` invalid credentials, `403` account deactivated

---

### POST `/auth/logout`
Protected. Clears the auth cookie.

**Response 200:** `{ "message": "Logout successful" }`

---

### GET `/auth/me`
Protected. Returns the currently authenticated user.

---

## Employees

### GET `/employees`
Roles: `super_admin`, `hr`

**Query params:**
| Param | Type | Description |
|---|---|---|
| `search` | string | Matches name or email (case-insensitive) |
| `department` | string | Exact department filter |
| `role` | string | `super_admin` \| `hr` \| `employee` |
| `status` | string | `active` \| `inactive` |
| `sortBy` | string | `name` \| `joiningDate` \| `salary` \| `createdAt` |
| `sortOrder` | string | `asc` \| `desc` |
| `page` | number | default `1` |
| `limit` | number | default `10` |

**Response 200:**
```json
{
  "employees": [ { "_id": "...", "name": "...", "reportingManager": { "name": "..." }, ... } ],
  "pagination": { "total": 42, "page": 1, "limit": 10, "totalPages": 5 }
}
```

---

### GET `/employees/:id`
Protected. Employees may only fetch their own record; Super Admin/HR may fetch any.

---

### POST `/employees`
Roles: `super_admin`, `hr` (HR cannot set `role: "super_admin"`)

**Body:**
```json
{
  "employeeId": "EMP0002",
  "name": "Jane Doe",
  "email": "jane@company.com",
  "phone": "9876543210",
  "password": "Secret123",
  "department": "Engineering",
  "designation": "Software Engineer",
  "salary": 60000,
  "joiningDate": "2024-01-15",
  "status": "active",
  "role": "employee",
  "reportingManager": "64f...optional",
  "profileImage": "https://...optional"
}
```

**Errors:** `400` validation, `403` role restriction, `409` duplicate email/employeeId

---

### PUT `/employees/:id`
- `super_admin` / `hr`: may update any field (HR cannot touch Super Admin records
  or assign the Super Admin role)
- `employee`: may only update their own `phone` and `profileImage`

Also validates `reportingManager` changes to prevent circular reporting.

---

### DELETE `/employees/:id`
Roles: `super_admin` only. Cannot delete your own account. Direct reports of
the deleted employee are automatically reassigned to that employee's manager.

---

### GET `/employees/dashboard/stats`
Roles: `super_admin`, `hr`

**Response 200:**
```json
{
  "totalEmployees": 42,
  "activeEmployees": 38,
  "inactiveEmployees": 4,
  "departmentCount": 5,
  "departmentBreakdown": [ { "department": "Engineering", "count": 20 } ]
}
```

---

## Organization

### GET `/organization/tree`
Protected. Returns a nested tree of all employees starting from top-level
(no manager) nodes down through their reports.

### GET `/employees/:id/reportees`
Protected. Returns the direct reports of a given employee.

```json
{ "reportees": [ { "_id": "...", "name": "..." } ], "count": 3 }
```

### PATCH `/employees/:id/manager`
Roles: `super_admin`, `hr`

**Body:**
```json
{ "managerId": "64f..." }
```
Pass `managerId: null` (or omit it) to remove the reporting manager.
Rejects the request with `400` if it would create a circular reporting chain
or if the employee is assigned as their own manager.

---

## Error Format

All errors follow:
```json
{ "message": "Human readable message", "errors": ["optional", "field-level details"] }
```

| Status | Meaning |
|---|---|
| 400 | Validation error / bad request |
| 401 | Missing or invalid token |
| 403 | Authenticated but not permitted (RBAC) |
| 404 | Resource not found |
| 409 | Conflict (duplicate email/employeeId) |
| 500 | Server error |
