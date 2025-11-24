## Customer Hub API Server

Backend service for the customer management system, providing REST APIs to manage customers and contacts stored in the on-premise MSSQL database (`acc-test`).

### Prerequisites
- Node.js 18+
- npm 10+
- Access to MSSQL server (`192.168.0.43`, database `acc-test`)

### Setup
```bash
cd api-server
npm install
```

Create `.env` (or copy from `.env.example` if available):
```env
PORT=3000
CORS_ORIGIN=http://localhost:8080

DB_SERVER=192.168.0.43
DB_PORT=1433
DB_DATABASE=acc-test
DB_USER=sa
DB_PASSWORD=sa
DB_TRUST_CERT=true
```

### Development
```bash
npm run dev
```

This starts Nodemon + ts-node with hot reload. Health check: `GET http://localhost:3000/health`.

### Build & Production
```bash
npm run build
npm start
```

### API Overview

#### Customers
| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/customers?search=&limit=&offset=` | List customers |
| GET | `/api/customers/:id` | Get customer detail |
| POST | `/api/customers` | Create new customer |
| PUT | `/api/customers/:id` | Update customer |
| DELETE | `/api/customers/:id` | Delete customer and its contacts |

Request example:
```json
POST /api/customers
{
  "company_code": "AC001",
  "company_name": "Acme Corp",
  "company_email": "info@acme.com",
  "currency": "USD"
}
```

#### Contacts
| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/customers/:customerId/contacts` | List contacts for a customer |
| POST | `/api/customers/:customerId/contacts` | Create contact under a customer |
| GET | `/api/contacts/:id` | Get contact detail |
| PUT | `/api/contacts/:id` | Update contact |
| DELETE | `/api/contacts/:id` | Delete contact |

Contact creation example:
```json
POST /api/customers/<customerId>/contacts
{
  "name": "John Doe",
  "position": "Manager",
  "mobile": "0912-000-000",
  "email": "john@example.com"
}
```

### Directory Structure
```
api-server/
  src/
    config/            # Database connection
    controllers/       # Express handlers
    services/          # Business logic & DB queries
    routes/            # Express routers
    middlewares/       # Shared middlewares (validation, error handling)
    validators/        # Zod schemas
    types/             # Shared TypeScript interfaces
    server.ts          # App entry point
```

### Testing
- Use Postman/Thunder Client collection or add automated tests later.
- Key paths to test:
  - `/api/customers` CRUD
  - `/api/customers/:customerId/contacts` list/create
  - `/api/contacts/:id` update/delete
  - Error responses (validation, not found)

### Notes
- Ensure MSSQL schema (customers, contacts tables, triggers) exists before running.
- All responses follow `{ success: boolean, data?: any, error?: { message, details } }`.
- Authentication is not included yet; add as future enhancement if needed.

