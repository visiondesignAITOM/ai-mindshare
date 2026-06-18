# AI Mindshare · Walking Skeleton（第一個 PR）

> 一條最細、但從頭通到尾的路徑。骨架活著，再長血肉。
> 對照 `../guide/AI_Mindshare_搬家指南_walking_skeleton.md`。

## 這條路徑（§1 最小可跑路徑）

```
匯入家登（seed）→ 套極簡模板（3 問句 × 1 persona）→ 呼叫 1 模型（gpt, stub）
→ 收 raw_answer → 正規化出 mentions[]（aliases 比對）→ 算 1 個真分數（count(self)÷count(all)）
→ 畫出三件套的 ①（那個數字）
```

故意跳過：judge 效度、貼標完整、解讀、派工、多模型、多市場、排程（骨架活了再一刀一刀加）。

## 怎麼跑

純 ES modules、零依賴、零 build。需用 http server（ES module 不能 `file://`）：

```bash
cd ai-mindshare
python3 -m http.server 8000
# 開 http://localhost:8000/
```

打開應看到：**「家登精密　相對心佔率　64.3%（基於 3 題 × 1 模型）」**＋ 提及明細表。

### 驗收（§3 骨架算不算活）

- 數字是真的從 mentions 數出來的（9 ÷ 14 = 64.3%），不是寫死。
- 改 `src/state/initial-state.js` 裡家登的 `aliases[]`、重整 → 數字會變
  （拔掉 `Gudeng`/`GUDENG` → 6 ÷ 11 = 54.5%，已驗證）。

回歸測試（鎖驗收 + 契約守門，零依賴）：

```bash
cd ai-mindshare && npm test     # = node test/skeleton.test.mjs
```

涵蓋：①骨架驗收（真分數、改 aliases 會變）②M-asset-brand 不變式（owner 純淨/權限硬擋/RLS/intake 白名單）③契約守門（黃金律問句無品牌名、受控 enum）。

headless 驗證計算路徑（不碰 DOM）：

```bash
node --input-type=module -e "
import { getBrand } from './src/modules/m-asset-brand/index.js';
import { getSkeletonTemplate } from './src/modules/m-asset-template/index.js';
import { buildResearchDesign } from './src/modules/m-research/index.js';
import { runDiagnosis } from './src/modules/m-execution/index.js';
import { runAnalysis } from './src/modules/m-analysis/index.js';
const brand = getBrand('b_gudeng');
const rd = buildResearchDesign(brand, getSkeletonTemplate());
const run = await runDiagnosis(rd);
const s = runAnalysis(run, rd);
console.log((s.mindshare*100).toFixed(1)+'%', s.self_count+'/'+s.all_count);
"
```

## 沿途模組（每個只做最薄一刀，owner 唯一、只透過 STATE 溝通）

| 檔 | 模組 | owner（可寫） | 這一刀做到 |
|---|---|---|---|
| `state/store.js` | （M-shell 雛形） | STATE 容器 | `commit` 唯一寫入口 + subscribe |
| `modules/m-asset-brand/` | M-asset-brand | `assets.brands` | 讀 seed 1 筆 brand、唯讀顯示 |
| `modules/m-asset-template/` | M-asset-template | `assets.templates` | 寫死 1 個極簡模板（含 3 問句） |
| `modules/m-research/` | M-research | `rd` | brand+template → research_design（唯讀匯入） |
| `modules/m-execution/` | M-execution | `runs.instances/tasks/evidence` | 建 run、fan-out、存 raw_answer |
| `modules/m-execution/model-adapter.js` | （接縫） | — | 模型呼叫；骨架用 stub 罐頭，留真實 API 接縫 |
| `modules/m-analysis/` | M-analysis | `runs.scores` | [1] 正規化 mentions → [4] 聚合分數 |
| `modules/m-monitor/` | M-monitor | （純讀） | 畫三件套 ① 數字 |
| `app.js` | M-shell（骨架版） | — | 編排整條路徑 + 投影到畫面 |

## 守住的契約鐵則

- **owner 唯一**：每個模組只 `commit` 自己那塊 slice（modules §3）。
- **只透過 STATE 溝通**：模組不互相呼叫內部；計算讀 STATE/RD、不讀 DOM（schema §6）。
- **匯入不重填**：M-research 唯讀資產層（modules §1）。
- **黃金律**：question_template 不出現品牌名（schema §2 / naming §6）。
- **只用 token**：樣式一律 `var(--token)`，不寫死色碼/圓角/陰影（tokens.css / naming §4）。
- **誠實基準線**：首跑無合格對照 → `baseline_flag=true`、`prev_run_id=null`（schema §3 run）。

## 已知技術債（已登記 RISKS.md）

- **R6 · mentions[] 歸屬**：schema 把 mentions 掛 evidence，但 evidence owner 是 M-execution；
  骨架選 owner 唯一，mentions 暫存於 `score.per_evidence`，不回寫 evidence。P1 模組會議定案。

## 接下來加肉順序（guide §6）

1. M-asset-brand 做完整（編輯 + intake）← 指定範本模組
2. M-research 四步 wizard + 任務庫選套
3. M-execution 多模型 fan-out + 計量（接真實 API：換掉 `model-adapter.js` 內部即可）
4. M-analysis 補貼標 → judge 效度 → 解讀（②）
5. 派工（③）→ 三件套補齊 ②③
6. 會記憶（跨期對照：run.prev_run_id 接起來）
