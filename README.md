# 💰 Expense Management API (NestJS + MongoDB)

A robust backend API built with **NestJS** and **MongoDB (Mongoose)** for managing personal or team expenses. This project supports **authentication**, **budgets**, **recurring expenses**, **file uploads**, and advanced **reporting**—all with modular architecture, DTO validation, and professional API documentation via Swagger.

---

## 🚀 Features

- 🔐 **Authentication & JWT** – Secure signup/login, JWT-based auth, and user scoping
- 🧾 **Category Management** – Create, list, update, and soft-delete categories
- 💸 **Expense Management** – Add, view, update, and filter expenses with pagination
- 📅 **Budgets** – Set monthly budgets per category
- 🔁 **Recurring Expenses** – Manage subscriptions and repeating costs
- 📊 **Reports** – Generate monthly summaries and trends
- 🗂️ **File Uploads** – Upload and manage receipt images (with validation)
- 🧰 **Validation & DTOs** – Strong input validation using class-validator
- ⚙️ **Mongoose + MongoDB** – Schema-based NoSQL data modeling, compound indexes
- 🛡️ **Helmet Middleware** – Security best practices enabled
- ✅ **Unified Response Format** – Consistent success/error structure
- 📝 **Swagger API Docs** – Interactive docs at `/api`

---

## 🧠 Tech Stack

| Technology | Description |
|-------------|--------------|
| **NestJS** | Node.js framework for scalable backend apps |
| **MongoDB** | NoSQL database for storing all data |
| **Mongoose** | ODM for MongoDB |
| **TypeScript** | Type-safe development |
| **Swagger** | API documentation |
| **Helmet** | Security middleware |
| **Class-Validator / Transformer** | Input validation |
| **Multer** | File upload handling |
| **Jest** | Testing framework |

---

## 📂 Folder Structure

```
📦src
 ┣ 📂common
 ┃ ┗ 📂dto
 ┃ ┃ ┗ 📜pagination.dto.ts
 ┣ 📂config
 ┃ ┗ 📜configuration.ts
 ┣ 📂interfaces
 ┃ ┗ 📂core
 ┃ ┃ ┗ 📜response-payload.interface.ts
 ┣ 📂pages
 ┃ ┣ 📂auth
 ┃ ┃ ┣ 📂dto
 ┃ ┃ ┣ 📂interfaces
 ┃ ┃ ┣ 📜auth.controller.ts
 ┃ ┃ ┣ 📜auth.module.ts
 ┃ ┃ ┗ 📜auth.service.ts
 ┃ ┣ 📂budgets
 ┃ ┃ ┣ 📂dto
 ┃ ┃ ┣ 📂schemas
 ┃ ┃ ┣ 📜budgets.controller.ts
 ┃ ┃ ┣ 📜budgets.module.ts
 ┃ ┃ ┗ 📜budgets.service.ts
 ┃ ┣ 📂category
 ┃ ┃ ┣ 📂dto
 ┃ ┃ ┣ 📂interfaces
 ┃ ┃ ┣ 📂schema
 ┃ ┃ ┣ 📜category.controller.ts
 ┃ ┃ ┣ 📜category.module.ts
 ┃ ┃ ┗ 📜category.service.ts
 ┃ ┣ 📂expenses
 ┃ ┃ ┣ 📂dto
 ┃ ┃ ┣ 📂interface
 ┃ ┃ ┣ 📂schema
 ┃ ┃ ┣ 📜expense.controller.ts
 ┃ ┃ ┣ 📜expense.module.ts
 ┃ ┃ ┗ 📜expense.service.ts
 ┃ ┣ 📂recurring-expenses
 ┃ ┃ ┣ 📂dto
 ┃ ┃ ┣ 📂schemas
 ┃ ┃ ┣ 📜recurring-expenses.controller.ts
 ┃ ┃ ┣ 📜recurring-expenses.module.ts
 ┃ ┃ ┗ 📜recurring-expenses.service.ts
 ┃ ┣ 📂report
 ┃ ┃ ┣ 📂dto
 ┃ ┃ ┣ 📂interfaces
 ┃ ┃ ┣ 📜report.controller.ts
 ┃ ┃ ┣ 📜report.module.ts
 ┃ ┃ ┗ 📜report.service.ts
 ┃ ┣ 📂uploads
 ┃ ┃ ┣ 📂schemas
 ┃ ┃ ┣ 📜uploads.controller.ts
 ┃ ┃ ┣ 📜uploads.module.ts
 ┃ ┃ ┗ 📜uploads.service.ts
 ┃ ┣ 📂users
 ┃ ┃ ┣ 📂dto
 ┃ ┃ ┣ 📂interfaces
 ┃ ┃ ┣ 📂schemas
 ┃ ┃ ┣ 📜users.controller.ts
 ┃ ┃ ┣ 📜users.module.ts
 ┃ ┃ ┗ 📜users.service.ts
 ┣ 📂postman
 ┃ ┗ 📜SoftLab-day8-nestExpenseMngt-adv.postman_collection.json
 ┣ 📜app.controller.spec.ts
 ┣ 📜app.controller.ts
 ┣ 📜app.module.ts
 ┣ 📜app.service.ts
 ┣ 📜main.ts

---
```

# ▶️ Running the Project

## 1. Clone & Install
```bash
pnpm install
```

## 2. Setup Environment
Create a `.env` file in the root with:
```
MONGODB_URI=mongodb://localhost:27017/expense-management
JWT_SECRET=your_jwt_secret
UPLOAD_DIR=uploads/receipts
PORT=3000
```

## 3. Start the development server
```bash
pnpm start:dev
```

## 4. Access API & Docs
- API: http://localhost:3000/api
- Swagger: http://localhost:3000/api

---

# 📡 API Endpoints

## 🛡️ Auth APIs
### Signup
POST /api/auth/signup
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "yourpassword"
}
```
**Success:**
```json
{
  "success": true,
  "message": "Signup successful",
  "data": {
    "token": "<jwt_token>",
    "user": { "id": "...", "name": "John Doe", "email": "john@example.com" }
  }
}
```
**Error:**
```json
{
  "success": false,
  "message": "Email already exists"
}
```

### Login
POST /api/auth/login
```json
{
  "email": "john@example.com",
  "password": "yourpassword"
}
```
**Success:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<jwt_token>",
    "user": { "id": "...", "name": "John Doe", "email": "john@example.com" }
  }
}
```
**Error:**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

## 👤 User APIs
### Get Current User
GET /api/users/me
**Success:**
```json
{
  "success": true,
  "message": "User profile fetched",
  "data": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

---

## 🏷️ Category APIs
### Create Category
POST /api/categories/create
```json
{
  "name": "Food",
  "slug": "food"
}
```
**Success:**
```json
{
  "success": true,
  "message": "Category created successfully",
  "data": {
    "_id": "...",
    "name": "Food",
    "slug": "food"
  }
}
```
**Error:**
```json
{
  "success": false,
  "message": "Category already exists"
}
```

### Get Categories
GET /api/categories
**Success:**
```json
{
  "success": true,
  "message": "Categories fetched successfully",
  "data": [
    { "_id": "...", "name": "Food", "slug": "food" },
    { "_id": "...", "name": "Travel", "slug": "travel" }
  ]
}
```

### Update Category
PUT /api/categories/:id
```json
{
  "name": "New Name",
  "slug": "new-slug"
}
```
**Success:**
```json
{
  "success": true,
  "message": "Category updated successfully",
  "data": { "_id": "...", "name": "New Name", "slug": "new-slug" }
}
```

### Restore Category
PATCH /api/categories/:id/restore
**Success:**
```json
{
  "success": true,
  "message": "Category restored successfully"
}
```

### Delete Category
DELETE /api/categories/:id
**Success:**
```json
{
  "success": true,
  "message": "Category deleted successfully"
}
```

---

## 💸 Expense APIs
### Create Expense
POST /api/expenses/create
```json
{
  "title": "Lunch at KFC",
  "amount": 15.5,
  "categoryId": "...",
  "date": "2025-10-10",
  "note": "With colleagues"
}
```
**Success:**
```json
{
  "success": true,
  "message": "Expense created successfully",
  "data": {
    "_id": "...",
    "title": "Lunch at KFC",
    "amount": 15.5,
    "categoryId": { "_id": "...", "name": "Food", "slug": "food" },
    "date": "2025-10-10T00:00:00.000Z",
    "note": "With colleagues"
  }
}
```
**Error:**
```json
{
  "success": false,
  "message": "Invalid category ID"
}
```

### Update Expense
PUT /api/expenses/:id
```json
{
  "title": "Dinner at Pizza Hut"
}
```
**Success:**
```json
{
  "success": true,
  "message": "Expense updated successfully",
  "data": { "_id": "...", "title": "Dinner at Pizza Hut" }
}
```

### Delete Expense (Soft Delete)
DELETE /api/expenses/:id
**Success:**
```json
{
  "success": true,
  "message": "Expense deleted successfully"
}
```

### Restore Expense
PATCH /api/expenses/:id/restore
**Success:**
```json
{
  "success": true,
  "message": "Expense restored successfully"
}
```

### Get Expenses (with filters)
GET /api/expenses?month=2025-10&categoryId=...&page=1&limit=10
**Success:**
```json
{
  "success": true,
  "message": "Expenses fetched",
  "count": 1,
  "data": [
    {
      "_id": "...",
      "title": "Lunch at KFC",
      "amount": 15.5,
      "categoryId": { "name": "Food", "slug": "food" },
      "date": "2025-10-10T00:00:00.000Z",
      "note": "With colleagues"
    }
  ]
}
```
**Error:**
```json
{
  "statusCode": 400,
  "message": "Invalid month format"
}
```

### Export Expenses
GET /api/expenses/export?month=YYYY-MM&categoryId=...&format=csv|json
**Success:**
- Returns a downloadable CSV or JSON file of expenses.

### Update Expense Receipt
PATCH /api/expenses/:id/receipt
```json
{
  "fileId": "your_file_id"
}
```
**Success:**
```json
{
  "success": true,
  "message": "Receipt updated successfully"
}
```

---

## 📅 Budgets APIs
### Create Budget
POST /api/budgets/create
```json
{
  "month": "2025-10",
  "limit": 500,
  "categoryId": "..."
}
```
**Success:**
```json
{
  "success": true,
  "message": "Budget created successfully",
  "data": { "_id": "...", "month": "2025-10", "limit": 500, "categoryId": "..." }
}
```

### Get Budgets
GET /api/budgets?month=2025-10
**Success:**
```json
{
  "success": true,
  "message": "Budgets fetched successfully",
  "data": [
    { "_id": "...", "month": "2025-10", "limit": 500, "categoryId": "..." }
  ]
}
```

### Update Budget
PUT /api/budgets/:id
```json
{
  "limit": 600
}
```
**Success:**
```json
{
  "success": true,
  "message": "Budget updated successfully",
  "data": { "_id": "...", "limit": 600 }
}
```

### Delete Budget
DELETE /api/budgets/:id
**Success:**
```json
{
  "success": true,
  "message": "Budget deleted successfully"
}
```

---

## 🔁 Recurring Expenses APIs
### Create Recurring Expense
POST /api/recurring-expenses/create
```json
{
  "title": "Netflix Subscription",
  "amount": 15.99,
  "categoryId": "...",
  "cadence": "monthly",
  "startDate": "2025-10-01"
}
```
**Success:**
```json
{
  "success": true,
  "message": "Recurring expense created successfully",
  "data": { "_id": "...", "title": "Netflix Subscription" }
}
```

### Get Recurring Expenses
GET /api/recurring-expenses
**Success:**
```json
{
  "success": true,
  "message": "Recurring expenses fetched successfully",
  "data": [
    { "_id": "...", "title": "Netflix Subscription" }
  ]
}
```

### Update Recurring Expense
PUT /api/recurring-expenses/:id
```json
{
  "amount": 17.99
}
```
**Success:**
```json
{
  "success": true,
  "message": "Recurring expense updated successfully",
  "data": { "_id": "...", "amount": 17.99 }
}
```

### Delete Recurring Expense
DELETE /api/recurring-expenses/:id?permanent=false
**Success:**
```json
{
  "success": true,
  "message": "Recurring expense deleted successfully"
}
```

---

## 📊 Report APIs
### Monthly Summary
GET /api/reports/summary?month=2025-10
**Success:**
```json
{
  "success": true,
  "message": "Report generated successfully",
  "data": {
    "month": "2025-10",
    "totalAmount": 450.75,
    "categoryTotals": [
      { "category": "Food", "total": 200.5 },
      { "category": "Travel", "total": 150.25 },
      { "category": "Shopping", "total": 100.0 }
    ]
  }
}
```

### Trend Report
GET /api/reports/trend?from=2025-01&to=2025-10&movingAverage=true
**Success:**
```json
{
  "success": true,
  "message": "Trend report generated successfully",
  "data": [
    { "month": "2025-01", "total": 100 },
    { "month": "2025-02", "total": 120 }
  ]
}
```

---

## 🗂️ File Upload APIs
### Upload Receipt
POST /api/uploads/receipt (multipart/form-data)
- file: (image file)
- meta: (optional JSON string)
**Success:**
```json
{
  "success": true,
  "message": "Receipt uploaded",
  "data": {
    "fileId": "...",
    "originalName": "receipt.jpg",
    "userId": "..."
  }
}
```
**Error:**
```json
{
  "success": false,
  "message": "Invalid file type"
}
```

### Get Receipt File
GET /api/uploads/receipts/:fileId
**Success:**
- Returns the file as a download/stream if found and authorized.

---

# 📦 Response Format

All responses follow a consistent structure via `ResponsePayload` interface:
```ts
export interface ResponsePayload {
  success: boolean;
  message: string;
  data?: any;
  count?: number;
}
```

---

# 🧪 Postman Collection

Import the included Postman collection (`SoftLab-day8-nestExpenseMngt-adv.postman_collection.json`) to test all endpoints quickly.

---

# 🛠️ Developer Notes

- **Pagination** supported for all list endpoints via PaginationDto
- **Soft Delete** implemented for Category and Expense
- **Indexing** applied in Mongoose schemas for optimized queries
- **ValidationPipe** globally enabled
- **Helmet** middleware used for security
- **Swagger** enabled for API docs
- **File upload validation** for type/size
- **Global error handling** and unified response
- **Authentication** required for all sensitive endpoints
- **Cron jobs** for recurring expense automation
- **Test coverage** with Jest (unit/e2e)

---

# 👨‍💻 Author

Md Mahfuzur Rahman  
Full-Stack Developer | Learning NestJS + MongoDB  
📧 mohammadshishir7@gmail.com

<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

<p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>

---

## Project setup

```bash
$ pnpm install
```

## Compile and run the project

```bash
# development
$ pnpm run start

# watch mode
$ pnpm run start:dev

# production mode
$ pnpm run start:prod
```

## Run tests

```bash
# unit tests
$ pnpm run test

# e2e tests
$ pnpm run test:e2e

# test coverage
$ pnpm run test:cov
```

## Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [Discord channel](https://discord.gg/G7Qnnhy)
- [Courses](https://courses.nestjs.com/)
- [NestJS Devtools](https://devtools.nestjs.com)
- [Jobs board](https://jobs.nestjs.com)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
