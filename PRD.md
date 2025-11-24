# 客戶管理系統 - 資料庫遷移與架構重構 PRD

## 文件資訊
- **專案名稱**: 客戶管理系統 (Customer Hub)
- **版本**: 1.0.0
- **建立日期**: 2025-01-15
- **狀態**: 待確認

---

## 1. 專案概述

### 1.1 專案背景
目前客戶管理系統使用 Supabase (PostgreSQL 雲端資料庫)，需要重構為使用本機 MSSQL 資料庫，並重構架構以實現前後端分離。**注意：不進行資料遷移，將從空資料庫開始建立新系統。**

### 1.2 專案目標
1. 建立本機 MSSQL 資料庫架構
2. 建立獨立的前端 API 呼叫層
3. 建立獨立的後端 API Server
4. 實現前後端完全分離的架構
5. 保持現有功能完整性
6. **注意**: 不進行資料遷移，將從空資料庫開始

### 1.3 專案範圍
- 前端：React + TypeScript + Vite
- 後端：Node.js + Express (或其他 Node.js 框架) + MSSQL
- 資料庫：MSSQL Server

---

## 2. 現狀分析

### 2.1 現有技術棧
- **前端框架**: React 18 + TypeScript
- **狀態管理**: React Query (@tanstack/react-query)
- **UI 框架**: shadcn/ui + Tailwind CSS
- **資料庫**: Supabase (PostgreSQL)
- **資料庫客戶端**: @supabase/supabase-js
- **建置工具**: Vite

### 2.2 現有資料表結構

#### 2.2.1 customers 表
```sql
- id: UUID (主鍵)
- company_code: TEXT (唯一)
- company_name: TEXT (必填)
- company_short_name: TEXT
- company_english_name: TEXT
- company_website: TEXT
- company_email: TEXT
- industry: TEXT
- company_phone_1: TEXT
- company_phone_2: TEXT
- company_phone_3: TEXT
- company_fax: TEXT
- currency: TEXT (預設 'TWD')
- shipping_fee_included: BOOLEAN (預設 false)
- tax_id: TEXT
- invoice_title: TEXT
- invoice_address: TEXT
- mailing_address_1: TEXT
- mailing_address_2: TEXT
- mailing_address_3: TEXT
- notes: TEXT
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

#### 2.2.2 contacts 表
```sql
- id: UUID (主鍵)
- customer_id: UUID (外鍵，關聯 customers.id)
- name: TEXT (必填)
- gender: TEXT
- department: TEXT
- position: TEXT
- phone: TEXT
- fax: TEXT
- mobile: TEXT
- email: TEXT
- notes: TEXT
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

### 2.3 現有功能
1. **客戶管理**
   - 客戶列表查詢與搜尋
   - 新增客戶
   - 編輯客戶
   - 刪除客戶
   - 匯出 Excel

2. **客戶詳情**
   - 查看客戶完整資訊
   - 管理客戶的聯絡人
   - 新增/編輯/刪除聯絡人
   - 匯出 PDF

### 2.4 現有問題
1. 前端直接連接 Supabase，無法遷移至本機資料庫
2. API 呼叫邏輯分散在各個頁面元件中
3. 缺乏後端 API Server
4. 資料庫連接邏輯與業務邏輯混合

---

## 3. 目標架構

### 3.1 架構圖
```
┌─────────────────┐
│   React Frontend │
│   (Port: 8080)   │
└────────┬─────────┘
         │ HTTP/REST API
         │
┌────────▼─────────┐
│   API Server     │
│   (Port: 3000)   │
│   Node.js/Express│
└────────┬─────────┘
         │ SQL Connection
         │
┌────────▼─────────┐
│   MSSQL Server   │
│   (Localhost)    │
└──────────────────┘
```

### 3.2 技術選型

#### 3.2.1 後端技術棧
- **Runtime**: Node.js 18+
- **框架**: Express.js 或 Fastify
- **資料庫連接**: mssql (官方驅動) 或 tedious
- **ORM/Query Builder**: 可選 sequelize 或 typeorm (建議使用原生查詢以簡化)
- **驗證**: zod 或 express-validator
- **CORS**: cors 中間件
- **環境變數**: dotenv

#### 3.2.2 資料庫設計 (MSSQL)
- **資料型態對應**:
  - UUID → UNIQUEIDENTIFIER
  - TEXT → NVARCHAR(MAX)
  - BOOLEAN → BIT
  - TIMESTAMP → DATETIME2

### 3.3 專案結構
```
customer-hub/
├── frontend/                    # 前端專案
│   ├── src/
│   │   ├── api/                # API 呼叫層 (新增)
│   │   │   ├── client.ts       # API 客戶端設定
│   │   │   ├── customers.ts    # 客戶相關 API
│   │   │   └── contacts.ts     # 聯絡人相關 API
│   │   ├── components/
│   │   ├── pages/
│   │   ├── types/
│   │   └── ...
│   └── package.json
│
├── api-server/                  # 後端 API Server (新增)
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts     # 資料庫連線設定
│   │   ├── controllers/
│   │   │   ├── customers.controller.ts
│   │   │   └── contacts.controller.ts
│   │   ├── services/
│   │   │   ├── customers.service.ts
│   │   │   └── contacts.service.ts
│   │   ├── routes/
│   │   │   ├── customers.routes.ts
│   │   │   └── contacts.routes.ts
│   │   ├── middlewares/
│   │   │   ├── errorHandler.ts
│   │   │   └── validation.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── utils/
│   │   │   └── db.ts           # 資料庫工具函數
│   │   └── app.ts              # Express 應用程式
│   ├── scripts/
│   │   └── init-db.sql         # 資料庫初始化腳本
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 4. 資料庫設計計劃

### 4.1 MSSQL 資料表設計

#### 4.1.1 customers 表
```sql
CREATE TABLE customers (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    company_code NVARCHAR(100) NOT NULL UNIQUE,
    company_name NVARCHAR(500) NOT NULL,
    company_short_name NVARCHAR(200),
    company_english_name NVARCHAR(500),
    company_website NVARCHAR(500),
    company_email NVARCHAR(255),
    industry NVARCHAR(200),
    company_phone_1 NVARCHAR(50),
    company_phone_2 NVARCHAR(50),
    company_phone_3 NVARCHAR(50),
    company_fax NVARCHAR(50),
    currency NVARCHAR(10) DEFAULT 'TWD',
    shipping_fee_included BIT DEFAULT 0,
    tax_id NVARCHAR(50),
    invoice_title NVARCHAR(500),
    invoice_address NVARCHAR(1000),
    mailing_address_1 NVARCHAR(500),
    mailing_address_2 NVARCHAR(500),
    mailing_address_3 NVARCHAR(500),
    notes NVARCHAR(MAX),
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

CREATE INDEX idx_customers_company_code ON customers(company_code);
CREATE INDEX idx_customers_company_name ON customers(company_name);
```

#### 4.1.2 contacts 表
```sql
CREATE TABLE contacts (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    customer_id UNIQUEIDENTIFIER NOT NULL,
    name NVARCHAR(200) NOT NULL,
    gender NVARCHAR(10),
    department NVARCHAR(200),
    position NVARCHAR(200),
    phone NVARCHAR(50),
    fax NVARCHAR(50),
    mobile NVARCHAR(50),
    email NVARCHAR(255),
    notes NVARCHAR(MAX),
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

CREATE INDEX idx_contacts_customer_id ON contacts(customer_id);
```

#### 4.1.3 觸發器 (更新 updated_at)
```sql
-- 更新 customers.updated_at 的觸發器
CREATE TRIGGER trg_customers_updated_at
ON customers
AFTER UPDATE
AS
BEGIN
    UPDATE customers
    SET updated_at = GETDATE()
    WHERE id IN (SELECT id FROM inserted);
END;

-- 更新 contacts.updated_at 的觸發器
CREATE TRIGGER trg_contacts_updated_at
ON contacts
AFTER UPDATE
AS
BEGIN
    UPDATE contacts
    SET updated_at = GETDATE()
    WHERE id IN (SELECT id FROM inserted);
END;
```

### 4.2 資料庫初始化步驟
1. 確認既有 MSSQL 資料庫 `acc-test` 可使用（帳號 `sa`）
2. 執行資料表建立腳本
3. 驗證資料表結構
4. 準備測試資料（如需）

---

## 5. API 設計

### 5.1 API 基本資訊
- **Base URL**: `http://localhost:3000/api`
- **Content-Type**: `application/json`
- **Response Format**: JSON

### 5.2 客戶 API (Customers)

#### 5.2.1 取得客戶列表
```
GET /api/customers
Query Parameters:
  - search?: string (搜尋關鍵字，可搜尋公司名稱或代號)
  - page?: number (分頁，預設 1)
  - limit?: number (每頁筆數，預設 100)

Response:
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "company_code": "string",
      "company_name": "string",
      ...
    }
  ],
  "total": number
}
```

#### 5.2.2 取得單一客戶
```
GET /api/customers/:id

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "company_code": "string",
    ...
  }
}
```

#### 5.2.3 新增客戶
```
POST /api/customers
Body: {
  "company_code": "string",
  "company_name": "string",
  ...
}

Response:
{
  "success": true,
  "data": { ... }
}
```

#### 5.2.4 更新客戶
```
PUT /api/customers/:id
Body: {
  "company_name": "string",
  ...
}

Response:
{
  "success": true,
  "data": { ... }
}
```

#### 5.2.5 刪除客戶
```
DELETE /api/customers/:id

Response:
{
  "success": true,
  "message": "客戶刪除成功"
}
```

### 5.3 聯絡人 API (Contacts)

#### 5.3.1 取得客戶的聯絡人列表
```
GET /api/customers/:customerId/contacts
Query Parameters:
  - search?: string (搜尋關鍵字，可搜尋姓名、部門、職稱等)

Response:
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "customer_id": "uuid",
      "name": "string",
      "gender": "string",
      "department": "string",
      "position": "string",
      ...
    }
  ]
}
```

#### 5.3.2 取得單一聯絡人
```
GET /api/contacts/:id

Response:
{
  "success": true,
  "data": { ... }
}
```

#### 5.3.3 新增聯絡人
```
POST /api/customers/:customerId/contacts
Body: {
  "name": "string",
  "gender": "string",
  "department": "string",
  "position": "string",
  "phone": "string",
  "fax": "string",
  "mobile": "string",
  "email": "string",
  "notes": "string"
}

Response:
{
  "success": true,
  "data": { ... }
}
```

#### 5.3.4 更新聯絡人
```
PUT /api/contacts/:id
Body: {
  "name": "string",
  ...
}

Response:
{
  "success": true,
  "data": { ... }
}
```

#### 5.3.5 刪除聯絡人
```
DELETE /api/contacts/:id

Response:
{
  "success": true,
  "message": "聯絡人刪除成功"
}
```

### 5.4 錯誤回應格式
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "錯誤訊息",
    "details": {}
  }
}
```

---

## 6. 前端 API 呼叫層設計

### 6.1 API 客戶端設定 (`src/api/client.ts`)
```typescript
// API 基礎設定
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// 統一錯誤處理
// 統一請求攔截器
```

### 6.2 客戶 API (`src/api/customers.ts`)
```typescript
// getAllCustomers()
// getCustomerById(id)
// createCustomer(data)
// updateCustomer(id, data)
// deleteCustomer(id)
```

### 6.3 聯絡人 API (`src/api/contacts.ts`)
```typescript
// getContactsByCustomerId(customerId, search?: string)
// getContactById(id)
// createContact(customerId, data)
// updateContact(id, data)
// deleteContact(id)
```

---

## 7. 後端實作規劃

### 7.1 資料庫連線 (`config/database.ts`)
- 使用 `mssql` 套件建立連線池
- 環境變數設定連線資訊
- 連線池管理

### 7.2 Service 層 (`services/`)
- **customers.service.ts**: 客戶相關資料庫操作
- **contacts.service.ts**: 聯絡人相關資料庫操作
- 封裝所有 SQL 查詢邏輯

### 7.3 Controller 層 (`controllers/`)
- **customers.controller.ts**: 處理 HTTP 請求
- **contacts.controller.ts**: 處理 HTTP 請求
- 呼叫 Service 層，處理回應格式

### 7.4 Routes (`routes/`)
- 定義 API 路由
- 綁定 Controller 方法
- 中間件設定

### 7.5 中間件 (`middlewares/`)
- **errorHandler.ts**: 統一錯誤處理
- **validation.ts**: 請求驗證
- **cors.ts**: CORS 設定

---

## 8. 環境變數設定

### 8.1 前端 (.env)
```env
VITE_API_BASE_URL=http://localhost:3000/api
```

### 8.2 後端 (.env)
```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_SERVER=localhost
DB_PORT=1433
DB_DATABASE=acc-test
DB_USER=sa
DB_PASSWORD=your_password
DB_CONNECTION_TIMEOUT=30000
DB_REQUEST_TIMEOUT=30000

# CORS
CORS_ORIGIN=http://localhost:8080
```

---

## 9. 實作步驟

### Phase 1: 後端建立 (優先)
1. 確認既有 `acc-test` 資料庫的連線資訊與權限
2. 建立 `api-server` 資料夾結構
3. 初始化 Node.js 專案 (`package.json`)
4. 安裝必要套件
5. 設定資料庫連線
6. 建立資料庫初始化腳本（若需補齊資料表）
7. 實作 Service 層
8. 實作 Controller 層
9. 設定 Routes 和 Middleware
10. 測試 API 端點

### Phase 2: 前端重構
1. 移除 Supabase 依賴
2. 建立 `src/api` 資料夾
3. 實作 API 客戶端設定
4. 實作客戶相關 API 函數
5. 實作聯絡人相關 API 函數（關聯客戶）
6. 重構 `Index.tsx`，使用新 API
7. 重構 `CustomerDetail.tsx`，使用新 API
8. 測試前端功能

### Phase 3: 測試與優化
1. 端對端測試
2. 效能測試
3. 錯誤處理測試
4. 文件撰寫
5. 部署準備

---

## 10. 依賴套件

### 10.1 前端新增套件
無需新增，使用現有的 `@tanstack/react-query` 和 `fetch` API

### 10.2 後端套件
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mssql": "^10.0.1",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "zod": "^3.22.4",
    "express-async-errors": "^3.1.1"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/node": "^20.10.0",
    "typescript": "^5.3.3",
    "ts-node": "^10.9.2",
    "nodemon": "^3.0.2"
  }
}
```

---

## 11. 測試計劃

### 11.1 單元測試
- Service 層邏輯測試
- API 函數測試

### 11.2 整合測試
- API 端點測試
- 資料庫操作測試

### 11.3 端對端測試
- 前端完整流程測試
- 客戶 CRUD 操作
- 聯絡人 CRUD 操作

---

## 12. 風險與考量

### 12.1 技術風險
1. **資料型態轉換**: UUID → UNIQUEIDENTIFIER 的相容性
2. **時區處理**: TIMESTAMP 轉換為 DATETIME2
3. **字元編碼**: 確保中文正確顯示 (使用 NVARCHAR)

### 12.2 資料庫初始化風險
1. **資料型態**: 確保 MSSQL 資料型態正確對應
2. **約束條件**: 驗證主鍵、索引、觸發器正常運作

### 12.3 效能考量
1. 資料庫連線池大小設定
2. API 回應時間優化
3. 大量資料查詢的分頁處理

---

## 13. 成功標準

1. ✅ 所有現有功能正常運作
2. ✅ MSSQL 資料庫成功建立並運作
3. ✅ API Server 獨立運作
4. ✅ 前端 API 呼叫層獨立
5. ✅ 聯絡人正確關聯客戶（透過 customer_id）
6. ✅ 錯誤處理完善
7. ✅ 文件完整

---

## 14. 時程估算

- **Phase 1 (後端建立)**: 3-5 天
- **Phase 2 (前端重構)**: 2-3 天
- **Phase 3 (測試與優化)**: 2-3 天
- **總計**: 7-11 天

---

## 15. 附錄

### 15.1 參考文件
- [MSSQL Node.js 驅動文件](https://github.com/tediousjs/node-mssql)
- [Express.js 文件](https://expressjs.com/)
- [React Query 文件](https://tanstack.com/query/latest)

### 15.2 聯絡資訊
- 專案負責人: [待填入]
- 技術負責人: [待填入]

---

## 16. 確認事項

請確認以下項目：
- [ ] 資料庫伺服器位置與連線資訊
- [ ] MSSQL 版本與權限設定
- [ ] API Server 部署位置
- [ ] 環境變數管理方式
- [ ] 錯誤處理與日誌記錄需求

---

**文件狀態**: 待確認  
**最後更新**: 2025-01-15

