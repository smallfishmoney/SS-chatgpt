# 大地的奧祕 AI 四種自主學習系統

## 專案內容
- `index.html`：前端首頁與主要介面
- `style.css`：響應式樣式
- `script.js`：流程、學習歷程、本機暫存、測驗與同步
- `questions.js`：從使用者提供 DOCX 題庫擷取的題目資料
- `learning-content.js`：依翰林六上自然 CH3 重點整理編寫的摘要
- `Code.gs`：Apps Script 後端 API

## 重要資料來源與限制
題庫內容依附件 DOCX 解析。請在正式研究前逐題核對，尤其是選擇題選項換行、題目答案與題號。題庫答案不應公開部署於正式研究網站；本示範為可測試版本，答案隨前端題庫載入，僅適合教學試跑。正式測驗應改由後端抽題與批改，前端不得取得答案欄位。
教材摘要依附件「翰林國小自然 6 上 CH3 發現大地的奧祕」六頁重點整理。圖像模式目前提供觀察欄位，並未內建教材圖片；請自行加入經授權可使用的圖片。
AI 小幫手目前提供分層提示示範，不會假稱已連接生成式 AI。若要接 Gemini，請在 Apps Script 後端加入受控 AI API，金鑰只放 Script Properties，並建立請求頻率與輸入長度限制。

## GitHub Pages 部署
1. 建立 GitHub Repository。
2. 上傳本資料夾內所有檔案，保持檔案位於 repository 根目錄。
3. Repository → Settings → Pages。
4. 選擇 Deploy from a branch、`main`、`/ (root)`，儲存。
5. 等待部署完成，使用 GitHub Pages 網址開啟。

## Google Sheets / Apps Script 部署
1. 建立一份空白 Google 試算表。
2. 試算表 ID 是網址 `/d/` 與 `/edit` 之間的字串。
3. 開啟 script.google.com 建立 Apps Script 專案，貼上 `Code.gs`。
4. 專案設定 → 指令碼屬性，新增 `SPREADSHEET_ID`，值為試算表 ID。
5. 在編輯器執行 `setupDatabase()`，授權並確認 10 個工作表建立。
6. 部署 → 新增部署作業 → 網頁應用程式。
7. 執行身分選「我」，存取權限依研究機構與受試者規範設定。若選任何人，代表端點可能被外部濫用，正式研究前應加上存取驗證與配額控管。
8. 複製 `/exec` 網址，貼到系統「雲端資料設定」。
9. 按「測試連線」，確認健康檢查回傳 JSON。
10. 用測試識別碼完成一筆紀錄，按「同步雲端」，回到 Sheets 核對各工作表。

## 跨網域說明
Apps Script Web App 的重新導向與瀏覽器 CORS 行為可能因部署設定而異。本前端使用 `fetch` 讀取 JSON；若瀏覽器拒絕跨網域回應，畫面會明確顯示「無法確認」，不會宣稱同步成功。請以正式 GitHub Pages 網址測試。正式部署若遇 CORS 問題，建議使用受控後端代理或改由同源伺服器承接 API，不要以 `no-cors` 模式冒充成功。

## 研究資料注意事項
- 只使用匿名識別碼，不輸入姓名、住址或身分證字號。
- 學習紀錄目前以 LocalStorage 暫存，請勿清除瀏覽器資料。
- 目前示範測驗為從題庫擷取題目；三階段平行題本與七天提醒仍需研究者建立及審核。
- 本機紀錄不會自動跨裝置同步。
- 正式研究前請確認家長／教師同意、資料保存期限與管理者權限。
- 本系統不是已完成資安稽核的正式研究平台。

## 題庫解析報告
{
  "true_false_count": 100,
  "multiple_choice_count": 100,
  "tf_answers": 100,
  "mc_answers": 100,
  "mc_with_four_options": 100
}

請比對 `questions.js` 的題目數與 DOCX 原始題庫，解析報告若非 100/100 或選擇題每題未達 4 個選項，必須先修正後才正式使用。
