# 開場包 · 組裝線（架子 / 環境）

> branch：`aimindshare/assembly`　｜　配對規範：假資料與版本保留規範 / 線框與交接公約

## 這條線做什麼

把模組（裡子）和前端（面子）**接起來能跑、能 demo、能部署**的環境。包含開機接線、假資料 mock、路由/角色投影、CI/hook、上線設定。

## 你擁有（可動）

- `src/app.js`（M-shell 入口：路由、role-gate、事件委派、把各 view 接進殼）
- `src/state/store.js`（STATE 容器、commit、subscribe、resetState 接縫）
- `src/mocks/`（**假資料系統**：可識別、可隔離、一鍵切換，依「假資料與版本保留規範」）
- `index.html`、`package.json`、`.github/`（CI）、`.claude/`（SessionStart hook）、Netlify/部署設定

## 你不要碰

- `src/modules/<x>/index.js` 邏輯（模組線）—— 你接它的 action/selector，不改內容
- `src/modules/<x>/views.js` 畫面（前端線）—— 你把 render 函式接進殼，不改內容

## 進來先讀（分區治理）

`MAP.md` → `假資料與版本保留規範.md`（mock 三鐵律、seed vs mock 分工）+ `線框與交接公約.md` + `modules.md §3` 鐵則 + `permissions.md`（role-gate/RLS 投影）。

## 開工建議

1. **`src/mocks/` 骨架**：依規範做「可識別、可隔離、一鍵切換、絕不焊進業務邏輯」的假資料層（seed 用 `state/initial-state.js`，demo 用 mock）
2. **部署可視**：加 `netlify.toml` 或 redirect，讓 `/ai-mindshare/` 能從預覽根網址直接看
3. **接線契約**：定好「前端交付的 view 函式形狀」「模組暴露的 API 形狀」，讓三條線插得上

## 跟別線的介面

- 對**前端**：吃 `render(state) → html` 的 view 函式 + `data-act` 事件宣告，負責路由與委派
- 對**模組**：呼叫模組 action/selector，把結果灌進 STATE → 觸發 render
- 鐵則：UI 只把 STATE 畫出來、計算讀 STATE/RD 不讀 DOM、模組只透過 STATE 溝通

## 待決點

- mock 三鐵律落地細節（見假資料規範）
- 部署根路徑（目前 ai-mindshare 在子目錄，預覽要走 `/ai-mindshare/`）
- 既有 CI（`.github/workflows/ai-mindshare-ci.yml`）、SessionStart hook（`.claude/`）由本線維護
