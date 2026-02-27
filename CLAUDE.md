# OrderTrack - Store Management System

## Project Overview

Full-stack store management application with a React/TypeScript frontend and ASP.NET Core backend connected to PostgreSQL.

## Architecture

```
Order/                  ← Project root (frontend)
├── api/                ← ASP.NET Core backend (.NET 10)
│   ├── Controllers/    ← REST API controllers (Customers, Products, Orders)
│   ├── Models/         ← EF Core entity models + enums
│   ├── DTOs/           ← Request/response data transfer objects (records)
│   ├── Data/           ← DbContext + seed data
│   ├── Migrations/     ← EF Core migrations (PostgreSQL)
│   └── Program.cs      ← App entry point (DI, middleware, auto-migrate)
├── src/                ← React frontend
│   ├── components/
│   │   ├── layout/     ← Header, Sidebar, Layout
│   │   └── ui/         ← Reusable: Button, Card, Table, Badge, Modal, ConfirmDialog
│   ├── context/        ← React Context providers (Auth, Order, Product, Customer)
│   ├── pages/          ← Page components (Dashboard, Orders, Products, Customers, Reports, Settings, Login)
│   ├── types/          ← TypeScript interfaces and enums
│   └── utils/          ← API wrapper (apiFetch), mock data (legacy)
└── vite.config.ts      ← Vite config with /api proxy to backend
```

## Tech Stack

**Frontend:** React 18.3, TypeScript 5.5, Vite 5.4, Tailwind CSS 3.4, lucide-react
**Backend:** ASP.NET Core (.NET 10), Entity Framework Core 10, Npgsql
**Database:** PostgreSQL 17 (Docker)
**API Docs:** Swashbuckle (Swagger UI at /swagger)

## Key Conventions

- **Routing:** State-based routing via `useState` + switch in `App.tsx` (no react-router)
- **State management:** React Context API — one context per entity (OrderContext, ProductContext, CustomerContext, AuthContext)
- **API communication:** `src/utils/api.ts` → `apiFetch<T>(path, options)` wrapper over `fetch()`. Vite proxies `/api` to backend
- **JSON serialization:** camelCase properties, enums serialized as strings via `JsonStringEnumConverter`
- **CRUD UI pattern:** Modal-based — view card, add/edit form, ConfirmDialog for delete. Consistent across all entity pages
- **Auth:** Mock only (AuthContext) — no real auth on backend
- **Database:** Auto-migration + seed on startup in `Program.cs`
- **CSS:** Tailwind utility classes, emerald as primary color

## Running the Project

### Prerequisites
- Node.js 18+
- .NET 10 SDK
- Docker (for PostgreSQL)

### Start PostgreSQL
```bash
docker run -d --name ordertrack-db -p 5432:5432 \
  -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ordertrack postgres:17
```

### Start Backend (port 5099)
```bash
cd api
dotnet run
```
Backend auto-runs migrations and seeds data on first start.

### Start Frontend (port 5173)
```bash
npm install
npm run dev
```
Vite proxies `/api/*` requests to `http://localhost:5099`.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/customers | List customers (search via `?search=`) |
| GET | /api/customers/{id} | Get customer by ID |
| POST | /api/customers | Create customer |
| PUT | /api/customers/{id} | Update customer |
| DELETE | /api/customers/{id} | Delete customer |
| GET | /api/products | List products (`?search=`, `?category=`) |
| GET | /api/products/{id} | Get product by ID |
| POST | /api/products | Create product |
| PUT | /api/products/{id} | Update product |
| DELETE | /api/products/{id} | Delete product |
| GET | /api/orders | List orders (`?search=`, `?status=`) |
| GET | /api/orders/{id} | Get order by ID |
| POST | /api/orders | Create order |
| PUT | /api/orders/{id} | Update order |
| DELETE | /api/orders/{id} | Delete order |

Swagger UI: http://localhost:5099/swagger

## Database

**Connection string** (in `api/appsettings.Development.json`):
```
Host=localhost;Port=5432;Database=ordertrack;Username=postgres;Password=postgres
```

**Tables:** Customers, Products, Orders, OrderItems
**Enums stored as strings:** OrderStatus, PaymentMethod

## Build

```bash
# Frontend
npm run build        # Output: dist/

# Backend
cd api && dotnet build
```

## Common Tasks

- **Add EF migration:** `cd api && dotnet ef migrations add <Name>`
- **Reset database:** Restart the Docker container, backend will re-migrate and re-seed
- **Add new entity:** Create Model → DTO → Controller → add DbSet in AppDbContext → create migration → add Context + Page on frontend
