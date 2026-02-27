# Руководство разработчика — OrderTrack

## Требования

- **Node.js** 18+ (npm в комплекте)
- **.NET 10 SDK**
- **Docker** (для PostgreSQL)
- Рекомендуется: VS Code с расширениями C# и TypeScript

## Настройка окружения

### 1. PostgreSQL в Docker

```bash
# Запустить контейнер
docker run -d --name ordertrack-db -p 5432:5432 \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ordertrack \
  postgres:17

# Проверить статус
docker ps | grep ordertrack-db

# Остановить / запустить
docker stop ordertrack-db
docker start ordertrack-db

# Полностью пересоздать (сброс данных)
docker rm -f ordertrack-db
# Повторить docker run...
```

### 2. Backend

```bash
cd api

# Восстановить пакеты
dotnet restore

# Запустить (миграции применятся автоматически)
dotnet run

# Или с hot-reload
dotnet watch run
```

Backend слушает на `http://localhost:5099`.

### 3. Frontend

```bash
# Установить зависимости
npm install

# Запустить dev-сервер
npm run dev
```

Frontend слушает на `http://localhost:5173`. Vite автоматически проксирует `/api/*` запросы на backend.

## Entity Framework Core

### Создание миграции

```bash
cd api
dotnet ef migrations add <ИмяМиграции>
```

Миграции применяются автоматически при запуске backend (в `Program.cs`).

### Откат миграции

```bash
cd api
dotnet ef database update <ПредыдущаяМиграция>
dotnet ef migrations remove
```

### Сброс базы данных

Самый простой способ — пересоздать Docker-контейнер PostgreSQL. При следующем запуске backend применит все миграции и загрузит seed-данные.

## Добавление новой сущности

### Backend

1. **Model** — создать `api/Models/NewEntity.cs`
   ```csharp
   public class NewEntity
   {
       public Guid Id { get; set; }
       public string Name { get; set; } = string.Empty;
       public DateTime CreatedAt { get; set; }
       public DateTime UpdatedAt { get; set; }
   }
   ```

2. **DbContext** — добавить `DbSet` в `api/Data/AppDbContext.cs`
   ```csharp
   public DbSet<NewEntity> NewEntities => Set<NewEntity>();
   ```
   И настроить в `OnModelCreating` (индексы, precision и т.д.)

3. **DTOs** — создать `api/DTOs/NewEntityDto.cs`
   ```csharp
   public record NewEntityDto(Guid Id, string Name, DateTime CreatedAt, DateTime UpdatedAt);
   public record CreateNewEntityDto(string Name);
   public record UpdateNewEntityDto(string Name);
   ```

4. **Controller** — создать `api/Controllers/NewEntitiesController.cs`
   - GET (list + search), GET/{id}, POST, PUT/{id}, DELETE/{id}
   - Добавить XML-комментарии и `[ProducesResponseType]`

5. **Migration**
   ```bash
   cd api && dotnet ef migrations add AddNewEntity
   ```

6. **Seed** (опционально) — добавить в `api/Data/SeedData.cs`

### Frontend

1. **Type** — добавить интерфейс в `src/types/index.ts`

2. **Context** — создать `src/context/NewEntityContext.tsx`
   - Загрузка данных с API
   - CRUD-методы
   - Поиск/фильтрация

3. **Provider** — обернуть в `App.tsx`

4. **Page** — создать `src/pages/NewEntities.tsx`
   - Таблица с пагинацией
   - Модалки: View, Add/Edit, Delete

5. **Route** — добавить case в `App.tsx` switch

6. **Navigation** — добавить пункт в `Sidebar.tsx`

## Сборка production

### Frontend
```bash
npm run build
```
Output: `dist/` — статические файлы для деплоя.

### Backend
```bash
cd api
dotnet publish -c Release -o publish
```
Output: `api/publish/` — готовое к деплою приложение.

## Структура API-запроса

Все запросы через `apiFetch()` из `src/utils/api.ts`:

```typescript
// GET
const customers = await apiFetch<Customer[]>('/customers');

// GET с параметрами
const customers = await apiFetch<Customer[]>('/customers?search=john');

// POST
const newCustomer = await apiFetch<Customer>('/customers', {
  method: 'POST',
  body: JSON.stringify({ name: 'John', email: 'john@test.com', ... }),
});

// PUT
await apiFetch<Customer>(`/customers/${id}`, {
  method: 'PUT',
  body: JSON.stringify(updatedData),
});

// DELETE
await apiFetch<void>(`/customers/${id}`, { method: 'DELETE' });
```

## Отладка

### Backend логи
Backend выводит SQL-запросы и HTTP-запросы в консоль при запуске через `dotnet run`.

### Swagger UI
Открыть http://localhost:5099/swagger для тестирования API-эндпоинтов напрямую.

### Network tab
В DevTools браузера: вкладка Network → фильтр `api` → видны все запросы к backend.

### PostgreSQL
```bash
# Подключиться к БД
docker exec -it ordertrack-db psql -U postgres -d ordertrack

# Примеры SQL
SELECT * FROM "Customers" LIMIT 5;
SELECT * FROM "Orders" WHERE "Status" = 'Pending';
SELECT COUNT(*) FROM "OrderItems";
```

## Линтинг

```bash
npm run lint
```

Используется ESLint 9 с TypeScript-плагинами.
