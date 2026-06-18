# AI Mindshare · 主控地圖 MAP

> **這是整個專案的入口。AI 與人都先讀這一份，再決定去翻哪一頁。**
> 用途：① 看懂全局 ② 知道進度到哪 ③ 要動什麼 → 去讀哪個檔（分區治理）
> 最後更新：2026-06-18

---

## 0. 給 AI 的閱讀協定（分區治理 · 最重要）

**不要每次都掃所有檔。** 照這個流程走：

```
1. 先讀本檔（MAP.md）——掌握全局與路由
2. 判斷這次任務屬於哪個「區」（見 §3 路由索引）
3. 只讀該區需要的檔：對應契約段落 + 該模組 spec（若已有）
4. 改動前：若涉及跨模組結構 → 先改契約、版號 +1；若只是模組內行為 → 改該模組 spec
5. 改完：回本檔更新該區的進度狀態（§2）
```

> **三層分工**：查「拍了什麼決策」看 `DECISIONS.md`（拍板總表）；查「現在的真相/結構」看 `contracts/`；查「當初為什麼這樣定」看 `docs/decisions/`（凍結，平常不讀）。
> **運行風險**：查「前面有哪些坑、何時會踩」看 `RISKS.md`（每進新階段前必查閘門表）。

**範例**：任務是「設計品牌庫的編輯表單」→ 屬 `M-asset-brand` 區 → 只需讀 `schema.md` 的 brand 段 + `permissions.md` 的 intake 段 + `M-asset-brand` spec → 不需碰分析層、IP 庫、溯源層任何檔。

---

## 1. 架構全局圖

```
                         ┌─ M-shell（殼／路由／權限投影）───────────────┐
                         │                                              │
  IP 庫（源點專屬）       資產層（持久）            執行層（每次診斷）      │
  ┌──────────────┐      ┌──────────────┐         ┌──────────────┐      │
  │ M-framework  │      │ M-asset-brand│         │ M-research   │      │
  │ M-generator  │─生成▶│ -persona     │─匯入──▶ │ （rd）       │      │
  │ (framework   │      │ -template    │         └──────┬───────┘      │
  │  cep/model   │      │ -country     │                ▼              │
  │  interp_tmpl)│      │ -question    │         │ M-execution  │      │
  └──────┬───────┘      │ -lens        │         │ (tasks/      │      │
         │              │ M-asset-view │         │  evidence)   │      │
         │              │ （六視角）   │         └──────┬───────┘      │
         │              └──────────────┘                ▼              │
         │                                       │ M-analysis   │      │
         │   ◀──飛輪：model_preference            │ [1正規化→2貼標 │      │
         │   ◀──飛輪：interpretation_template     │ →3效度→4聚合] │      │
         │                                       └──────┬───────┘      │
         │                                              ▼              │
         │                                       │ M-interpret  │（解讀）│
         │                                              ▼              │
         │                              M-action ─ M-delivery ─ M-monitor│
         │                             （派工）   （報告）   （儀表板）  │
         └──────────────────────────────────────────────────────────┘
                              M-billing（橫掛計量）
```

---

## 2. 進度儀表

狀態：✅ 設計完成（契約已涵蓋）｜🔨 設計中｜⬜ 未開始｜🧊 故意冷凍（留路不做）

### 設計階段（協定／決策）
| 區塊 | 狀態 | 依據檔 |
|---|---|---|
| 探測設計（問句/persona/CEP/陣營/生成） | ✅ | 決策紀錄_探測設計層 |
| 分析層 · 全鏈（正規化→解讀→歸屬） | ✅ | 決策紀錄_分析層/解讀站/六視角/正規化/產出規格 |
| 哲學地基（數位孿生/AI-to-AI/聚焦鐵律） | ✅ | 決策紀錄_分析層與哲學地基 |
| 競爭定位 | ✅ | 決策紀錄_競品分析 / 需求現場的解碼機 |
| 五份契約對齊分析層 | ✅ | schema v4 / modules v3 / naming v2 / permissions v2 / tokens v1 |
| 產業掃描 industry_scan（目標推導依據） | ✅ | schema §10 |
| 期間 run + 對照規則（會記憶骨架） | ✅ | schema §10 |
| 溯源層（URL→接觸點分類法） | ⬜ | 待設計（下游，骨架後做） |
| 行動層（設計端優化細節） | ⬜ | 待設計（下游） |

### 運行架構（runtime · 見 RISKS.md）
| 風險 | 觸發階段 | 狀態 |
|---|---|---|
| R1 非同步失敗處理 | P2 擴大 | ⬜ 已登記 |
| R2 RLS 安全測試 | P3 多租戶 | ⬜ 已登記 |
| R3 成本閘門 | P2 擴大 | ⬜ 已登記 |
| R4 模型依賴降級 | P2 擴大 | ⬜ 已登記 |
| R5 設計端優化定位 | P1 想清楚 | ⬜ 已登記 |

### 模組功能規格（spec）— 全部待個別會議
| 模組 | 定義 | spec |
|---|---|---|
| 全部 14+ 模組 | ✅（modules v2 已定義邊界） | ⬜ 待個別模組會議逐一撰寫 |

### 開發階段
| 里程碑 | 狀態 |
|---|---|
| 交接包完成 | ✅ |
| 進 Claude Code · walking skeleton 第一個 PR | ✅（`src/`：家登→3問句→1模型→64.3% 真分數，見 `src/README.md`） |
| M-asset-brand 做完整（範本模組） | ✅（品牌庫＋god編輯＋品牌方intake＋role-gate/RLS；`src/modules/m-asset-brand/`） |
| 其餘模組依序加肉 | ⬜ |

---

## 3. 路由索引（要動 X → 讀哪些檔）

| 我想動… | 屬於哪區 | 該讀（只讀這些） |
|---|---|---|
| 改資料結構/欄位 | 全域 | `schema.md` 對應段 |
| 改命名/新增 enum | 全域 | `naming.md` |
| 改誰能看/改什麼 | 全域 | `permissions.md` |
| 改模組怎麼切/誰擁有 | 全域 | `modules.md` |
| 改顏色/間距/樣式 | 全域 | `tokens.css` |
| 品牌庫/廠商資料/intake | M-asset-brand | schema(brand) + permissions(intake) + 該模組 spec |
| 任務模板/任務庫 | M-asset-template | schema(task_template) + 探測設計層 |
| persona/問句生成 | M-generator | 探測設計層 + permissions(IP) |
| 六視角/分析意圖 | M-asset-view | schema(analysis_view) + 六視角能力盤 |
| 探測執行/模型呼叫 | M-execution | schema(task/evidence) + 探測設計層 |
| 正規化/貼標/算分 | M-analysis | schema(mentions/score) + 正規化站/六視角 |
| 解讀/判讀 | M-interpret | schema(interpretation) + 解讀站 |
| 派工/告警 | M-action | schema(opt_task) + 分析產出規格 |
| 報告/三件套呈現 | M-delivery/M-monitor | schema(report/score) + 分析產出規格 |
| 溯源/通路情報 | （未開始） | 待溯源層設計 |
| 對外講格局/募資 | — | 需求現場的解碼機 |

---

## 4. 模組定義表（只定義，不寫功能 · 功能待個別會議）

| 模組 | 擁有（可寫） | 讀 | 邊界一句話 | spec |
|---|---|---|---|---|
| M-shell | session/路由/role-gate/RLS | 全部 | 殼與權限投影 | ⬜ |
| M-asset-brand | assets.brands | — | 品牌庫/廠商資料/intake | ⬜ |
| M-asset-persona | assets.personas | ip.ceps | persona 庫 | ⬜ |
| M-asset-template | assets.templates | question_banks/lenses | 任務庫 | ⬜ |
| M-asset-country | assets.countries | ip.ai_models | 國家庫 | ⬜ |
| M-asset-question | assets.question_banks | lenses | 問句庫 | ⬜ |
| M-asset-lens | assets.lenses | ip.ceps/frameworks | 鏡頭庫 | ⬜ |
| M-asset-view ★ | assets.analysis_views | — | 六視角註冊庫 | ⬜ |
| M-asset-scan ★ | assets.industry_scans | brands | 產業環境掃描 | ⬜ |
| M-framework | ip.* | — | 方法論庫（源點專屬） | ⬜ |
| M-generator | （產出寫入資產層） | brands/ip/lenses | AI 生成引擎 | ⬜ |
| M-research | rd | 資產層（唯讀匯入） | 診斷流程設計 | ⬜ |
| M-execution | runs.instances/tasks/evidence | rd/industry_scans | 探測執行（建 run、fan-out） | ⬜ |
| M-analysis | runs.scores | runs.evidence | 正規化→貼標→效度→聚合 | ⬜ |
| M-interpret ★ | runs.interpretations | scores/interp_templates | 解讀（草稿＋核准） | ⬜ |
| M-action | action.* | scores/interpretations | 告警/派工 | ⬜ |
| M-delivery | delivery.* | scores/interpretations | 報告與派送 | ⬜ |
| M-billing | billing.token_usage | runs | 計量 | ⬜ |
| M-monitor | （純讀） | scores/alerts | 監控/儀表板 | ⬜ |

> spec 欄全 ⬜：模組邊界已定義清楚，功能細節留待**個別模組會議**逐一填寫。
> 開會產出一份模組 spec 後，把該列改 ✅ 並連結檔名。

---

## 5. 檔案地圖（全部交接檔在哪）

```
contracts/   tokens.css(v1) schema.md(v2) permissions.md(v2) modules.md(v2) naming.md(v2)
state/       initial-state.js
guide/       搬家指南_walking_skeleton.md
decisions/   探測設計層 / 分析層與哲學地基 / 解讀站 / 六視角能力盤 /
             正規化站 / 分析產出規格 / 競品分析 / 需求現場的解碼機
map/         MAP.md（本檔）  README.md（索引）  DECISIONS.md（拍板總表）  RISKS.md（運行風險登記）
```

---

## 6. 下一步

**進 Claude Code，跑 walking skeleton 第一個 PR**（家登 → 3 問句 → 1 模型 → 1 個真分數）。
模組功能規格：進到哪個模組，才開那場模組會議、寫那份 spec、回填本表。
