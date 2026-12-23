# Visitor Management System (VMS) – Backend

Express.js and MongoDB/Mongoose REST API for the Visitor Management System developed for **Internet and Web Programming II at the University of The Gambia**.

The backend provides authentication, role-based access control, visitor registration, visit tracking, staff management and dashboard statistics.

## 1. Technology Stack

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Tokens (JWT)
- bcrypt
- Express Validator
- Helmet
- CORS
- Express Rate Limit
- Morgan
- Nodemon

## 2. Requirements

Before setting up the backend, ensure you have:

- Node.js 18 or newer
- npm
- MongoDB Atlas account or local MongoDB installation
- Git
- Postman or another API testing application

## 3. Project Setup

Clone the repository:

```bash
git clone https://github.com/bangura-ousman/vms-mern.git
```

Navigate to the backend directory:

```bash
cd vms-mern/backend
```

Install dependencies:

```bash
npm install
```

Create your environment file by copying `.env.example` to `.env`.

Configure the environment variables:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Replace the placeholders with your actual configuration.

**Important:** Never commit `.env` or expose database credentials and JWT secrets publicly.

## 4. Environment Variables

| Variable | Description | Example |
|---|---|---|
| NODE_ENV | Application environment | development |
| PORT | Backend server port | 5000 |
| MONGO_URI | MongoDB connection string | MongoDB Atlas URI |
| JWT_SECRET | Secret used to sign JWT tokens | Secure random secret |
| CLIENT_URL | Allowed frontend origin(s) | http://localhost:5173 |

Multiple frontend origins can be separated by commas.

For example:

```env
CLIENT_URL=http://localhost:5173,http://localhost:5174
```

The backend uses the configured origins for CORS access control.

## 5. Running the Backend

Start the development server:

```bash
npm run dev
```

Start the production server:

```bash
npm start
```

When the backend starts successfully, you should see:

```text
MongoDB connected successfully
VMS API listening on port 5000
Environment: development
```

### Health Check

Visit:

```text
GET http://localhost:5000/api/health
```

Expected response:

```json
{
  "success": true,
  "message": "VMS API is running",
  "timestamp": "2026-12-23T21:39:08.423Z"
}
```

## 6. Initial Admin Account Setup

Public registration automatically creates Receptionist accounts.

The first Admin account must be created using the seed script.

Add the following variables to `.env`:

```env
ADMIN_NAME=System Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_strong_admin_password
```

Use a strong password of at least 12 characters.

Run:

```bash
npm run seed:admin
```

The seed script checks whether an administrator already exists before creating another one.

Keep administrator credentials private.

## 7. Authentication and Authorisation

The system uses JSON Web Tokens for authentication and bcrypt for password hashing.

### User Roles

**Admin**

- Access dashboard statistics.
- Register, view and update visitors.
- Check visitors in and out.
- View visit history.
- Manage staff accounts.
- Delete visitor records.
- Delete visit records.
- Access all receptionist functionality.

**Receptionist**

- Access dashboard statistics.
- Register visitors.
- View and update visitor records.
- Search visitor records.
- Check visitors in and out.
- View visit records and history.
- Cannot manage staff accounts.
- Cannot delete visitors or visits.

### Authentication Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |

### Register a Receptionist

```json
{
  "name": "Reception Desk",
  "email": "reception@example.com",
  "password": "password123"
}
```

Public registration creates a Receptionist account by default.

### Login

```json
{
  "email": "reception@example.com",
  "password": "password123"
}
```

The login endpoint returns an authentication token and authenticated user information.

### Protected Requests

Include the JWT token in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Authentication Error Responses

| HTTP Status | Meaning |
|---|---|
| 401 | Missing, invalid or expired token |
| 403 | Authenticated user lacks permission |

Inactive staff accounts cannot authenticate.

## 8. Staff Management

All staff management endpoints require Admin authentication.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | List staff accounts |
| GET | `/api/users/:id` | Retrieve staff details |
| POST | `/api/users` | Create staff account |
| PUT | `/api/users/:id` | Update staff account |
| DELETE | `/api/users/:id` | Delete staff account |

### List Staff

```http
GET /api/users?search=&role=&isActive=&page=1&limit=10
```

Supported query parameters:

- `search`: Search staff names or email addresses.
- `role`: Filter by Admin or Receptionist.
- `isActive`: Filter active or inactive accounts.
- `page`: Page number.
- `limit`: Number of results per page.

### Create Staff Account

```json
{
  "name": "Reception Desk",
  "email": "reception@example.com",
  "password": "password123",
  "role": "receptionist"
}
```

Supported roles:

- `admin`
- `receptionist`

### Update Staff Account

```json
{
  "name": "Updated Reception Desk",
  "isActive": true
}
```

Staff accounts can be deactivated without deleting them.

Deactivated accounts cannot log in until reactivated by an administrator.

### Delete Staff Account

```http
DELETE /api/users/:id
```

Only administrators can delete staff accounts.

## 9. Visitor Management

Visitors can be registered and managed by authenticated Admin and Receptionist users.

### Visitor Endpoints

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/visitors` | Authenticated |
| GET | `/api/visitors/:id` | Authenticated |
| POST | `/api/visitors` | Authenticated |
| PUT | `/api/visitors/:id` | Authenticated |
| DELETE | `/api/visitors/:id` | Admin |

### Register a Visitor

```json
{
  "fullName": "Aminata Jallow",
  "phone": "+220 1234567",
  "email": "aminata@example.com",
  "idType": "National ID",
  "idNumber": "ID-10001",
  "company": "Example Company"
}
```

### Visitor Information

| Field | Description |
|---|---|
| fullName | Visitor's full name |
| phone | Visitor's contact number |
| email | Optional email address |
| idType | Identification document type |
| idNumber | Unique identification number |
| company | Optional organisation |
| createdBy | Staff member who registered the visitor |
| createdAt | Registration timestamp |
| updatedAt | Last update timestamp |

Supported identification types:

- National ID
- Passport
- Driver's License
- Other

Identification numbers must be unique.

### Search and Pagination

```http
GET /api/visitors?search=Aminata
```

```http
GET /api/visitors?page=1&limit=10
```

The visitor listing endpoint supports search and pagination.

### Retrieve Visitor Details

```http
GET /api/visitors/:id
```

The response includes visitor information and associated visit history.

### Update Visitor Information

```json
{
  "fullName": "Aminata Jallow Updated",
  "phone": "+220 1234567",
  "company": "Updated Company"
}
```

### Delete Visitor

```http
DELETE /api/visitors/:id
```

Only administrators can delete visitor records.

A visitor with existing visit history cannot be deleted until their associated visit records have been removed.

## 10. Visit Management

The visit management module handles visitor check-in, check-out and visit history.

### Visit Endpoints

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/visits` | Authenticated |
| GET | `/api/visits/:id` | Authenticated |
| POST | `/api/visits` | Authenticated |
| PATCH | `/api/visits/:id/checkout` | Authenticated |
| PUT | `/api/visits/:id` | Authenticated |
| DELETE | `/api/visits/:id` | Admin |

### Check In a Visitor

```json
{
  "visitor": "MONGOOSE_VISITOR_OBJECT_ID",
  "hostName": "Mr. Camara",
  "department": "Accounts",
  "purpose": "Business meeting",
  "notes": "Optional notes"
}
```

The backend automatically generates the check-in timestamp.

### Visit Information

| Field | Description |
|---|---|
| visitor | Reference to registered visitor |
| hostName | Person the visitor is meeting |
| department | Department being visited |
| purpose | Reason for the visit |
| status | checked-in or checked-out |
| checkInTime | Automatically generated check-in time |
| checkOutTime | Automatically generated checkout time |
| handledBy | Staff member handling the visit |
| notes | Optional additional information |

### Check Out a Visitor

```http
PATCH /api/visits/:id/checkout
```

The backend automatically records the checkout timestamp and changes the visit status to `checked-out`.

### Visit Business Rules

- A visitor cannot have more than one active visit.
- A visitor cannot check out more than once.
- Check-in and check-out timestamps are generated by the backend.
- Visit history remains available after checkout.
- Only administrators can delete visit records.

### Visit Search and Filtering

Filter by status:

```http
GET /api/visits?status=checked-in
```

Retrieve completed visits:

```http
GET /api/visits?status=checked-out
```

Filter by date:

```http
GET /api/visits?from=2026-12-01&to=2026-12-31
```

Use pagination:

```http
GET /api/visits?page=1&limit=10
```

Filters and pagination can be combined.

## 11. Dashboard Statistics

### Dashboard Endpoint

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/dashboard/stats` | Authenticated |

The dashboard endpoint provides:

- `visitorsInside`: Number of visitors currently checked in.
- `visitsToday`: Number of visits recorded today.
- `visitsThisWeek`: Number of visits recorded this week.
- `visitsThisMonth`: Number of visits recorded this month.
- `recentVisits`: The latest eight visit records.

Both Admin and Receptionist users can access dashboard statistics.

## 12. API Response Format

Successful responses generally follow this structure:

```json
{
  "success": true,
  "message": "Operation completed successfully.",
  "data": {}
}
```

List endpoints include pagination information:

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "total": 0,
    "page": 1,
    "limit": 10,
    "totalPages": 0,
    "hasNextPage": false,
    "hasPrevPage": false
  }
}
```

Error responses follow this structure:

```json
{
  "success": false,
  "message": "An error occurred."
}
```

### Common HTTP Status Codes

| Status | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request or business rule violation |
| 401 | Authentication required or invalid |
| 403 | Permission denied |
| 404 | Resource not found |
| 409 | Duplicate record or conflict |
| 422 | Validation error, where applicable |
| 500 | Internal server error |

Detailed stack traces are only exposed during development.

## 13. Security Features

The backend implements several security measures:

- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control.
- Active account verification.
- Express Validator request validation.
- Helmet security headers.
- CORS origin restrictions.
- Login rate limiting.
- Centralised error handling.
- Database uniqueness constraints.
- JSON request size limits.

### Login Rate Limiting

Login requests are limited to 10 attempts within a 15-minute window.

Further login attempts are temporarily blocked when the limit is exceeded.

### Security Recommendations

- Never commit `.env` to GitHub.
- Never expose MongoDB credentials or JWT secrets in frontend code.
- Use a strong, unique JWT secret.
- Configure MongoDB Atlas network access carefully.
- Restrict production CORS to the actual frontend origin.
- Keep administrator credentials private.
- Use HTTPS in production.

## 14. Frontend Integration

The React frontend communicates with the backend using Axios or Fetch.

### Local API URL

```text
http://localhost:5000/api
```

### Example Axios Configuration

```javascript
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json"
  }
});

export default api;
```

### Protected API Requests

Include the authentication token:

```javascript
api.get("/visitors", {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
```

### Frontend Responsibilities

The frontend should:

- Manage authenticated user sessions.
- Include JWT tokens in protected requests.
- Protect Admin and Receptionist routes.
- Redirect unauthenticated users after HTTP 401 responses.
- Display access-denied messages for HTTP 403 responses.
- Display validation and server errors.
- Handle loading and success states.
- Refresh dashboard statistics after relevant operations.
- Support visitor search, filtering and pagination.

### Role-Based Frontend Access

**Admin pages:**

- Dashboard
- Visitors
- Visits
- Staff management

**Receptionist pages:**

- Dashboard
- Visitors
- Visits

Staff management must remain restricted to Admin users.

## 15. Production Deployment

The backend is designed to be deployed on Render.

### Render Configuration

| Setting | Value |
|---|---|
| Runtime | Node |
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |

### Production Environment Variables

Configure the following through the Render dashboard:

```env
NODE_ENV=production
MONGO_URI=your_production_mongodb_uri
JWT_SECRET=your_production_jwt_secret
CLIENT_URL=https://your-frontend-name.netlify.app
```

Replace the frontend URL with the actual deployed Netlify origin.

Render provides the `PORT` environment variable automatically.

Never commit production secrets to the repository.

## 16. Project Structure

```text
backend/
│
├── src/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── role.middleware.js
│   │   ├── validation.middleware.js
│   │   ├── error.middleware.js
│   │   └── rateLimit.middleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Visitor.js
│   │   └── Visit.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── visitor.routes.js
│   │   ├── visit.routes.js
│   │   └── dashboard.routes.js
│   │
│   ├── scripts/
│   │   └── seedAdmin.js
│   │
│   ├── services/
│   │
│   ├── utils/
│   │
│   └── app.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## 17. Development Commands

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm start` | Start production server |
| `npm run seed:admin` | Create the initial administrator |

## 18. Known Implementation Considerations

The application checks for an existing active visit before creating a new visit.

For a high-concurrency production environment, enforce this invariant with a stronger database-level strategy or transaction/locking approach.

Concurrent check-in requests should be tested before production deployment.

## 19. Project Information

**Project:** Visitor Management System (VMS)

**Course:** Internet and Web Programming II

**Institution:** University of The Gambia

**Architecture:** MERN Stack

**Backend:** Node.js, Express.js, MongoDB and Mongoose

**Frontend:** React.js

**Repository:** https://github.com/bangura-ousman/vms-mern

---

**End of Backend Documentation**