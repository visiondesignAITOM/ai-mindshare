# 開場包 · 前端線（面子 / 介面互動）

> branch：`aimindshare/frontend`　｜　配對契約：interaction

## 這條線做什麼

**畫面與互動**：每頁長怎樣、怎麼點、怎麼進退。以 `interaction.md` 為準、`prototype/MindShare_UI殼層_v1.html` 為結構基準、灰階（皮最後上）。

## 你擁有（可動）

- `src/modules/<x>/views.js`（render 函式：把 STATE 畫成 HTML、把表單收成 patch）
- `src/styles/`（灰階殼層；色彩中性化覆蓋區在 app.css，最後上皮才移除）
- `contracts/interaction.md` 維護：要加互動模式 → 在這條改、版號 +1
- 線框／各頁細互動流程（寫進該模組 spec 的「互動」段）

## 你不要碰

- `src/modules/<x>/index.js` 邏輯（模組線）
- `src/app.js` 接線、`store.js`、`src/mocks/`、部署（組裝線）—— 你只交付「一個 view 的 render 函式」，由組裝線接進殼

## 進來先讀（分區治理）

`MAP.md` → 該頁的「區」→ `interaction.md`（平台級）+ 該頁落差卡 + 殼層 v1 的**該頁區塊**（唯讀參考，不遷移其碼）+ `tokens.css`（最後上皮才用色）。

## 開工建議

1. 把已重做的**廠商資料頁**細互動（drawer/stepper 細節、空狀態、錯誤態、退回點）補進該模組 spec
2. 下一頁線框：**研究設定（stepper）**——匯入廠商（唯讀摘要）→ 設計 → 唯讀規格摘要 → 核准
3. 全程灰階；視覺風格最後一步才上

## 跟別線的介面

- 對**模組**：只讀 STATE、只呼叫模組暴露的 action/selector（不碰邏輯內部）
- 對**組裝**：交付 `render(state) → html` 形狀的 view 函式 + 事件用 `data-act` 宣告，由組裝線在殼接線
- 互動鐵則見 interaction §5：流程裡不編輯持久資產、AI 出草稿人拍板、核准才執行、角色投影一致、模式不自創

## 待決點

- 殼層 vendor 多出、schema 沒有的欄位 → 已於 schema v5 補齊（legal_id/website/product_lines/differentiator/target_audience）
- 各頁細互動：interaction §6 衝突標記（舊原型 vs 新契約）做到該頁時照新契約改
