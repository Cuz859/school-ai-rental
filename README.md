# 校園 AI 智慧場地與器材租借平台（MVP）

## 內容
- Next.js 前端（響應式介面）
- FastAPI 後端 API
- PostgreSQL 資料庫（Docker Compose）
- 場地、器材清單與租借申請的第一版流程

> 目前是可啟動的 MVP 骨架。登入驗證、校園 SSO、真正的 AI 模型、QR Code 驗收、即時同步與正式審核規則尚未接入；不可直接用於正式校務或存放真實個資。

## 啟動方式（需要已安裝 Docker Desktop）
在解壓縮後的專案資料夾開啟 PowerShell：

```powershell
docker compose up --build
```

開啟：
- 前端：http://localhost:3000
- API 文件：http://localhost:8000/docs
- API 健康檢查：http://localhost:8000/health

停止：
```powershell
docker compose down
```

## 不使用 Docker
後端：
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:DATABASE_URL="sqlite:///./dev.db"
uvicorn app.main:app --reload
```

前端另開一個 PowerShell：
```powershell
cd frontend
npm install
npm run dev
```
若未使用 Docker，前端預設 API 為 `http://localhost:8000`。

## 下一步
1. 確認學校登入方式與正式部署環境。
2. 加上真正的帳號驗證與角色權限。
3. 將示範資料改為正式資料庫資料，補上交易鎖定及衝突檢查。
4. 串接 AI API、校規知識庫、通知與 QR Code 領還。
