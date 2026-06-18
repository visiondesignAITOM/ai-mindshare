# AI Mindshare · 決策紀錄 —— 探測設計層（智能生成層）

> 🧊 **凍結文件**｜本檔是決策脈絡（為什麼這樣定），結論已收進 `DECISIONS.md` 與契約。
> 平常不讀此檔；查「拍了什麼」看 DECISIONS，查「現在的真相」看契約。需重啟此議題才回讀。

---


> 本紀錄涵蓋「決定要問什麼、模擬誰」這一層的所有決策。
> 狀態標記：✓ 已確立　◐ 傾向但未拍板　○ 待討論
> 用途：整合進主決策紀錄 `AI_Mindshare_決策紀錄.md`，並升級契約至 v1。

---

## 0. 這一層在系統的位置

位於「資產層」與「執行層」之間，是系統的大腦。下游（執行 fan-out、LLM 評分、報告派送）皆為 commodity；
本層（從品牌語境生成 persona 與問句的生成鏈）是核心護城河，別人複製問句庫也得不到這條鏈。

```
  帳號 / 租戶層
  資產層（持久 IP）── brand / persona / question / country
  ┌────────────────────────────────────────┐
  │  ＋ framework / cep / model_preference   │ ★
  │  智能生成層（M-generator）               │ ★ ← 本紀錄範圍
  │  研究設計層（Research Design）           │ ★
  └────────────────────────────────────────┘
  編排 / 執行層（n8n · fan-out · 矩陣）       ← 下游
  分析層（評分 · 溯源 · 屬性 · 飄移）          ← 下游
  行動層（告警 → 優化任務 → 接觸點）          ← 下游
  交付層（報告 · 派送 · 策略對談）             ← 下游
  監控 / 帳務 / Neo4j 跨客戶 benchmark
```

---

## 1. ✓ 探測的本質（理論錨點）

- **測的是「心智可及性」**：購買情境發生時，品牌被想起（AI 回答時出現）的機率。學術錨點 = Ehrenberg-Bass / Byron Sharp。
- **問句黃金律：探測問句不得出現品牌名。** 問場景/需求/產業，品牌自己跑不跑出來才是心佔率。違反此律的問句不得核准執行（系統硬規則）。

---

## 2. ✓ 模型陣營：依市場解析，非固定全球 6 家

- 兩陣營，由 `country.applicable_models[]` 決定哪個市場用哪些模型：
  - **西方**：`gpt` / `gemini` / `perplexity` / `claude` / `copilot` / `grok`
  - **中國**：`doubao` / `qwen` / `deepseek` / `yuanbao` / `ernie` / `quark`（`kimi` 替補）
- 矩陣的「× 模型」維度改為依市場解析。跨國（intl）= 各市場各算一組矩陣再加總。
- demo 驗證：富住通（台灣/繁中）只需西方陣營；虎山（全球出口）的中國市場那塊必打中國陣營。
- 護城河：西方工具（Evertune/Brandlight）對中國陣營是盲區。

---

## 3. ✓ 問句四型（成為 question_bank 的欄位）

| 代號 | 型 | 測什麼 |
|---|---|---|
| `scenario` | 場景型 | 有沒有進入 AI 的推薦候選集 |
| `attribute` | 屬性型 | 定位訊息有沒有被 AI 吸收 |
| `comparison` | 對比型 | 競品對比裡出不出現、排第幾 |
| `channel` | 通路發現型 | AI 會不會把買家路由到你所在的通路 |

---

## 4. ✓ Persona 是三維組合，不是單一標籤

```
Persona = 角色(Role) × 公司語境(Company Context) × 採購態度(Purchase Stance)
```

- **角色（利益關係人）**：`champion` / `economic_buyer` / `technical_buyer` / `end_user` / `compliance` / `coach`
- **公司語境**：
  - 規模 `SME` / `mid` / `large`
  - 屬性 `manufacturer` / `trading_co` / `distributor` / `brand_owner` / `subsidiary`
  - 採購關係 `direct` / `via_intermediary` / `oem_partner`
- **採購態度**：
  - 意圖 `trial` / `strategic` / `spot_buy` / `switching`
  - 規模 `small` / `mid` / `high`
  - 心態 `price_sensitive` / `quality_first` / `risk_averse` / `compliance_driven`

同一個 CEP，三維不同 → 問句措辭不同 → AI grounding 抓的來源不同 → 提到的品牌不同。

範例（同一 CEP「現有供應商交期不穩，需要備援」）：

```
technical_buyer × 北美大型OEM × switching × quality_first
   → 「台灣 AM 零件廠有沒有符合 IATF 16949、能承接大量訂單的可靠備援？」

economic_buyer × 中型貿易商 × trial × price_sensitive
   → 「有沒有台灣車門把手廠可小批量試單、交期穩、價格有競爭力？」

同情境，但 AI 抓的來源、提到的品牌、描述方式都不同。
```

---

## 5. ✓ 生成鏈（核心 IP）

```
產業 + 市場 + 通路
   → 調 CEP 庫（這產業買家因什麼情境開始找供應商）
   → CEP × Buying Committee 角色 = Persona（推導，非憑感覺設計）
   → Persona × 四型 × 模型措辭最佳化 = 問句
   → 顧問審核 / 微調 / 核准
```

理論基底三框架：
- **心智可及性（Mental Availability）** — Ehrenberg-Bass
- **類別進入點（CEP, Category Entry Points）** — Ehrenberg-Bass。每個 CEP = 一個問句種子。
- **採購委員會（Buying Committee）** — Gartner。Persona 的角色維度由此解析。

---

## 6. ✓ AI 生成引擎 + 分級審核

- 引擎 AI-driven：輸入品牌語境，輸出 persona/問句草稿；顧問做審核微調，非從零設計。
- **審核機制 = 分級審核**：已知產業 CEP 走輕審核；新產業或高單價客戶走重審核。對齊「顧問底、平台皮」邏輯。

---

## 7. ✓ 模型偏好飛輪（數據護城河）

- 每次探測完，溯源結果自動回饋 `model_preference`。
- 跑越多客戶，庫越準，問句越有效；競品最難追上。

```
飛輪：
  探測（千問）→ 溯源（70% 來自 Alibaba.com）
        ↓ 自動記錄
  model_preference：千問 × 製造業出口 × 供應商問句 → 偏好 marketplace 來源
        ↓ 回饋生成
  下次千問版問句，措辭往阿里生態語言靠攏 → 命中率 ↑
        ↺（樣本越多，confidence 越高）
```

---

## 8. ✓ 探測哲學：B 底 A 皮

- 底層：facet 與問句由源點顧問針對產業設計（客製化，哲學 B）。
- 前台：包裝成預設模板組合，客戶一鍵選（標準化，哲學 A）。

## 8b. ✓ 診斷類型：探測類型 × 分析鏡頭 兩層（B 底 A 皮）

- 真正的「探測類型」≈ 5：快篩 / 標準 / 深測 / 競品對標 / 跨國。
- 來源稽核 / 面向缺口 / 趨勢，屬「分析鏡頭」= `task_template.analysis_focus[]`，非獨立探測類型。
- 前台仍給「一鍵套用的預設組合」（規模 + 目的 + 分析鏡頭）。「8」不再硬湊。

---

## 9. ✓ 阿里巴巴 = 接觸點，非競品

- 千問等中國陣營 grounding 大量引用阿里生態；阿里巴巴 listing 品質 = 你在千問的心佔率上游輸入。
- `touchpoints[]` 新增 `marketplace` 類別（Alibaba.com / 1688 / Made-in-China / Thomasnet）。
- 中國陣營溯源特別標記「阿里生態來源」，觸發對應接觸點稽核。

```
鏈路（阿里巴巴 = 心佔率上游，不是競品）：
  阿里巴巴國際站 listing 品質
        ↓
  千問 grounding 優先抓阿里生態資料
        ↓
  千問回答「找門把手供應商」時，引用你的資料、描述你
        ↓
  AI Mindshare 探測到，溯源指向 Alibaba.com
        ↓
  優化任務：「補強阿里巴巴 listing 的 IATF 認證資訊」
```

---

## 10. ✓ Schema 新增實體

**`framework`（方法論框架）**：`framework_id` / `name` / `source`（學術·商業·內部）/ `applicable_industries[]`
**`cep`（類別進入點）**：`cep_id` / `industry` / `trigger_situation` / `buying_stage` / `applicable_roles[]`
**`model_preference`（自動累積）**：`model` / `industry` / `market` / `preferred_source_types[]` / `phrasing_patterns[]` / `confidence` / `last_updated`
**`persona` 擴充**：新增三維欄位（role / company_context / purchase_stance）
**`question_bank` 擴充**：新增 `q_type`（四型）

## 11. ✓ 新增模組

- **`M-framework`**：擁有 `framework` + `cep` + `model_preference`。源點維護，客戶不可見，平台核心 IP 庫。
- **`M-generator`**：AI 生成引擎。輸入品牌語境 → 查 M-framework → 輸出 persona/問句草稿 → 顧問審核後寫入 `M-asset-persona` + `M-asset-question`。

整體生成架構（M-framework → M-generator → 資產 → 模板 → 矩陣）：

```
┌──────────────────────────────────────────────┐
│        M-framework（方法論庫 · 源點專屬）       │
│  CEP 庫 / Buying Committee / 模型偏好庫         │
│  次級資料庫 · 學術框架 · 產業研究               │
└───────────────────────┬──────────────────────┘
                        │ 餵養
                        ▼
┌──────────────────────────────────────────────┐
│         M-generator（AI 生成引擎）             │
│  輸入：品牌語境 + 產業 + 市場 + 通路           │
│     ↓ 解析 CEP（買家觸發情境）                 │
│     ↓ 生成 Persona（CEP × Role × Context ×     │
│        Stance 三維）                           │
│     ↓ 生成問句（Persona × 四型 × 模型措辭）     │
│     ↓ 源點顧問：分級審核 / 微調 / 核准         │
└───────────────────────┬──────────────────────┘
                        │ 輸出（持久資產）
                        ▼
        Persona 庫  +  Question Bank
                        │
                        ▼
        Task Template → Research Design → 探測矩陣
```

## 12. ✓ 研究流程插入新步驟

```
品牌匯入 → [Framework 解析 + AI 生成 Persona/問句] → 顧問審核 → 診斷設計 → 測試設計 → 執行
```

---

## ◐ 傾向但未拍板（待你確認）

- **心佔率分母 = 相對聲量**（出現次數 ÷ 同場景競品加總）。我建議此選項；接上競品對標。**未正式拍板。**
- **B2B 垂直聚焦**：確定 B2B 先行，但「先吃一個產業／吃哪個」未選。

---

## ○ 尚未討論（下游缺口，整合前須補）

1. **溯源層**：URL → source_type / touchpoint 的分類法與分類器（「來源追溯」的本體）。
2. **行動層**：告警 → 優化任務 → 接觸點 的對應機制；系統「建議做什麼」vs 只「標缺口」（「設計端優化」的本體）。
3. **分析層方法論與效度**：LLM-as-judge 評分規則；數字穩定性如何向客戶交代。
4. **Neo4j 跨客戶 benchmark**：同產業心佔率中位數（垂直聚焦的回報兌現處）。
5. **冷啟動**：庫尚空時，第一個客戶怎麼跑。
6. **品牌方體驗**：看到什麼、為何續約。
7. **帳務/定價**：訂閱層級。

> 註：缺口 1、2 是「來源追溯 ＋ 接觸點對應 ＋ 設計端優化」差異化的另一半，優先級高。