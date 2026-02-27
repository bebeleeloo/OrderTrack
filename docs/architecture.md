# Архитектура OrderTrack

## Общая схема

```
┌──────────────┐     proxy /api/*     ┌──────────────────┐     EF Core     ┌────────────┐
│   Browser    │ ◄──────────────────► │  ASP.NET Core    │ ◄────────────► │ PostgreSQL │
│              │     Vite :5173       │  API :5099       │                │    :5432   │
│  React SPA   │                      │                  │                │            │
└──────────────┘                      └──────────────────┘                └────────────┘
```

## Frontend

### Технологии
- **React 18** — UI-библиотека
- **TypeScript** — типизация
- **Vite** — сборщик (dev-server с HMR + production build)
- **Tailwind CSS** — утилитарные CSS-классы
- **lucide-react** — иконки

### Маршрутизация

Маршрутизация реализована через `useState` в `App.tsx` без react-router:

```tsx
const [currentPage, setCurrentPage] = useState('dashboard');

// В рендере:
switch (currentPage) {
  case 'dashboard': return <Dashboard />;
  case 'orders': return <Orders />;
  // ...
}
```

Навигация происходит через `setCurrentPage()` передаваемый в Sidebar и Header.

### State Management

Четыре контекста React Context API:

| Контекст | Ответственность |
|----------|----------------|
| `AuthContext` | Авторизация (mock), текущий пользователь |
| `OrderContext` | Заказы: загрузка, CRUD, поиск, фильтрация |
| `ProductContext` | Товары: загрузка, CRUD, поиск, фильтрация |
| `CustomerContext` | Клиенты: загрузка, CRUD, поиск |

Каждый контекст:
1. Загружает данные с API при монтировании (`useEffect` + `apiFetch`)
2. Хранит полный список и отфильтрованный список
3. Предоставляет CRUD-методы (add, update, delete)
4. Управляет поисковым запросом и фильтрами

### Компоненты

**Layout:**
- `Layout` — обёртка с боковой панелью и хедером
- `Sidebar` — навигация с иконками и бейджами
- `Header` — верхняя панель с поиском и профилем

**UI (переиспользуемые):**
- `Button` — кнопка с вариантами (primary, secondary, danger, light, ghost), размерами и состояниями
- `Card` — карточка-контейнер
- `Table` — таблица с generic типизацией (`<T>`) для данных
- `Badge` — цветной бейдж для статусов
- `Modal` — модальное окно (sm/md/lg) с закрытием по Escape и backdrop
- `ConfirmDialog` — диалог подтверждения удаления

**Pages:**
Каждая страница сущности (Customers, Products, Orders) включает:
- Таблицу с поиском и пагинацией
- Модалку просмотра (View) — readonly карточка
- Модалку добавления/редактирования (Add/Edit) — форма
- Диалог удаления (Delete) — ConfirmDialog

### API-клиент

```typescript
// src/utils/api.ts
const API_BASE = '/api';

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  if (response.status === 204) return undefined as T;
  return response.json();
}
```

В dev-режиме Vite проксирует `/api/*` на `http://localhost:5099`.

---

## Backend

### Технологии
- **ASP.NET Core** (.NET 10) — веб-фреймворк
- **Entity Framework Core 10** — ORM
- **Npgsql** — PostgreSQL-провайдер для EF Core
- **Swashbuckle** — Swagger UI + OpenAPI спецификация

### Слои

```
Controllers  →  DTOs  →  Models  →  DbContext  →  PostgreSQL
(HTTP API)     (I/O)    (Entity)    (EF Core)     (Storage)
```

Нет отдельного слоя сервисов — контроллеры работают напрямую с DbContext. Это подходит для текущего масштаба проекта.

### Модели (EF Core entities)

Находятся в `api/Models/`. Связи:
- `Customer` ← 1:N → `Order` (cascade delete)
- `Order` ← 1:N → `OrderItem` (cascade delete)
- `Product` ← 1:N → `OrderItem` (restrict delete)

### DTOs

Находятся в `api/DTOs/`. Реализованы как C# `record`:
- `*Dto` — для ответов (GET)
- `Create*Dto` — для создания (POST)
- `Update*Dto` — для обновления (PUT)

Маппинг Entity → DTO выполняется в приватных методах `ToDto()` внутри контроллеров.

### Конфигурация БД

`AppDbContext` использует Fluent API для:
- Уникальных индексов (`Customer.Email`, `Product.SKU`, `Order.InvoiceNumber`)
- Точности decimal-полей (18,2)
- Хранения enum как строк (`HasConversion<string>()`)
- Настройки каскадов FK

### Seed Data

`SeedData.cs` загружает тестовые данные при первом запуске:
- 15 клиентов
- 31 товар (7 категорий)
- 30 заказов с позициями
- Использует `Random(42)` для воспроизводимости

### JSON-сериализация

```csharp
builder.Services.AddControllers()
    .AddJsonOptions(options => {
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });
```

Enum'ы сериализуются как строки: `"Pending"`, `"Credit Card"` и т.д.

### CORS

Разрешён origin `http://localhost:5173` (Vite dev-server).

### Startup Flow

1. Настройка DI (DbContext, Controllers, CORS, Swagger)
2. Build app
3. Авто-миграция (`db.Database.MigrateAsync()`)
4. Seed данных (`SeedData.Initialize(db)`)
5. Middleware: Swagger (dev only) → CORS → Controllers

---

## База данных

### Схема

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│  Customers  │       │   Orders    │       │  Products   │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ Id (PK)     │──1:N──│ Id (PK)     │       │ Id (PK)     │
│ Name        │       │ CustomerId  │──FK   │ Name        │
│ Email (UQ)  │       │ InvoiceNum  │  (UQ) │ SKU (UQ)    │
│ Phone       │       │ OrderDate   │       │ Category    │
│ Address     │       │ Status      │       │ Description │
│ City        │       │ PaymentMeth │       │ Price       │
│ State       │       │ Tax         │       │ CostPrice   │
│ Zip         │       │ Discount    │       │ StockQty    │
│ Notes       │       │ Total       │       │ MinStockLvl │
│ CreatedAt   │       │ Notes       │       │ ImageUrl    │
│ UpdatedAt   │       │ CreatedAt   │       │ CreatedAt   │
└─────────────┘       │ UpdatedAt   │       │ UpdatedAt   │
                      └──────┬──────┘       └──────┬──────┘
                             │                     │
                             │    ┌────────────┐   │
                             └─N──│ OrderItems │──N┘
                                  ├────────────┤
                                  │ Id (PK)    │
                                  │ OrderId FK │
                                  │ ProductId  │
                                  │ ProductName│
                                  │ Quantity   │
                                  │ UnitPrice  │
                                  │ Discount   │
                                  │ Total      │
                                  └────────────┘
```

### Подключение

```
Host=localhost;Port=5432;Database=ordertrack;Username=postgres;Password=postgres
```

Docker:
```bash
docker run -d --name ordertrack-db -p 5432:5432 \
  -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ordertrack postgres:17
```
