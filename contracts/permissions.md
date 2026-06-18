# AI Mindshare · 權限矩陣契約 v2

> 誰能看什麼、改什麼、執行什麼，逐 view 標死。權限判斷以此為準。
> **v1**：鎖定品牌方告警＝看不到；新增 IP 庫＝源點專屬。
> **v2**：補分析層新實體（interpretation / interpretation_template / analysis_view）權限列。

---

## 0. 兩個角色
- **源點 `god`**：上帝視角，操作一切。
- **品牌方 `brand`**：唯讀前台，只看自己品牌的報告／總覽／分析。唯一例外：填自己的 intake 表單（§4）。

---

## 1. RLS 資料層硬隔離
- 品牌方每筆查詢被 RLS 綁死在自己的 `brand_id`；源點不受限。
- UI 藏起來只是體驗，RLS 才是底線。兩層都做。

---

## 2. 逐 View 權限矩陣
`R` 讀　`W` 寫　`X` 執行　`—` 無

| View | 源點 `god` | 品牌方 `brand` |
|---|---|---|
| 監控 / 儀表板（對外總覽） | R W X | R（限自己） |
| 診斷流程 · 品牌檔案 | R W | —（改去 intake） |
| 診斷流程 · 診斷設計 | R W | — |
| 診斷流程 · 測試設計 | R W | —（可審核，§3） |
| 診斷流程 · 執行 | X | — |
| 資產庫 · 品牌庫 | R W | — |
| 資產庫 · persona 庫 | R W | — |
| 資產庫 · 任務庫 | R W | — |
| 資產庫 · 國家庫 | R W | — |
| 資產庫 · 問句庫 | R W | — |
| 資產庫 · **鏡頭庫 lens** | R W | — |
| **IP 庫 · framework / cep / model_preference / ai_model** | R W | **—（完全不可見）** |
| **智能生成 · M-generator（生成 persona/問句）** | R W X | — |
| 分析 | R W | R（限自己） |
| **分析 · 解讀 interpretation** | R W（顧問核准） | R（限自己，只見核准後） |
| **資產庫 · 六視角 analysis_view** | R W | — |
| **IP 庫 · 解讀模板 interpretation_template** | R W | **—（完全不可見）** |
| 行動 · 告警 | R W | **—**（v1 鎖定） |
| 行動 · 優化任務 | R W X | — |
| 報告 | R W ＋派送 | R（限自己） |
| 帳務 | R W | — |
| intake 表單 | R（看進度） | W（只能填自己） |

> **IP 庫是護城河，對品牌方完全隱形**——他不該知道你用什麼框架／CEP／模型偏好生成研究。這是「源點專屬」的硬邊界。

---

## 3. 測試設計審核 —— 品牌方的「核准」例外
- 對象：`status = pending_review` 的 `research_design`。
- 可做：`approve`（→ approved）／`reject`（退回 draft），可附意見。
- 不可做：改任何設計欄位。點頭／搖頭，不動手。

---

## 4. intake 表單 —— 唯讀前台唯一寫入口
- 只能填自己品牌的 `brand` 欄位，寫回 `brand`、更新 `completeness`。
- 不能碰別的品牌、其他實體、任何執行。
- 收資料兩路（源點後台編輯 + 品牌方 intake）寫的是同一個 `brand`。

---

## 5. god-client 總則
- 源點介面 = 單一 god-client，全 view + 全動作。
- 品牌方介面 = 同一份 STATE 的受限投影（role gate + RLS），不是另一套程式。
- 多一個角色 = 多一層投影規則，不是多一份程式碼。
