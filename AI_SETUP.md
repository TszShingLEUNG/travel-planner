# AI 行程規劃：設定準備

> AI 景點和餐廳建議及 Google 評分查詢已接入；服務端配額及 `ai-planner` 已部署，仍需由獲授權的帳戶登入測試第三方服務。截圖文字可選擇以相容瀏覽器的裝置內 AI 分析；此功能未在所有手機或語言支援，地點和建議時間均需逐項核對後儲存。

## 保護金鑰

不要把密碼或任何私人金鑰貼到聊天、GitHub、網頁程式、截圖或分享連結。Supabase 的 publishable key 可公開，但 `service_role`／`sb_secret_` 金鑰、資料庫密碼、OpenRouter 及 Google Places 金鑰都不可公開。本功能不需要你的資料庫密碼。

## 1. 準備 OpenRouter

1. 登入 [OpenRouter](https://openrouter.ai/)，檢查帳戶可使用的模型、價格及餘額；本程式目前指定 `google/gemini-3.8-flash`。可用模型、供應商及價格可能變動，不能保證免費。
2. 在 OpenRouter 的 Keys 頁面自行建立專用金鑰，按需要設定限額。只保存在安全的密碼管理器及 Supabase Secrets，絕不要貼到這個對話。
3. 香港的供應商服務範圍可能有限制。請以帳戶和供應商的實際規則為準；若請求被拒，應檢查服務資格，不應假設一定能使用。

## 2. 準備 Google Places

1. 在 [Google Cloud Console](https://console.cloud.google.com/) 選擇或建立自己的專案，檢查計費帳戶狀態。
2. 到 **APIs & Services → Library**，啟用 **Places API (New)**。
3. 到 **APIs & Services → Credentials** 建立只供伺服器使用的 API key，並在 **API restrictions** 限制為 Places API (New)。不要把它放在 GitHub 或瀏覽器程式碼。
4. 檢查 [Google Maps Platform 定價](https://developers.google.com/maps/billing-and-pricing/pricing)和用量限制；搜尋、評分和評論可能產生不同 SKU 的費用。預算提醒通常不是硬性停止收費。即使網站將請求限制為每天 30 次，也不會限制同一 Google Cloud 專案的其他用途或保證免費。

## 3. 設定 Supabase Secrets

在 [Supabase Dashboard](https://supabase.com/dashboard) 選擇正確專案，進入 **Edge Functions → Secrets**（介面名稱可能改變），自行新增：

| Secret 名稱 | 內容 |
| --- | --- |
| `OPENROUTER_API_KEY` | 你自行建立的 OpenRouter 私鑰 |
| `GOOGLE_PLACES_API_KEY` | 你自行建立的 Places API 私鑰 |
| `AI_ALLOWED_EMAIL` | 唯一可使用 AI 功能的已確認登入電郵 |

不要設定或分享帳戶密碼。伺服器會驗證登入身分和確認電郵，再比對允許的帳戶；瀏覽器不會取得上述 secrets。若金鑰曾外洩，應立即到供應商撤銷並重新產生。

## 4. 配額與部署

設計中的配額為整站每日 AI 20 次、Google Places 30 次，按香港時間午夜重設；失敗的上游請求也可能消耗配額。它們獨立於現有地圖配額。

此專案的 `202611270001_planner_quota.sql` 遷移已透過 CLI 部署並記錄，不要在 SQL Editor 重複執行。變更資料庫前應先備份，並保持遷移記錄一致。

Google 評分和評論須按 [Google Places 政策](https://developers.google.com/maps/documentation/places/web-service/policies)即時顯示所需的來源與作者資訊，不可直接保存為行程資料。酒店預訂連結、私人日期及 Google 評論不應傳給 AI；建議結果需要使用者核實。

## 5. 使用及檢查

1. 用 `AI_ALLOWED_EMAIL` 設定的已確認帳戶登入。行程頁按 AI 圖示，輸入**城市名稱**，選擇模式並按「建議景點」。城市與模式會送至 OpenRouter；不要在城市欄輸入姓名、預訂連結、酒店、私人行程或日期。
2. 每個建議可個別查詢 Google 評分與評論，或要求附近餐廳建議。Google 結果只是搜尋結果，可能不是相同地點；請核對名稱及地址，並按 Google Maps 連結查看更多資料。Google 資料僅暫時顯示，不會存入行程或送至 AI。
3. 按「加入行程」後，系統只帶入 AI 提供的名稱。請選日期、手動輸入地址、用獨立地圖搜尋位置並確認後再儲存。沒有定位的景點不會顯示路線。
4. 若顯示沒有權限，請檢查 Supabase Secret `AI_ALLOWED_EMAIL` 是否為登入帳戶的完整電郵，並確認電郵已驗證。若服務失敗，檢查 Edge Function logs、OpenRouter 餘額／模型可用性，以及 Google Places API (New) 是否啟用及計費；不要分享金鑰或私人日誌。

## Agoda 分享行程

Agoda 分享頁會動態載入行程資料，不能只從初始 HTML 判斷有沒有酒店。可是 Agoda 的[使用條款](https://www.agoda.com/zh-hk/info/termsofuse.html)第 1.3.4–1.3.5 條限制擷取平台內容及使用自動化工具；沒有事先明確書面許可時，不應以自動抓取方式實作匯入。若取得 Agoda 官方授權或適用的官方 API，須先核對其使用範圍和隱私要求。

在此之前，可由使用者自行輸入所需酒店名稱、地址和日期，再逐項核對。分享連結可能讓持有者看到私人行程，不要公開張貼或交給 AI 模型。
