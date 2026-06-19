# 開場包 · 模組線（裡子 / 邏輯）

> branch：`aimindshare/modules`　｜　配對契約：schema / modules / permissions / naming

## 這條線做什麼

各模組的**後端邏輯與模組 spec**：資料怎麼算、規則、狀態機。把 `modules.md` 那張表 spec 欄全 ⬜ 的模組，逐一開「模組會議」寫 spec、再實作邏輯。

## 你擁有（可動）

- `src/modules/<x>/index.js`（owner action、selector、計算）
- 模組邏輯子檔（如 `m-execution/model-adapter.js`、`m-analysis` 算分）
- `contracts/` 的**資料/結構面**維護：要改 schema / modules / permissions / naming → 在這條改、版號 +1

## 你不要碰

- `views.js`、`src/styles/`（前端線）
- `src/app.js`、`store.js`、`src/mocks/`、`index.html`、部署（組裝線）

## 進來先讀（分區治理）

`MAP.md` → 找該模組的「區」→ 只讀 `schema` 對應段 + `modules` 該模組定義 + `naming` + 該模組落差卡（`docs/原型落差對照.md`）。

## 開工建議（依 guide §6 加肉順序）

1. **M-research**：四步 wizard 的「資料/rd 邏輯」（rd 由 industry_scan 推導目標、matrix_size 已埋）
2. **M-execution**：多模型 fan-out、計量；接真實 API 換掉 `model-adapter.js` 內部
3. **M-analysis**：補貼標 [2] → judge 效度 [3]；R6（mentions 歸屬）這條線定案

## 跟別線的介面

- 對**前端**：只暴露 action + selector（前端不碰你的內部）
- 對**組裝**：只暴露模組對外 API（組裝負責把它接進殼）
- 鐵則：模組間只透過 STATE 溝通，計算讀 STATE/RD 不讀 DOM

## 待決點（接手時注意）

- DECISIONS 的 ◐：P1 受控清單誰建、P2 M-interpret 是否獨立
- RISKS R6：mentions[] 歸屬（schema 掛 evidence vs modules owner 唯一）三選一
- 改契約一律「先改契約 +1，再改碼」，並回 DECISIONS 補一條
