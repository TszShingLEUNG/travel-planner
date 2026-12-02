# eTravel

## 重要：資料庫密碼

如果曾經在聊天、GitHub 或其他公開地方貼出資料庫密碼，請立即在 Supabase Dashboard 的 **Database → Settings** 重設密碼，並更新任何使用舊密碼的服務。不要把新密碼貼到聊天、前端、GitHub 或 Edge Function。本網站不需要資料庫密碼。

`map-config.js` 只包含公開的 Supabase Project URL 和 publishable key。資料庫密碼、Supabase `service_role`／`sb_secret_` 金鑰、OpenRouteService 金鑰和 Gmail 應用程式密碼都不可放在前端、GitHub 或聊天內容中。

## 已完成

- 行程、景點、參考連結、開支及收藏儲存在 Supabase；網頁不再讀寫瀏覽器 localStorage 中的行程資料。舊版可能已存入瀏覽器的資料不會被自動刪除或匯入；確認不需要後可自行清除網站資料。登入憑證儲存在該分頁的 sessionStorage，登入起計四小時內重新整理不用重新登入，四小時後或關閉分頁後需重新登入；這不是 cookie，也不會因重新整理或 token 更新而延長四小時。登入憑證可被同一網站的 JavaScript 讀取，請不要在不信任的共用裝置登入，使用完可按 Sign out。
- 每個行程的成員可以查看及編輯同一份資料。擁有者可產生 7 天有效的邀請連結；產生新連結會使舊連結失效，但不會移除已加入的成員。任何持有效連結並登入的人均可加入，請只分享給信任的人。
- 使用資料庫 RLS 和受權限保護的函數控制存取。以版本檢查防止同時編輯時直接覆蓋其他人的修改：若提示衝突，先保留尚未儲存的內容，再按 **Refresh** 載入最新資料並重新輸入。非設定頁面閒置時約每 20 秒檢查其他成員的更新；開啟編輯視窗或正在輸入時不會自動覆蓋畫面。單個行程資料上限為 1 MB。
- 地圖的地址搜尋及步行／駕車路線透過已部署的 Supabase Edge Function 使用 OpenRouteService 金鑰。公共交通虛線僅供示意，並非真實路線。
- 此 Supabase 專案已登記四個 `supabase/migrations` 遷移，並部署 `map-proxy` 和 `ai-planner`；不必再手動執行現有配額 SQL。

### 日後如何在 SQL Editor 執行 SQL

這次的 SQL 已經執行，**不要重複執行現有遷移**。日後如有新的 SQL 檔案並確認需要執行：在 VS Code 開啟該檔，按 `Ctrl+A`、`Ctrl+C`；在 Supabase Dashboard 選對專案，進入 **SQL Editor → New query**，貼上完整內容並按 **Run**，檢查畫面顯示成功還是錯誤。SQL 會直接改動資料庫，執行前應先了解內容和備份資料；使用 CLI 遷移時也要保持遷移記錄一致。

## 設定註冊確認網址（原步驟 5）

1. 登入 [Supabase Dashboard](https://supabase.com/dashboard)，開啟你的專案。
2. 打開左側 **Authentication → URL Configuration**，或直接開啟 [URL Configuration](https://supabase.com/dashboard/project/awnitbiiqrbdkuusiofk/auth/url-configuration)。
3. 把 **Site URL** 設為 `https://tszshingleung.github.io/travel-planner/`（保留最後的 `/`），按 **Save**。
4. 在 **Redirect URLs** 按 **Add URL**，加入同一個 `https://tszshingleung.github.io/travel-planner/`，再儲存。網站明確使用此網址作註冊確認的回跳網址，手機不會回到 `localhost`。如需在本機測試忘記密碼，可另外加入 `http://localhost:8000/` 和 `http://127.0.0.1:8765/`；只加入實際使用的網址。Supabase 若不允許指定的回跳網址，會使用 Site URL，因此兩項都要檢查。
5. 到 [Authentication → Sign In / Providers](https://supabase.com/dashboard/project/awnitbiiqrbdkuusiofk/auth/providers)，確認 **Email** 登入及 **Confirm Email** 已啟用。不要為了方便而關閉電郵確認。

## 不用自訂網域：以 Gmail 寄註冊確認信

Supabase 預設寄信服務通常只寄給專案團隊成員，而且每小時約 2 封；朋友註冊前，請由帳戶擁有者自行設定 Gmail SMTP。這適合小規模使用；Gmail 和 Supabase 的限制、垃圾郵件過濾或帳戶政策可能影響送達。

1. 使用預備作為寄件者的 Gmail 帳戶，登入 [Google 帳戶安全設定](https://myaccount.google.com/security)，開啟 **兩步驟驗證**。
2. 到 [Google 應用程式密碼](https://myaccount.google.com/apppasswords)，為 `eTravel Supabase` 建立一組應用程式密碼。如果選項不可用，可能是帳戶受學校／公司管理、啟用了進階保護或其他 Google 限制；請參考 Google 說明或改用其他 SMTP。
3. 開啟 [Supabase SMTP Settings](https://supabase.com/dashboard/project/awnitbiiqrbdkuusiofk/auth/smtp)，啟用 **Custom SMTP**。
4. 在寄件者欄位填入同一個完整 Gmail 地址，寄件者名稱填 `eTravel`；SMTP Host 填 `smtp.gmail.com`，Port 填 `587`（STARTTLS），SMTP User 填完整 Gmail 地址。
5. SMTP Password **直接填入剛建立的 Google 應用程式密碼**，不是一般 Google 登入密碼。不要貼到聊天或程式碼；儲存後不要截圖分享密碼。
6. 儲存設定。到 [Auth Rate Limits](https://supabase.com/dashboard/project/awnitbiiqrbdkuusiofk/auth/rate-limits) 檢查電郵速率；Supabase 對自訂 SMTP 預設仍設有速率限制。公開註冊有濫發風險，應監察用量並考慮設定 CAPTCHA。
7. 在已發佈的新網站用自己的電郵建立帳戶，開啟確認郵件中的連結，再登入。若未收到信，檢查垃圾郵件、SMTP 欄位、Google 帳戶限制和 Supabase Auth logs。之後用朋友的電郵重複測試。

### 註冊連結指向 localhost 或已過期

`localhost` 是開啟連結的那部裝置本身，不是你的公開網站；手機上的 `localhost:3000` 因此不會連到電腦。請先依上面的步驟設定 **Site URL** 和 **Redirect URLs**，並確保 GitHub Pages 已發佈含最新註冊功能的版本。如果 Authentication → Email Templates 的確認郵件有自訂網址，請檢查沒有寫死 `localhost`，並使用 Supabase 預設的 `{{ .ConfirmationURL }}` 連結。

舊郵件不會自動更新；已失效或已使用的連結不能重複使用。開啟公開網站，按行程列的 **Sign in → Create account**，輸入原本註冊的電郵，按 **Resend confirmation**，然後開啟最新郵件中的連結。無須輸入密碼即可重寄；若帳戶已確認，直接登入即可。重寄可能受電郵頻率限制，若仍出現過期錯誤，請檢查連結是否已被使用、郵件安全掃描器是否提前開啟連結，以及 Supabase Auth logs；不要把完整確認連結分享給任何人。

朋友若是在註冊前開啟邀請連結，完成電郵確認後請**再次開啟原本的邀請連結**，再登入加入。不要將邀請連結公開張貼。

## 日常使用

1. 在任何頁面按上方行程列的 **Sign in** 開啟登入視窗，或在該視窗按 **Create account** 註冊。確認電郵後使用登入視窗登入；登入後帳戶資料和登出按鈕位於 Settings。登入後在上方輸入名稱建立行程，或從下拉選單選擇已加入的行程。
2. 設定日期後新增景點。行程景點可輸入地址並按 **Find on map** 定位，在地圖預覽中核對位置；按標記可開啟 Google Maps 搜尋連結。新增或編輯收藏景點時，必須輸入地址、按 **Find on map**，並核對搜尋結果與地圖預覽後才可儲存；修改地址後須重新搜尋。舊收藏若未有座標，請先編輯並定位，再加入行程。舊版瀏覽器資料不會自動匯入。
3. 從收藏加入行程時可選擇前往下一個景點的交通方式，收藏的座標會一併帶入。每個行程景點所選的交通方式代表前往下一個景點；地圖按開始時間順序連接當日相鄰景點，連線上的數字代表該段路線的順序。步行及駕車使用 OpenRouteService 返回的道路路線並保留路線細節；公共交通虛線只作示意。路線服務失敗時會顯示錯誤，不會以直線冒充實際步行或駕車路線。未定位的景點不會被跳過而直接連接其他景點。按行程景點可移動地圖；若沒有座標，請編輯景點並按 **Find on map**。
4. 手機地圖預設約佔螢幕高度 2/3；左下角縮放圖示可縮至 1/5 或展開。旁邊的定位圖示會在取得瀏覽器授權後顯示目前位置；縮小地圖時定位圖示會隱藏。定位只顯示於目前頁面，不會儲存到行程或資料庫。定位需要 HTTPS（本機 localhost 亦可）及瀏覽器位置權限。
5. 行程下拉選單旁的重新整理、邀請及加號圖示分別用於載入最新資料、產生邀請連結及建立新行程。只有擁有者可產生邀請連結，複製後分享。所有成員可共同編輯行程、開支、收藏和參考連結；**Clear** 會清除該行程所有成員共用的日期、景點和開支。
6. 在 **Expenses** 按 Excel 圖示，將目前載入行程的所有已儲存開支下載為 `travel-expenses.xlsx`。日期、分類、備註、付款方式、數額及幣種分欄；不同幣種不會自動換算。要先載入朋友的最新修改，可按行程選單旁的重新整理圖示。匯出於瀏覽器完成，不會上傳開支資料；首次匯出需連線下載 SheetJS 匯出函式庫。若沒有記錄或函式庫載入失敗，頁面會顯示提示。
7. 在開支記錄旁按鉛筆圖示可編輯日期、金額、貨幣、分類、付款方式及備註。儲存後會更新同一筆雲端記錄；若其他成員同時修改或刪除，請先複製未儲存的內容、重新整理並再試。貨幣選單提供多種常用國際貨幣，需按實際交易自行選擇；介面語言不會改變貨幣或進行匯率換算。

右上角語言選單在登入前後均可使用，支援繁體中文、簡體中文、英文、日文、西班牙文、法文、韓文及德文。網站只在瀏覽器的 localStorage 記住所選語言代碼；行程資料仍儲存在雲端。首次使用會依瀏覽器語言選擇，未支援的語言預設為英文。使用者輸入的內容及部分由外部服務返回的錯誤訊息不會自動翻譯。

### 從截圖或文字匯入

1. 登入並選擇已有日期的行程，在行程頁按新增景點旁邊的圖片圖示。
2. 選擇不超過 10 MB 的 PNG、JPEG 或 WebP 截圖，選擇截圖的主要文字語言，按 **Recognize screenshot**。也可以直接在文字框輸入或貼上自己提供的行程文字。
3. 文字辨識在裝置內進行。首次使用需要連線下載辨識程式及所選語言資料，可能需要數十 MB；辨識品質受圖片和語言影響，且同一時間只選一種語言。圖片與完整辨識文字不會傳到 OpenRouter，也不會自動儲存。
4. 檢查並修改文字。按 **Create candidates** 可用基本規則拆分；或按 **Analyze with on-device AI**，由相容瀏覽器的裝置內 AI 分析地點並建議時間。後者可能需要下載大型模型；目前 Chrome 官方主要支援桌面版，手機或中文文字未必可用，且未在真實模型上驗證。不可用時可使用基本拆分。兩種方法均可能出錯，請逐項檢查及修正名稱、地址、日期、時間和跨日設定。
5. 勾選需要的地點，必要時按 **Find on map** 搜尋及核對位置，然後逐項勾選確認，最後按 **Save confirmed places**。搜尋地址時會將該地址傳送至 OpenRouteService；未定位的地點不能顯示路線。只有勾選並確認的地點才會一次儲存到目前的雲端行程；儲存衝突或失敗會顯示錯誤。

截圖匯入不會讀取 Agoda 分享連結；酒店連結自動匯入尚未提供，相關限制見 [AI 設定指南](AI_SETUP.md)。

### AI 景點與 Google 評分

行程頁的 AI 圖示可按城市和旅遊模式取得景點建議，並可個別要求附近餐廳建議及查詢 Google 評分與評論。只輸入公開城市名稱，不要輸入私人預訂或行程資料；城市與模式會傳送至 OpenRouter。Google 結果僅在視窗中即時顯示，加入行程前需核對 AI 建議並使用獨立地圖搜尋位置。AI 可能出錯，請逐項確認。

此功能限管理員指定的已確認帳戶使用，並有全站每日請求限額；第三方可能收費。截圖辨識文字不會傳給雲端 AI；裝置內 AI 是否可用視乎瀏覽器及裝置。詳情見 [AI 設定指南](AI_SETUP.md)。

### 跨日景點

新增或編輯景點時，勾選 **Cross overnight**，輸入開始時間、結束日期和結束時間。結束日期必須晚於開始日期，並且不能超過行程最後一天。從收藏加入行程時亦可使用相同選項。景點只儲存一份，但會顯示在開始至結束的每一天，日期和時間會一併顯示；在任何一天編輯或刪除都會影響所有日期。當日地圖會將延續中的景點視為該日午夜開始，並依此排序。

為避免產生不一致資料，包含跨日景點的日期暫不能使用 **Swap Content**；請改為編輯該景點的開始或結束日期。縮短行程前也必須確保跨日景點仍在行程日期範圍內。更改行程開始日期會按行程日數一起平移景點日期。

### 忘記密碼

按行程列的 **Sign in → Forgot password?**，在視窗中輸入帳戶電郵並按 **Send reset link**。如果該電郵有帳戶，系統會寄出重設連結；打開郵件連結後，在 Settings 輸入並確認新密碼，再按 **Update password**。連結過期或無效時，請重新申請。寄信依賴以上 SMTP 設定；重新導向網址必須列在 Supabase 的 **Redirect URLs**。請從已發佈網站申請，讓手機開啟郵件時可以回到同一網站；本機預覽的連結只適合在該電腦測試。不要分享重設連結或密碼。

## 開發及維護

本機預覽：在專案資料夾執行 `python -m http.server 8000`，瀏覽 `http://localhost:8000`。地圖服務需已部署的 Function、Supabase 登入和網絡連線。OpenRouteService 金鑰只存放於 Supabase 的 `ORS_API_KEY` secret；如曾公開該金鑰，請先撤銷並重新產生。代理限制每個帳戶每小時 100 次，以及整個網站每日 1,000 次請求；這不保證完全防止濫用。

Node.js 22.20 或以上可執行 `node --test tests\*.test.cjs`。`tests\shared-trips.sql` 在交易內建立臨時測試資料並回滾，用於檢查成員權限、邀請和版本衝突。測試不應取代正式部署後的驗證。

地圖使用 OpenStreetMap 公共圖磚服務，須遵守其[使用政策](https://operations.osmfoundation.org/policies/tiles/)，服務沒有可用性保證。
