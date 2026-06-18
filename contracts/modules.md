# AI Mindshare · 模組地圖契約 v3

> 怎麼切模組、每塊歸誰、誰讀誰，讓拆出去的模組不漂移、接得回來。
> 本契約只到「模組定義清楚」（是什麼／擁有什麼／讀誰／邊界）；**功能細節留待個別模組會議**。
> **v1**：新增 M-framework / M-generator / M-asset-lens。
> **v2**：分析模組內部分站化、新增 M-interpret、analysis_view 註冊機制。
> **v3**：新增 M-asset-scan（產業掃描）；run（期間）歸 M-execution。

---

## 0. 切法原則：按「資料擁有權」切，不按「頁面」切
- 每個持久實體 = 一個模組，擁有那塊 state + 它的所有 view。
- 一塊 state 只有一個 owner。只有 owner 能寫；別人只能讀。

---

## 1. 模組清單

| 模組 | 擁有（可寫） | 讀（唯讀） | view |
|---|---|---|---|
| **M-shell** | `session`、路由、role-gate、RLS 投影 | 全部 | 殼層、登入、角色切換 |
| **M-asset-brand** | `assets.brands` | — | 品牌庫、廠商資料、intake |
| **M-asset-persona** | `assets.personas` | `ip.ceps`（生成時） | persona 庫 |
| **M-asset-template** | `assets.templates` | `question_banks` `lenses` | 任務庫 |
| **M-asset-country** | `assets.countries` | `ip.ai_models` | 國家庫 |
| **M-asset-question** | `assets.question_banks` | `lenses` | 問句庫 |
| **M-asset-lens** ★ | `assets.lenses` | `ip.ceps` `ip.frameworks` | 鏡頭庫（brand active、其餘 planned） |
| **M-framework** ★ | `ip.frameworks` `ip.ceps` `ip.model_preferences` `ip.ai_models` | — | 方法論庫（源點專屬，客戶不可見） |
| **M-generator** ★ | （不長期擁有，產出寫入 asset 層） | `brands` `ip.*` `lenses` | AI 生成引擎 |
| **M-research** | `rd` | `brands` `personas` `templates` `countries` `question_banks` `lenses`（唯讀匯入） | 診斷流程 |
| **M-execution** | `runs.instances`（run/期間）`runs.tasks` `runs.evidence` | `rd` `industry_scans` | 執行（建 run、fan-out、掛 run_id） |
| **M-analysis** | `runs.scores` | `runs.evidence`（含 mentions[]） | 分析（內部分站見 §1b） |
| **M-interpret** ★v2 | `runs.interpretations` | `runs.scores` `ip.interpretation_templates` | 解讀（AI 草稿＋顧問核准） |
| **M-asset-view** ★v2 | `assets.analysis_views` | — | 六視角註冊庫 |
| **M-asset-scan** ★v3 | `assets.industry_scans` | `brands` | 產業環境掃描（目標推導依據） |
| **M-action** | `action.alerts` `action.opt_tasks`（含 owner_dept） | `runs.scores` `runs.interpretations` | 行動：告警 / 優化任務 / 派工 |
| **M-delivery** | `delivery.reports` `delivery.recipients` | `runs.scores` `runs.interpretations` | 報告與派送 |
| **M-billing** | `billing.token_usage` | `runs` | 帳務 |
| **M-monitor** | （無，純讀） | `scores` `alerts` | 監控 / 儀表板 |

> ★ = v1 新增；★v2 = v2 新增。
> **M-research 永遠唯讀資產層**（含 lenses）——「匯入不重填」落地成程式碼。
> **M-generator 是唯一寫 persona/question 的合法路徑**（經顧問核准），不是 M-asset-persona 自己長。

### 1b. M-analysis 內部分站（v2，只定義不寫功能）

M-analysis 不是黑箱，內部是一條輸送帶；各站定義清楚、功能細節待個別會議：

| 站 | 職責邊界（是什麼） |
|---|---|
| [1] 正規化 | 從 raw_answer 切出 `mentions[]`（認對人、named/implied、競品同框） |
| [2] 貼標 | 每筆 mention 打封閉標籤（原子集＝六視角聯集） |
| [3] 效度 | judge 一致性／變異區間（讓分數敢給客戶看） |
| [4] 聚合 | 標籤加總 → score（分母從 mentions 數） |
| → 出口 | score 交 M-interpret 解讀、交 M-action 派工、交 M-delivery/M-monitor 呈現 |

> 解讀（[5]）已獨立為 `M-interpret`；歸屬（[6]）由 `M-action` 負責（owner_dept）。
> 六視角＝`analysis_view` 可註冊物件（M-asset-view 擁有）：加新視角＝註冊一筆，不動 [1]~[4] 底層。

---

## 2. 依賴方向（單向往下）

```
IP 庫（framework / cep / model_preference / ai_model）★源點專屬
      │ 餵養
      ▼
M-generator ──產出──▶ 資產層（brand / persona / question / lens / country）
                              │ 被唯讀匯入
                              ▼
                         M-research（rd）
                              │
                              ▼
                         M-execution（tasks / evidence）
                              │
                              ▼
                         M-analysis（[1]正規化→[2]貼標→[3]效度→[4]聚合→scores）
                              │
                              ├──▶ M-interpret（interpretations，AI草稿＋顧問核准）
                              │            │
                              ▼            ▼
                         M-action ◀────────┘   M-delivery   M-monitor
                        （告警/派工 owner_dept）

M-asset-view（analysis_views 六視角）──供 M-analysis/M-interpret 取用視角定義
M-execution 溯源結果 ──回饋──▶ ip.model_preferences（飛輪）
M-interpret 顧問洞察 ──回沉──▶ ip.interpretation_templates（判斷力飛輪）
M-billing 橫掛 execution；M-shell 包全部。
```

---

## 3. 鐵則
1. 模組間只透過 STATE 溝通，不直接呼叫對方內部。
2. 計算讀 STATE / RD，不讀 DOM。
3. owner 唯一；違反 = 整併衝突來源。
4. IP 庫（M-framework）的 view 永不投影給品牌方。

---

## 4. 進 Claude Code 順序
先把 **M-asset-brand** 照契約做乾淨當範本（最獨立、又是流程源頭），確認模式對了，其餘模組照同範本複製。
