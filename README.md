# OrderTrack — Store Management System

Система управления магазином: заказы, товары, клиенты, отчёты.

## Стек технологий

| Слой | Технологии |
|------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | ASP.NET Core (.NET 10), Entity Framework Core |
| База данных | PostgreSQL 17 |
| Документация API | Swagger (Swashbuckle) |

## Скриншот

Приложение включает:
- **Dashboard** — метрики, графики продаж, последние заказы
- **Orders** — управление заказами (CRUD, фильтрация по статусу)
- **Products** — каталог товаров (CRUD, фильтрация по категории)
- **Customers** — база клиентов (CRUD, поиск)
- **Reports** — аналитика продаж
- **Settings** — настройки магазина

## Быстрый старт

### 1. Запустить PostgreSQL

```bash
docker run -d --name ordertrack-db -p 5432:5432 \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ordertrack \
  postgres:17
```

### 2. Запустить backend

```bash
cd api
dotnet run
```

Backend запускается на `http://localhost:5099`. При первом запуске автоматически применяются миграции и загружаются тестовые данные (15 клиентов, 31 товар, 30 заказов).

Swagger UI доступен по адресу: http://localhost:5099/swagger

### 3. Запустить frontend

```bash
npm install
npm run dev
```

Frontend запускается на `http://localhost:5173`. Vite проксирует API-запросы (`/api/*`) на backend.

### 4. Войти в систему

Используйте mock-авторизацию — любой email/пароль.

## Структура проекта

```
Order/
├── api/                          # ASP.NET Core backend
│   ├── Controllers/
│   │   ├── CustomersController.cs
│   │   ├── ProductsController.cs
│   │   └── OrdersController.cs
│   ├── Models/
│   │   ├── Enums.cs              # OrderStatus, PaymentMethod
│   │   ├── Customer.cs
│   │   ├── Product.cs
│   │   ├── Order.cs
│   │   └── OrderItem.cs
│   ├── DTOs/
│   │   ├── CustomerDto.cs
│   │   ├── ProductDto.cs
│   │   └── OrderDto.cs
│   ├── Data/
│   │   ├── AppDbContext.cs        # EF Core DbContext
│   │   └── SeedData.cs           # Тестовые данные
│   ├── Migrations/
│   ├── Program.cs                 # Точка входа
│   └── appsettings.Development.json
├── src/                           # React frontend
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Layout.tsx
│   │   │   ├── Header.tsx
│   │   │   └── Sidebar.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Table.tsx
│   │       ├── Badge.tsx
│   │       ├── Modal.tsx
│   │       └── ConfirmDialog.tsx
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   ├── OrderContext.tsx
│   │   ├── ProductContext.tsx
│   │   └── CustomerContext.tsx
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Orders.tsx
│   │   ├── Products.tsx
│   │   ├── Customers.tsx
│   │   ├── Reports.tsx
│   │   ├── Settings.tsx
│   │   └── Login.tsx
│   ├── types/
│   │   └── index.ts
│   └── utils/
│       ├── api.ts                 # API-клиент (fetch wrapper)
│       └── mockData.ts           # Legacy mock-данные
├── vite.config.ts
├── tailwind.config.js
├── package.json
└── CLAUDE.md
```

## API

### Customers

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/api/customers` | Список клиентов. Query: `search` |
| GET | `/api/customers/{id}` | Клиент по ID |
| POST | `/api/customers` | Создать клиента |
| PUT | `/api/customers/{id}` | Обновить клиента |
| DELETE | `/api/customers/{id}` | Удалить клиента |

### Products

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/api/products` | Список товаров. Query: `search`, `category` |
| GET | `/api/products/{id}` | Товар по ID |
| POST | `/api/products` | Создать товар |
| PUT | `/api/products/{id}` | Обновить товар |
| DELETE | `/api/products/{id}` | Удалить товар |

### Orders

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/api/orders` | Список заказов. Query: `search`, `status` |
| GET | `/api/orders/{id}` | Заказ по ID (с позициями) |
| POST | `/api/orders` | Создать заказ |
| PUT | `/api/orders/{id}` | Обновить заказ |
| DELETE | `/api/orders/{id}` | Удалить заказ |

Полная документация API с примерами: http://localhost:5099/swagger

## Модели данных

### Customer
- `id` (GUID) — уникальный идентификатор
- `name`, `email`, `phone` — контактные данные
- `address`, `city`, `state`, `zip` — адрес
- `notes` — заметки (опционально)
- `totalOrders`, `totalSpent` — вычисляемые поля (не хранятся в БД)

### Product
- `id` (GUID), `name`, `sku` — идентификация
- `category` — категория (Electronics, Clothing, Food & Beverages, Home & Garden, Sports, Books, Beauty)
- `description` — описание
- `price`, `costPrice` — цена продажи и себестоимость
- `stockQuantity`, `minStockLevel` — остаток и минимальный уровень
- `imageUrl` — URL изображения (опционально)

### Order
- `id` (GUID), `invoiceNumber` — идентификация
- `customerId` → `Customer` — связь с клиентом
- `orderDate` — дата заказа
- `status` — Pending | Processing | Completed | Cancelled | Refunded
- `paymentMethod` — Cash | Credit Card | Debit Card | Bank Transfer | Check | Other
- `items[]` — позиции заказа (OrderItem)
- `tax`, `discount`, `total` — суммы

### OrderItem
- `id` (GUID)
- `orderId` → `Order`, `productId` → `Product` — связи
- `productName` — название товара (денормализовано)
- `quantity`, `unitPrice`, `discount`, `total`

## Сборка

```bash
# Frontend production build
npm run build

# Backend build
cd api && dotnet build
```

## Требования

- Node.js 18+
- .NET 10 SDK
- Docker (для PostgreSQL)
