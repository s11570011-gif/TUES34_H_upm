# 開發進度

## 階段規劃
- [x] 第一階段：V1.0 完整可玩的網頁遊戲（本次範圍）
- [ ] 第二階段：3D 場景及角色（Three.js、立體棋盤與棋子）
- [ ] 第三階段：動畫及互動演出（等待跳動、移動、猜中與勝利特效）
- [ ] 第四階段：運鏡與品質改善（視角切換、事件特寫、效能與響應式優化）

## 本階段完成的功能
- Flask 網頁入口與 JSON API 程式碼。
- 雙人輪流猜密碼、範圍提示、差距移動規則、新密碼與勝利判定。
- 棋盤、棋子位置、進度條、目前玩家、回合數、計時器、猜測紀錄。
- 輸入驗證、錯誤提示、重新開始及勝利結算視窗。
- Windows 本機啟動與 Render 部署說明。
- 保留原始 Python 程式於 `original_game.py`。

## 修改／新增的檔案
- `app.py`：Flask app 與 API 路由。
- `game/__init__.py`、`game/engine.py`：獨立遊戲邏輯模組。
- `templates/index.html`：遊戲頁面結構。
- `static/css/style.css`：V1.0 介面樣式。
- `static/js/game.js`：前端互動與 API 串接。
- `requirements.txt`：Flask、gunicorn 相依套件。
- `README.md`：本機啟動、API 與 Render 部署方式。
- `tests/test_game.py`：自動化測試。
- `original_game.py`：原始 Python 程式備份。

## 實際測試結果
本次執行環境：Python 3.13。
- `python -m unittest discover -s tests -v`：共 6 項，4 項通過、2 項跳過。通過項目涵蓋移動步數邊界、提示與猜測範圍更新、猜中後重設密碼、無效輸入不換手、勝利判定與結束後鎖定。
- 2 項 Flask API 測試因目前執行環境沒有安裝 Flask 而跳過。
- 嘗試安裝 `requirements.txt`，但執行環境無法連線至套件索引（DNS／網路錯誤），因此無法在此環境完成 Flask 安裝。
- `python -m compileall -q app.py game tests`：通過。
- `node --check static/js/game.js`：通過（Node.js 可用）。
- 未能在此執行環境啟動 Flask 網站，因此瀏覽器實際操作、API 整合與 Render 部署尚未驗證；不可視為已通過。

## 尚未完成的功能
- Three.js 真正 3D 場景、厚度棋盤與程序化 3D 棋子。
- 棋子等待跳動、移動動畫、猜中亮片、抵達終點灑花煙火與集體跳舞。
- 全景／俯視切換、自動運鏡、事件特寫與開場鏡頭。
- 多房間、跨裝置同步、資料庫持久化及正式多人連線。
- Flask API 尚待在已安裝 requirements 的環境進行整合測試。

## 下一階段建議
第二階段先以 Three.js 建立碼頭風格的 3D 棋盤、30 格路線、兩枚棋子、密碼箱與公開狀態面板；保持目前 API 與遊戲規則不變，讓 3D 場景只負責呈現遊戲狀態。進入第二階段前，建議先在本機安裝 `requirements.txt` 並完成一次 Flask 網頁啟動驗證。
