# API Reference — OrderTrack

Base URL: `http://localhost:5099`
Swagger UI: `http://localhost:5099/swagger`

Все ответы в формате JSON с camelCase-именами свойств. Enum-значения — строки.

---

## Customers

### GET /api/customers

Список всех клиентов. Поддерживает поиск по имени и email.

**Query Parameters:**
| Параметр | Тип | Описание |
|----------|-----|----------|
| search | string | Поиск по имени или email (case-insensitive) |

**Response:** `200 OK` — `CustomerDto[]`

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "name": "John Smith",
    "email": "john.smith@example.com",
    "phone": "(555) 123-4567",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "notes": "VIP customer",
    "totalOrders": 5,
    "totalSpent": 1234.56,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-06-20T14:22:00Z"
  }
]
```

### GET /api/customers/{id}

Получить клиента по ID.

**Response:** `200 OK` — `CustomerDto` | `404 Not Found`

### POST /api/customers

Создать нового клиента.

**Request Body:** `CreateCustomerDto`
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "(555) 987-6543",
  "address": "456 Oak Ave",
  "city": "Los Angeles",
  "state": "CA",
  "zip": "90001",
  "notes": ""
}
```

**Response:** `201 Created` — `CustomerDto` с заголовком `Location`

### PUT /api/customers/{id}

Обновить клиента.

**Request Body:** `UpdateCustomerDto` (аналогично CreateCustomerDto)

**Response:** `200 OK` — `CustomerDto` | `404 Not Found`

### DELETE /api/customers/{id}

Удалить клиента. Каскадно удаляет все связанные заказы.

**Response:** `204 No Content` | `404 Not Found`

---

## Products

### GET /api/products

Список товаров с фильтрацией.

**Query Parameters:**
| Параметр | Тип | Описание |
|----------|-----|----------|
| search | string | Поиск по названию или SKU |
| category | string | Фильтр по категории (точное совпадение) |

**Категории:** Electronics, Clothing, Food & Beverages, Home & Garden, Sports, Books, Beauty

**Response:** `200 OK` — `ProductDto[]`

```json
[
  {
    "id": "...",
    "name": "Wireless Mouse",
    "sku": "ELEC-001",
    "category": "Electronics",
    "description": "Ergonomic wireless mouse",
    "price": 29.99,
    "costPrice": 12.50,
    "stockQuantity": 150,
    "minStockLevel": 20,
    "imageUrl": "https://example.com/mouse.jpg",
    "createdAt": "2024-01-10T08:00:00Z",
    "updatedAt": "2024-06-15T12:00:00Z"
  }
]
```

### GET /api/products/{id}

**Response:** `200 OK` — `ProductDto` | `404 Not Found`

### POST /api/products

**Request Body:** `CreateProductDto`
```json
{
  "name": "Wireless Mouse",
  "sku": "ELEC-042",
  "category": "Electronics",
  "description": "Ergonomic wireless mouse",
  "price": 29.99,
  "costPrice": 12.50,
  "stockQuantity": 150,
  "minStockLevel": 20,
  "imageUrl": "https://example.com/mouse.jpg"
}
```

**Response:** `201 Created` — `ProductDto`

### PUT /api/products/{id}

**Request Body:** `UpdateProductDto`

**Response:** `200 OK` — `ProductDto` | `404 Not Found`

### DELETE /api/products/{id}

Удаление невозможно, если товар присутствует в заказах (Restrict).

**Response:** `204 No Content` | `404 Not Found`

---

## Orders

### GET /api/orders

Список заказов с фильтрацией.

**Query Parameters:**
| Параметр | Тип | Описание |
|----------|-----|----------|
| search | string | Поиск по номеру инвойса или имени клиента |
| status | string | Фильтр по статусу (Pending, Processing, Completed, Cancelled, Refunded) |

**Response:** `200 OK` — `OrderDto[]`

```json
[
  {
    "id": "...",
    "customerId": "...",
    "customerName": "John Smith",
    "invoiceNumber": "INV-2024-001",
    "orderDate": "2024-06-20T14:30:00Z",
    "status": "Completed",
    "paymentMethod": "Credit Card",
    "tax": 15.00,
    "discount": 5.00,
    "total": 160.00,
    "notes": "Express delivery",
    "items": [
      {
        "id": "...",
        "productId": "...",
        "productName": "Wireless Mouse",
        "quantity": 2,
        "unitPrice": 29.99,
        "discount": 0,
        "total": 59.98
      }
    ],
    "createdAt": "2024-06-20T14:30:00Z",
    "updatedAt": "2024-06-20T14:30:00Z"
  }
]
```

### GET /api/orders/{id}

**Response:** `200 OK` — `OrderDto` | `404 Not Found`

### POST /api/orders

**Request Body:** `CreateOrderDto`
```json
{
  "customerId": "550e8400-...",
  "status": "Pending",
  "paymentMethod": "Credit Card",
  "tax": 10.00,
  "discount": 0,
  "notes": "Rush order",
  "items": [
    {
      "productId": "...",
      "quantity": 3,
      "unitPrice": 29.99,
      "discount": 0
    }
  ]
}
```

InvoiceNumber генерируется автоматически (`INV-{year}-{sequence}`).

**Response:** `201 Created` — `OrderDto`

### PUT /api/orders/{id}

**Request Body:** `UpdateOrderDto`
```json
{
  "status": "Completed",
  "paymentMethod": "Credit Card",
  "discount": 5.00,
  "notes": "Delivered"
}
```

Обновляет статус, способ оплаты, скидку и заметки. Позиции заказа не изменяются через PUT.

**Response:** `200 OK` — `OrderDto` | `404 Not Found`

### DELETE /api/orders/{id}

Каскадно удаляет позиции заказа.

**Response:** `204 No Content` | `404 Not Found`

---

## Коды ошибок

| Код | Описание |
|-----|----------|
| 200 | Успешный запрос |
| 201 | Ресурс создан |
| 204 | Успешное удаление (без тела ответа) |
| 400 | Невалидные данные запроса |
| 404 | Ресурс не найден |
| 500 | Внутренняя ошибка сервера |
