# AI Mindshare · 資料 Schema 契約 v5

> 全平台對「資料長什麼樣」的唯一共識。原型 STATE、未來 Supabase 表、Neo4j 圖，皆以此為準。
> **v1**：併入探測設計層。**v2**：回填分析層。
> **v3**：補 `industry_scan`（目標推導依據）與 `run`（一次執行／期間，支撐「會記憶」）。見 §10。
> **v4**：埋 RISKS 便宜鉤子（`run.completeness`/`models_used[]`/`models_absent[]`、`rd.matrix_size`）。見 §11。
> **v5**：補 `brand` 5 欄（legal_id/website/product_lines/differentiator/target_audience），來源＝殼層 vendor 需求。見 §12。

---

## 0. 核心原則：三種資料身分

- **持久資產（資產層）**：長期累積、可重用。對應 Supabase 表 + 側欄「資產庫」。
  → `brand` / `persona` / `task_template` / `country` / `question_bank` / `lens` / `analysis_view` / `industry_scan`
- **智能資產（IP 庫，源點專屬）**：平台的方法論護城河，客戶不可見。
  → `framework` / `cep` / `model_preference` / `ai_model` / `interpretation_template`
- **執行產物（執行層）**：每次診斷才新生。
  → `research_design` / `run` / `task` / `evidence`（含 `mentions[]`）/ `score` / `interpretation` / `report` / `alert` / `opt_task` / `token_usage`

**鐵則：研究流程只「匯入／選用」資產（唯讀），永不「重填」。要改資產去資產庫改。**

---

## 1. 帳號層

`tenant`：tenant_id / name / plan
`user`：user_id / tenant_id / role（`god`｜`brand`）/ brand_id（品牌方 RLS 綁定）

---

## 2. 資產層（持久）

### `brand`（廠商資料）
brand_id / tenant_id / name / industry / market / languages[]
positioning / value_props[] / key_message
competitors[]：{name, note}
**touchpoints[]：{type（官網/社群/媒體/評論站/百科/`marketplace`/目錄）, url}** ← v1 新增 marketplace
probe_keywords[] / evidence_assets[] / completeness / intake_status
**aliases[]**（v2）：品牌別名表，正規化指涉解析用，可累積回沉。例 `['虎山','HUSHAN','Hu Shan']`
**v5 新增（殼層 vendor 需求 → 補契約，見 §12）**：
- `legal_id`：法人 / 統一編號（正式資料表身分欄；非探測欄）
- `website`：官方網站（canonical URL；touchpoints 是更廣的來源清單，此為主站）
- `product_lines[]`：產品 / 服務線（與 value_props 分開：賣什麼 vs 為何選你）
- `differentiator`：核心差異（為什麼選你，與競品最不一樣的一點）
- `target_audience`：目標客群（品牌層描述；與 persona 實體不同，persona 是探測用的細化人物）

### `persona`（受眾人物）— v1 改為三維
persona_id / name / description / locale / sample_phrasing[]
**role**：champion｜economic_buyer｜technical_buyer｜end_user｜compliance｜coach
**company_context**：{ scale: SME｜mid｜large；type: manufacturer｜trading_co｜distributor｜brand_owner｜subsidiary；relationship: direct｜via_intermediary｜oem_partner }
**purchase_stance**：{ intent: trial｜strategic｜spot_buy｜switching；scale: small｜mid｜high；mindset: price_sensitive｜quality_first｜risk_averse｜compliance_driven }
generated_by / approved_by（多為 M-generator 生成、顧問核准）

### `task_template`（任務模板）
template_id / name / is_preset
**type**：標準 std｜快篩 quick｜競品對標 comp｜跨國 intl｜深測 deep（共 5 種）
**analysis_focus[]**：來源稽核 audit｜面向缺口 gap｜趨勢 trend …（分析鏡頭，非探測類型）
**lens_id**：所屬鏡頭
purpose / question_strategy（引用 question_bank）
persona_scope[] / facet_scope[]
repeat / schedule / models[] / competitor_mode

> 預設模板 = 規模(type) × 目的 × 一組分析鏡頭 的組合。「8」不再硬湊。
> ⚠️ 市場不在模板裡，跟著 `brand` 走。

### `lens`（診斷鏡頭）— v1 新增
lens_id / name（brand｜esg｜product｜employer …）
cep_set[]（refs cep）/ persona_profile[]（典型角色）/ facet_set[] / touchpoint_taxonomy（此鏡頭重視哪些接觸點）
**status：active｜planned**（品牌鏡頭 active 先養深；其餘 planned，架構支援、按需開）

### `country`（國家）
country_id / name / code / language / ai_locale_notes
**applicable_models[]**（refs ai_model）← 決定「哪個市場用哪些模型」

### `question_bank`（問句庫）
bank_id / industry / lens_id / facet
**q_type**：場景 scenario｜屬性 attribute｜對比 comparison｜通路發現 channel（四型）
question_template / persona_fit[]
**黃金律：question_template 不得出現品牌名**（硬規則，違反不得核准）

### `analysis_view`（分析視角／六視角）— v2 新增
view_id / name / **status：product｜capability** / category：self｜environment
intent（來這坨資料找什麼）/ used_tags[]（從貼標原子集挑哪些）/ interpretation_template_id / depends_on[]
- 六個：`心佔率`(product) / `定位飄移` / `競爭情報` / `需求缺口` / `通路情報`(依溯源層) / `屬性趨勢`(依時間累積)
- 加新視角 = 註冊一個新物件，不動探測/貼標/聚合底層（可擴充保證）。

### `industry_scan`（產業環境掃描）— v3 新增
scan_id / brand_id / industry / scanned_at / status
**三塊內容（目標推導的依據）**：
- `market_structure`：這品類在 AI 回答裡有哪些玩家、聲量分布
- `competitor_census[]`：主要對手 + 各自被綁的定位（competitor 雛形）
- `category_ceiling`：品類心佔率天花板（沒人能 100%，標出頂在哪）
- **一對多**：掛 brand 層級的「環境底圖」，定期更新；多個 `research_design` 引用同一份推導目標，不每次重掃。
- 鐵律落地：`research_design.targets` 必須 `derived_from` 某個 scan_id，不可憑感覺。

---

## 2b. 智能資產層（IP 庫，源點專屬，客戶不可見）

### `framework`（方法論框架）
framework_id / name / source（學術·商業·內部）/ applicable_industries[] / applicable_lenses[]
（心智可及性 Mental Availability、CEP、Buying Committee…）

### `cep`（類別進入點）
cep_id / industry / lens_id / trigger_situation / buying_stage / applicable_roles[]
（每個 CEP = 一個問句種子）

### `model_preference`（模型偏好，自動累積）
model / industry / market / lens_id / preferred_source_types[] / phrasing_patterns[] / confidence / last_updated
（探測完溯源自動回饋；樣本越多 confidence 越高 → 數據飛輪）

### `ai_model`（模型清單／陣營）— v1 新增
model_id / name / **camp（western｜china）** / has_search
- western：gpt / gemini / perplexity / claude / copilot / grok
- china：doubao / qwen / deepseek / yuanbao / ernie / quark（kimi 替補）

### `interpretation_template`（解讀模板）— v2 新增
tmpl_id / industry / lens_id / four_slots（現象/對照/判斷/推論 的提示框架）/ accumulated_insights[] / confidence
（顧問補的好洞察回沉於此 → 判斷力飛輪；不同 lens 不同模板）

---

## 3. 執行層（每次診斷產生）

### `research_design`（研究設計 / RD）
**矩陣、設計書、AI 理由全讀此物件，不讀 DOM。**
rd_id / brand_id（匯入）/ template_id（套用）/ **lens_id** / industry_scan_id
**targets**：{ metric, target_value, derived_from: industry_scan_id }（必須由掃描推導，不可憑感覺）
**markets[]**（跨國時多市場）/ models[]（依市場解析，= RD.models）/ repeat / schedule
competitors_in[]（= RD.comp_in）/ personas[] / facets[]
**matrix_size**（v4，R3 便宜鉤子）：探測矩陣筆數 = personas × models × 問句 × repeat。核准前露出，之後接成本預估閘門。
status：draft｜pending_review｜approved｜running｜done / approved_by（品牌方核准，見 permissions §3）

> **探測矩陣**：單一市場 = personas × facets × (該市場 models) × repeat。
> 跨國 intl = 各市場各算一組，再加總。

### `run`（一次執行 / 期間）— v3 新增
**rd 是「食譜」，run 是「這次做出來的那一鍋」。同一份 rd 每月執行一次 = 一個新 run。**
run_id / rd_id / brand_id / **period**（如 2026-06）/ status（running｜done｜failed）
**prev_run_id**：對照基礎，**合格對照才填，否則 null**
**baseline_flag**：true = 無對照（首次/換版/斷期），三件套據此切換「顯示 vs 上期」或「基準線」
**completeness**（v4，R1 便宜鉤子）：成功任務比例（0–100）。容許部分失敗的「完成判定」依據，不全有全無。
**models_used[]／models_absent[]**（v4，R4 便宜鉤子）：本次實際跑出/缺席的模型，讓分數可解釋（少了某模型的 62% ≠ 滿配 62%）。
- **合格對照 run 條件（三者皆須滿足，否則不比對）**：
  ① 同一個 `rd_id`（同食譜、未換版）　② status＝done（正常完成）　③ 時間上最近的一筆
- **不強行比對**：撈不到合格對照 → `baseline_flag=true`、`prev_run_id=null`，誠實顯示「首次基準，無對照」。
- 所有執行產物（task/evidence/score/interpretation）都掛 `run_id`，按期間分流、不混。

### `task`：task_id / rd_id / **run_id** / persona_id / facet / model / repeat_idx / status
### `evidence`：evidence_id / task_id / **run_id** / raw_answer / citations[]:{url, source_type, touchpoint} / sentiment / judge_note
**mentions[]（v2，正規化輸出單位）**：一筆回答拆成 N 筆品牌提及
　`{ brand_id|null, match：named｜implied｜none, position, span, matched_traits[]?, coref_status：resolved｜ambiguous }`
- 相對聲量分母 = `count(self mentions) ÷ count(all mentions)`，直接從此數。
- `implied`（描述吻合未指名）不進主分數，單獨當「entity 未建立」洞察。
> citations 的 touchpoint 分類隨 lens 變動（分類法屬「溯源層」，仍待設計）。

### `score`（心佔率分數）
score_id / rd_id / **run_id**
**mindshare（分母已鎖定）= 相對聲量 = 你被提及次數 ÷ 同場景所有品牌（含競品）被提及次數加總**
by_model{} / by_facet{} / **by_lens{}** / share_of_voice / variance / vs_target
**vs_prev**：對照 `run.prev_run_id` 那筆；`baseline_flag=true` 時為 null（不假裝有對照）

### `interpretation`（解讀產出）— v2 新增
interp_id / rd_id / **run_id** / lens_id / view_id（哪個分析視角）
slots：{ 現象, 對照, 判斷, 推論 } / draft_by（AI）/ approved_by（顧問）/ status
**cites[]：指回的聚合事實 id（必須非空，否則不得送審 → 防幻覺硬約束）**

### `report` + `recipient`：report_id / rd_id / **run_id** / pdf_url / period / delivery_status；recipient_id / brand_id / channel / address
### `alert` + `opt_task`：alert_id / brand_id / type（來源風險/排名下滑/缺面向）/ severity / message
**opt_task（v2 補欄）**：opt_task_id / alert_id|interp_id / **owner_dept**（派工部門）/ **lens_id** / touchpoint / action / status / 上期成效（會記憶）

---

## 4. 帳務層
`token_usage`：usage_id / brand_id / rd_id / model / month / tokens_in / tokens_out / cost

---

## 5. 關係圖譜（Neo4j）
```
Brand  -[:被描述為]→ Attribute
Brand  -[:被提及於]→ AI_Model
Claim  -[:引用自]→  Source
Source -[:屬於]→    Touchpoint
Brand  -[:競爭]→    Competitor
```

---

## 6. STATE 物件形狀（原型 ↔ schema 橋接）

```js
STATE = {
  session: { role: 'god'|'brand', tenant_id, brand_id },

  assets: {                 // 持久資產
    brands: [], personas: [], templates: [],
    countries: [], question_banks: [], lenses: [],
    analysis_views: [],     // v2：六視角
    industry_scans: [],     // v3：產業環境掃描（目標推導依據）
  },

  ip: {                     // 智能資產（源點專屬）
    frameworks: [], ceps: [], model_preferences: [], ai_models: [],
    interpretation_templates: [],   // v2：解讀模板
  },

  rd: { /* research_design：當前這次診斷的設定（食譜）*/ },

  runs:     { instances: [/* run：每次執行一鍋，含 prev_run_id/baseline_flag */], tasks: [], evidence: [/* 含 mentions[] */], scores: [], interpretations: [] },  // v3 instances
  delivery: { reports: [], recipients: [] },
  action:   { alerts: [], opt_tasks: [/* 含 owner_dept + lens_id */] },
  billing:  { token_usage: [] },
}
```

**鐵則：** ① UI 只把 STATE 畫出來，計算讀 STATE/RD 不讀 DOM。② 改資料 = 改 STATE（透過 action），模組不互相呼叫內部。

---

## 7. 本版鎖定的決策（v1）

1. **心佔率分母 = 相對聲量**（§3 score）。「62%」= AI 回答這類問題時每 100 次提到你 62 次（競品合計 100）。
2. **旗艦垂直 = 出口型 B2B 製造業**。demo 對：虎山（大眾通路型）× 家登精密 3680（高階認證型），刻意覆蓋 B2B 製造的兩端。富住通已移除。
3. **品牌方看不到告警**（維持「報告／總覽／分析」邊界；permissions 拿掉「待確認」）。
4. **診斷類型 = 5 種**（標準/快篩/競品對標/跨國/深測）；audit/gap/trend 改列 `analysis_focus`（分析鏡頭），不是探測類型。

---

## 8. 競爭定位備忘（影響 schema 取捨）

- 在地對手（戰國策/Welly/百原…）為 SEO 基因，做「目標問題測試」，**無 persona×情境探測矩陣** → 本 schema 的 persona 三維 + lens + cep 是未被重疊的一層。
- Tocanan 已覆蓋部分中國引擎（DeepSeek/Kimi/文心），故差異化精準化為「**中國消費級引擎（豆包/千問/夸克）× persona 情境探測**」雙重定位，非泛「中國引擎」。

---

## 9. v2 回填說明（分析層）

本版把分析層整條輸送帶的決策落進 schema：

- **正規化**：`brand.aliases[]`、`evidence.mentions[]`（per-mention，named/implied/none）。分母從 mentions 數。
- **貼標原子集**：由六視角反推（品牌/屬性/競品/問題/來源/時間六維），欄位細節進原型時定。
- **解讀**：`interpretation`（四格 + cites[] 防幻覺）＋ `interpretation_template`（IP 庫，判斷力飛輪）。
- **六視角**：`analysis_view`，心佔率=product，其餘=capability；可註冊、不動底層。
- **歸屬／產出**：`opt_task` 補 `owner_dept` + `lens_id` + 上期成效（會記憶）。
- **產出規格**：會記憶的三件套（數字+判讀+任務單，全帶歷史對照），驗收標準見決策紀錄〈分析產出規格〉。

> 仍待設計（不擋搬家）：貼標欄位細節、judge rubric 措辭、解讀四格提示詞、**溯源層**（URL→接觸點分類法）、行動層細節。

---

## 10. v3 回填說明（掃描 + 期間）

補兩個架構審視找到的洞，讓兩條鐵律落地：

- **`industry_scan`（資產層，一對多）**：存 市場結構 / 競品普查 / 品類天花板。掛 brand 層級當環境底圖，定期更新；多個 rd 引用。落地「目標必須有依據」鐵律。
- **`run`（執行層，新一級物件）**：rd 是食譜、run 是那一鍋。每月一次執行 = 一個 run，所有產物（task/evidence/score/interpretation/report）改掛 `run_id`。
- **對照規則（會記憶）**：`prev_run_id` 只在「同 rd + done + 最近一筆」三條件皆滿足時才連；否則 `baseline_flag=true`、不強行比對、誠實顯示「基準線」。落地「會記憶的三件套」鐵律。
- 影響 modules：industry_scan 由新 `M-asset-scan` 擁有；run 由 `M-execution` 擁有。

---

## 11. v4 回填說明（RISKS 便宜鉤子）

`RISKS.md` 點名「趁早埋、別等擴大才回頭改結構」的便宜鉤子，趁 walking skeleton 建 run/rd 時順手埋好值域，**功能（重試/降級/成本閘門）仍留到對應階段做**：

- **`run.completeness`（R1）**：成功任務比例。完成判定容許部分失敗，不全有全無；P2 接重試/續跑時直接用。
- **`run.models_used[]／models_absent[]`（R4）**：本次哪些模型有結果/缺席。多模型時的優雅降級基礎，且讓分數可解釋。
- **`rd.matrix_size`（R3）**：探測矩陣筆數，核准前露出。P2 接「預估筆數 × 成本 → 超閾值人工確認」的成本閘門。
- **`task.status` 值域**：留 `pending｜running｜done｜failed｜retrying`（見 `M-execution` 的 `TASK_STATUS`）。

> 這些是「埋鉤子」不是「解風險」：RISKS R1/R3/R4 仍標未解，只是結構先留好，到觸發階段不必改 schema。
> 落地對齊：本欄位先於 src（walking skeleton）寫入，本次升版是「契約追上程式」。

---

## 12. v5 回填說明（brand 欄位 · 殼層 vendor 需求）

落實「**契約守門**」：做 M-asset-brand 前端時，殼層 `vendor` 頁的廠商資料表用到幾個欄位 schema 供不出 → **補契約，不硬改介面**。為 `brand` 補 5 欄：

| 欄位 | 是什麼 | 與既有欄位的界線 |
|---|---|---|
| `legal_id` | 法人 / 統一編號 | 正式資料表身分欄；非探測欄（不影響算分） |
| `website` | 官方網站（主站 URL） | `touchpoints[]` 是更廣的「AI 讀得到你的來源」清單；此為 canonical 主站 |
| `product_lines[]` | 產品 / 服務線（賣什麼） | 與 `value_props[]`（為何選你）分開 |
| `differentiator` | 核心差異（與競品最不一樣的一點） | 比 `key_message`（對外訊息）更聚焦在「差異」 |
| `target_audience` | 目標客群（品牌層一句話） | 與 `persona` 實體不同：persona 是探測用的三維細化人物 |

> 未納入：殼層其餘欄位皆可由既有欄位涵蓋。本次只補「真的供不出」的 5 個（不憑感覺擴張 schema）。
