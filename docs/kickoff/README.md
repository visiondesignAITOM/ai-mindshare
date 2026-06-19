# 三條支線 · 協調總則（開場包索引）

> 把 AI Mindshare 拆成三條可並行的工作線。每條線 = 一條 git branch + 一個 Claude Code session。
> 三條共用 `contracts/` 當聖經，各動各的那一層，定期從 main 同步。

## 三條線（裡子 / 面子 / 架子）

| 線 | 大白話 | branch | 開場包 |
|---|---|---|---|
| 模組 | 裡子：資料怎麼算、規則邏輯 | `aimindshare/modules` | `modules.md` |
| 前端 | 面子：畫面長怎樣、怎麼互動 | `aimindshare/frontend` | `frontend.md` |
| 組裝 | 架子：把裡子面子接起來能跑、能部署 | `aimindshare/assembly` | `assembly.md` |

## 怎麼不打架（檔案 owner 切分，呼應「owner 唯一」）

| 線 | 主要動的檔（owner） | 配對契約 |
|---|---|---|
| 模組 | `src/modules/<x>/index.js`、模組邏輯子檔 | schema / modules / permissions / naming |
| 前端 | `src/modules/<x>/views.js`、`src/styles/` | interaction |
| 組裝 | `src/app.js`、`src/state/store.js`、`src/mocks/`、`index.html`、`.github/`、`.claude/`、部署設定 | 假資料與版本保留規範 / 線框與交接公約 |

## 五條共用鐵則

1. **契約即真相**：三條都讀 `contracts/`。要改資料結構 → 在**模組線**改契約、版號 +1，另兩條 rebase 跟上。
2. **各動各層**：模組動邏輯、前端動畫面、組裝動接線。少碰別人的檔。
3. **只透過 STATE 溝通**：模組對外只暴露 action + selector；前端只把 STATE 畫出來；組裝負責接線。
4. **定期同步**：每條線做事前先 `git pull origin main --rebase`；做完開 PR 併回 main。
5. **分區治理**：一進 session 先讀 `MAP.md` → 判斷屬哪區 → 只讀該區契約段 + 該線開場包，不全掃。

## 起點

三條都從 **main** 出發（PR #1 已併入 main＝乾淨基準：walking skeleton + M-asset-brand + 契約 v5 + 測試/CI/hook）。

## 開一條線的 session 怎麼設

在 Claude Code（web）新開 session → 指定 repo `visiondesignAITOM/aitom` → branch 選對應那條（如 `aimindshare/frontend`）→ 第一句話貼：「讀 `ai-mindshare/docs/kickoff/<該線>.md`，照它開工」。
