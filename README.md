# Employee Management System (EMS)

A full-stack Employee Management System with JWT authentication, role-based
access control (Super Admin / HR Manager / Employee), employee CRUD,
organizational hierarchy, and a dashboard with live stats.

## Tech Stack

- **Frontend:** React (Vite) + TypeScript + Tailwind CSS
- **Backend:** Node.js + Express.js
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT + bcrypt (password hashing)

## Project Structure

```
ems-project/
├── backend/          # Express REST API
│   ├── config/        # DB connection
│   ├── controllers/    # Route handlers (auth, employee, organization)
│   ├── middleware/     # JWT auth, role check, validation
│   ├── models/         # Mongoose Employee model
│   ├── routes/         # API route definitions
│   ├── utils/           # JWT token helper
│   ├── seed.js          # Creates the first Super Admin
│   └── server.js        # App entry point
└── frontend/         # React + TypeScript SPA
    └── src/
        ├── api/          # Axios instance
        ├── components/    # Reusable UI components
        ├── context/        # Auth context (global login state)
        ├── pages/           # Route-level pages
        └── types/            # Shared TypeScript types
```

## Roles & Permissions

| Action                          | Super Admin | HR Manager | Employee |
|----------------------------------|:-----------:|:----------:|:--------:|
| View all employees                |     ✅      |     ✅     |    ❌    |
| Create employee                  |     ✅      |     ✅     |    ❌    |
| Edit any employee                |     ✅      |     ✅*    |    ❌    |
| Delete employee                  |     ✅      |     ❌     |    ❌    |
| Assign Super Admin role          |     ✅      |     ❌     |    ❌    |
| Assign reporting manager          |     ✅      |     ✅     |    ❌    |
| View/edit own profile (limited)   |     ✅      |     ✅     |    ✅    |
| View dashboard stats              |     ✅      |     ✅     |    ❌    |
| View organization chart           |     ✅      |     ✅     |    ✅    |

\* HR cannot edit a Super Admin's profile or assign the Super Admin role.

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB running locally (or a MongoDB Atlas connection string)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# edit .env with your MongoDB URI and JWT secret
npm install
npm run seed     # creates the first Super Admin (see credentials in .env.example)
npm run dev       # starts on http://localhost:5000
```

Default seeded Super Admin (change these in `.env` before seeding):
- Email: `admin@ems.com`
- Password: `Admin@123`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev       # starts on http://localhost:5173
```

Optionally create `frontend/.env` to point at a different API URL:
```
VITE_API_URL=http://localhost:5000/api
```

### 3. Login

Open `http://localhost:5173`, log in with the seeded Super Admin credentials,
then create HR Managers and Employees from the Employees page.

## Features Implemented

- **Authentication:** Login, logout, JWT-protected routes, bcrypt password hashing
- **RBAC:** Super Admin / HR Manager / Employee with enforced permissions on
  both frontend (hidden UI) and backend (middleware + controller checks)
- **Dashboard:** Total / active / inactive employee counts, department breakdown
- **Employee CRUD:** All required fields, with role-based field restrictions
  for self-editing employees
- **Organizational Hierarchy:** Assign/change reporting manager, nested
  organization tree view, direct reports list, circular-reporting prevention
- **Search, Filter & Sort:** Search by name/email, filter by department/role/status,
  sort by joining date/name/salary, pagination
- **Validation:** Both frontend (form-level) and backend (schema + middleware)
  validation for email, phone, salary, and required fields

## API Documentation

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for full endpoint details.

## Notes

- Passwords are never returned by the API (stripped via a Mongoose `toJSON` transform).
- JWT is stored in `localStorage` on the frontend and also set as an httpOnly
  cookie by the backend for defense in depth.
- Deleting an employee automatically reassigns their direct reports to that
  employee's own manager, avoiding orphaned reporting chains.


## Screenshots

### Login Page
![Login](./screenshots//Loginpage.png)

### Dashboard
![Dashboard](./screenshots/dashboardpage.png)

### Employees List
![Employees](./screenshots/employeepage.png)

### Add Employee
![Add Employee](./screenshots/chartpage.png)

### Organization Chart
![Organization Chart](./screenshots/profilepage.png)