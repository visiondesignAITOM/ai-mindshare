# AI Mindshare · 命名慣例契約 v2

> 一個東西只有一個名字，跨 Supabase / STATE / Claude Code 不翻譯、不漂移。
> **v1**：新增鏡頭 / 陣營 / 三維 persona / IP 庫詞彙。
> **v2**：補齊分析層詞彙與受控 enum（mention / 貼標 / 解讀四格 / 六視角 / owner_dept）。

---

## 1. 詞彙表（一詞一名）

| 中文 | 代號 | 別再叫它 |
|---|---|---|
| 心佔率 | `mindshare` | share-rate |
| 廠商資料 / 品牌檔案 | `brand` | vendor / company |
| 受眾人物 | `persona` | user-type |
| 面向 | `facet` | 視角（統一 facet） |
| **診斷鏡頭** | `lens` | theme / 主題 |
| 任務模板 | `task_template` / `template` | preset |
| 研究設計 | `research_design` / `RD` | config |
| 一次執行 / 期間 | `run` | execution / cycle |
| 產業環境掃描 | `industry_scan` | env-scan / audit |
| 探測任務 | `task` | job |
| 證據 | `evidence` | response |
| 接觸點 | `touchpoint` | channel |
| 來源 | `source` | citation |
| 心佔率分數 | `score` | result |
| **類別進入點** | `cep` | entry-point |
| **方法論框架** | `framework` | method |
| **模型偏好** | `model_preference` | — |
| **模型陣營** | `camp` | — |
| 告警 | `alert` | warning |
| 優化任務 | `opt_task` | action-item |
| 提及（正規化單位） | `mention` | hit |
| 解讀產出 | `interpretation` | insight |
| 解讀模板 | `interpretation_template` | — |
| 分析視角（六視角） | `analysis_view` | report-type |
| 派工部門 | `owner_dept` | team |

---

## 2. 識別碼 ID
- 一律 `snake_case` + `_id`：`brand_id` `persona_id` `template_id` `lens_id` `cep_id` `framework_id` `rd_id` `task_id` `evidence_id` `score_id` `model_id` …
- 跨 Supabase ↔ STATE ↔ Code 同一個 `snake_case`，不做大小寫翻譯。

---

## 3. 欄位 / 表 / STATE 鍵
- DB 表：`snake_case` 複數（`brands` `task_templates` `model_preferences`）。
- 欄位：`snake_case`（`raw_answer` `brand_mentioned` `company_context`）。
- STATE 鍵：對齊 `schema.md §6`（注意 IP 庫在 `STATE.ip.*`）。

---

## 4. CSS Token
- `--角色` 或 `--角色-變體`，見 `tokens.css`。模組不准寫死色碼／圓角／陰影。

---

## 5. 模組 / 函式 / 檔名
| 對象 | 慣例 | 範例 |
|---|---|---|
| 模組 | `M-kebab` | `M-asset-lens` `M-framework` `M-generator` |
| JS 函式 / 變數 | `camelCase` | `renderBrandTable` `calcMatrix` `generatePersonas` |
| 元件 / 檔名 | `kebab-case` | `brand-table.js` `lens-library.js` |
| STATE action | 動詞+名詞 `camelCase` | `importBrand` `applyTemplate` `approveRD` `generateQuestions` `runDiagnosis` |

---

## 6. 受控字彙（enum）

**診斷類型 `task_template.type`（5 種）**
`std` 標準｜`quick` 快篩｜`comp` 競品對標｜`intl` 跨國｜`deep` 深測

**分析鏡頭 `analysis_focus[]`**（非探測類型）
`audit` 來源稽核｜`gap` 面向缺口｜`trend` 趨勢｜…

**問句四型 `q_type`**
`scenario` 場景｜`attribute` 屬性｜`comparison` 對比｜`channel` 通路發現

**診斷鏡頭 `lens`**
`brand`（active 先養深）｜`esg`｜`product`｜`employer`（planned）

**模型陣營 `ai_model.camp`**
`western`：`gpt` `gemini` `perplexity` `claude` `copilot` `grok`
`china`：`doubao` `qwen` `deepseek` `yuanbao` `ernie` `quark`（`kimi` 替補）

**Persona 三維**
role：`champion` `economic_buyer` `technical_buyer` `end_user` `compliance` `coach`
company_context：scale `SME|mid|large`／type `manufacturer|trading_co|distributor|brand_owner|subsidiary`／relationship `direct|via_intermediary|oem_partner`
purchase_stance：intent `trial|strategic|spot_buy|switching`／scale `small|mid|high`／mindset `price_sensitive|quality_first|risk_averse|compliance_driven`

**接觸點類型 `touchpoint.type`**
`官網` `社群` `媒體` `評論站` `百科` `marketplace` `目錄`

**提及匹配 `mention.match`**（v2）
`named` 硬指名（進主分數）｜`implied` 描述吻合未指名（不進主分數，金礦）｜`none` 沒提到

**共指狀態 `mention.coref_status`**（v2）
`resolved` 已解析｜`ambiguous` 模糊（聚合時保守處理）

**分析視角狀態 `analysis_view.status`**（v2）
`product` 在賣｜`capability` 認得但先不賣

**分析視角類別 `analysis_view.category`**（v2）
`self` 自我視角（心佔率/定位飄移）｜`environment` 環境視角（競爭情報/需求缺口/通路情報/屬性趨勢）

**解讀四格 `interpretation.slots`**（v2）
`現象`（哪裡數字異常）｜`對照`（vs 定位目標）｜`判斷`（好壞·屬哪類問題）｜`推論`（可能原因）

**派工部門 `owner_dept`**（v2，受控但可擴充）
`行銷` `業務` `永續` `人資` `產品` `研發`（依品牌組織擴充）
