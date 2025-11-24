## Task Breakdown - 客戶管理系統重構

來源: `PRD.md`

---

### Phase 0 - 準備
- [ ] 蒐集並確認環境資訊 (MSSQL 版本、伺服器位置、權限) — **已知**: 伺服器 `192.168.0.43`, 使用者 `sa`, 密碼 `sa`
- [ ] 驗證可從開發環境連線至 `192.168.0.43` (SQL Server Management Studio / sqlcmd)
- [ ] 決定 API Server 執行環境與部署方式
- [ ] 建立專案工作區結構 (`frontend/`, `api-server/`)
- [ ] 建立環境變數管理機制（.env、樣板檔）

---

### Phase 1 - 資料庫設計與初始化
- [ ] 建立 MSSQL 資料庫
- [ ] 建立 `customers` 資料表（含索引、觸發器）
- [ ] 建立 `contacts` 資料表（含外鍵、索引、觸發器）
- [ ] 驗證欄位型態、預設值與約束
- [ ] 準備必要的測試資料（可選）

---

### Phase 2 - API Server 建置
**專案初始化**
- [ ] 初始化 Node.js + TypeScript 專案 (`api-server/`)
- [ ] 安裝依賴: `express`, `mssql`, `cors`, `dotenv`, `zod`, `express-async-errors` 等
- [ ] 設定 TypeScript、ts-node、nodemon

**基礎設置**
- [ ] 建立 `config/database.ts` 並實作 MSSQL 連線池
- [ ] 建立共用錯誤處理、中介層 (`middlewares/`)
- [ ] 設定 CORS、JSON parser、健康檢查路由

**Domain: Customers**
- [ ] Service: CRUD 查詢與商業邏輯 (`customers.service.ts`)
- [ ] Controller: 參數驗證、錯誤處理 (`customers.controller.ts`)
- [ ] Routes: `/api/customers` (列表、單筆、建立、更新、刪除)

**Domain: Contacts**
- [ ] Service: 依 `customer_id` 的 CRUD (`contacts.service.ts`)
- [ ] Controller: 參數驗證、錯誤處理 (`contacts.controller.ts`)
- [ ] Routes: `/api/customers/:customerId/contacts`, `/api/contacts/:id`

**文件與測試**
- [ ] 撰寫 API 規格 (可用 OpenAPI / README)
- [ ] 建立基本整合測試或 Postman/Thunder 集合

---

### Phase 3 - 前端重構
**環境調整**
- [ ] 移除 Supabase 依賴與相關程式碼
- [ ] 建立 `.env` 並新增 `VITE_API_BASE_URL`
- [ ] 建立 `src/api/` 目錄與 API 客戶端 (`client.ts`)

**客戶模組**
- [ ] 實作 `src/api/customers.ts` (列表/單筆/建立/更新/刪除)
- [ ] `Index.tsx`: 改用新 API、串接 React Query、處理錯誤 UI
- [ ] `CustomerForm.tsx`: 更新型別與提交流程

**聯絡人模組**
- [ ] 實作 `src/api/contacts.ts` (`getContactsByCustomerId`, `createContact`, `updateContact`, `deleteContact`)
- [ ] `CustomerDetail.tsx`: 改用新 API，維持 UI/匯出功能
- [ ] `ContactForm.tsx`: 更新型別與提交流程

**共用**
- [ ] 更新 `Customer` / `Contact` 型別以符合 MSSQL schema
- [ ] 確認 React Query 快取 key 與重新整理邏輯

---

### Phase 4 - 測試與驗證
- [ ] 後端單元/整合測試 (Service & Routes)
- [ ] 前端 e2e 或手動測試 (客戶與聯絡人 CRUD, 匯出功能)
- [ ] API 錯誤處理與邊界案例測試
- [ ] 效能與大量資料分頁檢查

---

### Phase 5 - 文件與交付
- [ ] 更新/新增 README (啟動指令、環境變數、架構圖)
- [ ] 提供 API 測試範例 (curl、Postman)
- [ ] 整理部署指引（前端 / API Server / MSSQL）
- [ ] 最終確認與需求對點

