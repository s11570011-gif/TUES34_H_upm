# 終極密碼大富翁（V1.0）

以 Python Flask + HTML/CSS/JavaScript 製作的雙人終極密碼闖關遊戲。V1.0 先完成可玩的網頁版本；3D 場景、角色動畫與運鏡屬於後續階段，尚未實作。

## 功能
- 兩位玩家輪流猜測 1～100 的隨機密碼。
- 系統依猜測結果提示密碼較大或較小，並更新可猜範圍。
- 依照與密碼的差距移動：0→5 格、1～5→4 格、6～10→3 格、11～20→2 格、21～35→1 格、36 以上→0 格。
- 猜中且未獲勝時抽取新密碼，猜測範圍重設為 1～100。
- 先抵達第 30 格者獲勝；顯示雙方位置、進度、回合、時間與最近猜測紀錄。
- 支援重新開始、輸入範圍驗證與錯誤提示。

## Windows 本機啟動
建議使用 Python 3.10 或更新版本。

```powershell
# 進入專案資料夾
cd ultimate_password_monopoly

# 建立虛擬環境（建議）
py -m venv .venv
.\.venv\Scripts\Activate.ps1

# 安裝套件
py -m pip install -r requirements.txt

# 啟動
py app.py
```

在 Chrome 開啟 http://127.0.0.1:5000 。若 PowerShell 不允許啟用虛擬環境，也可以直接執行 `.venv\Scripts\python.exe -m pip install -r requirements.txt` 與 `.venv\Scripts\python.exe app.py`。

## Render 部署
1. 將專案推送至 GitHub。
2. 在 Render 建立 **新 Web Service** 並連結該 Repository。
3. Runtime 選 Python。
4. Build Command：`pip install -r requirements.txt`
5. Start Command：`gunicorn app:app`
6. 部署完成後使用 Render 提供的網址開啟。

## API
- `GET /api/state`：取得公開遊戲狀態（不包含秘密密碼）。
- `POST /api/guess`：傳入 JSON，例如 `{"guess": 42}`。
- `POST /api/reset`：重設遊戲。

## 專案結構
```text
ultimate_password_monopoly/
├── app.py
├── game/
│   ├── __init__.py
│   └── engine.py
├── templates/
│   └── index.html
├── static/
│   ├── css/style.css
│   └── js/game.js
├── tests/test_game.py
├── original_game.py
├── requirements.txt
├── render.yaml
├── .gitignore
├── README.md
└── PROGRESS.md
```

## 遊戲狀態與部署注意事項
目前 V1.0 使用伺服器記憶體保存單一局遊戲狀態，適合本機展示與單一遊戲房間。重新啟動伺服器會重設遊戲；多個 Render worker 或多個同時進行的房間需要後續加入共享資料庫／房間識別機制。兩位玩家目前在同一個瀏覽器輪流操作。

## 素材與授權
遊戲棋盤、圖示、色彩與視覺效果由 HTML/CSS/JavaScript 程式化製作，未使用付費素材或付費 AI API。字型使用 Google Fonts 的 Noto Sans TC（需連網載入）；若無法連網，會回退至系統字型。
