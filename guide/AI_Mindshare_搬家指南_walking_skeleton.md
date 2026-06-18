# AI Mindshare · Walking Skeleton 搬家指南

> 進 Claude Code 照著走的那張圖。核心原則：**先做一條最細、但從頭通到尾的路徑，
> 不要先把任何一個模組做完整。** 骨架活著，再長血肉。

---

## 0. 為什麼是 walking skeleton，不是「先做品牌庫」

最常見的搬家死法：進去就想把 `M-asset-brand` 做到完美，三週後還沒有任何東西會動，
不知道架構對不對、士氣崩。

**正解**：第一個目標不是「做完一個模組」，是「讓一條最小路徑從頭通到尾」——
每個沿途模組都先做**最薄的一刀**，先讓資料真的流過去、真的吐一個結果。

```
完整做法（錯）：M-asset-brand 100% → M-research 100% → … 三週看不到東西
骨架做法（對）：每個模組各做 5%，但 1 個品牌真的跑出 1 個分數顯示出來
```

---

## 1. 最小可跑路徑（第一個里程碑）

```
匯入 1 個品牌（家登 seed）
   → 套 1 個極簡模板（3 個問句、1 個 persona）
   → 呼叫 1 個模型（先只接 1 個，例如 gpt）
   → 收回 raw_answer
   → 正規化出 mentions[]（先只認 named，別名表比對即可）
   → 算出 1 個假分數（相對聲量，分母從 mentions 數）
   → 畫在畫面上（就那個三件套的① 數字）
```

**這條通了 = 骨架活著。** 它故意跳過：judge 效度、貼標完整、解讀、派工、多模型、多市場、排程。
那些是骨架活了之後一刀一刀加的肉。

---

## 2. 這條路徑碰哪些檔，各做多薄

| 步驟 | 模組 | 這一刀只要做到… |
|---|---|---|
| 匯入品牌 | `M-asset-brand` | 讀 seed 的 1 筆 brand 進 STATE，唯讀顯示。**先不做編輯/intake。** |
| 選模板 | `M-asset-template` | 寫死 1 個極簡模板物件即可。**先不做任務庫 UI。** |
| 建 RD | `M-research` | 把 brand + template 併成 1 個 rd 物件。**先不做四步 wizard。** |
| 呼叫模型 | `M-execution` | 接 1 個模型 API，跑 3 個問句，存 raw_answer。**先不做 fan-out/重試/排程。** |
| 正規化 | `M-analysis`（[1]站）| 用 `aliases[]` 比對出 named mentions。**先不做共指/implied。** |
| 算分 | `M-analysis`（[4]站）| `count(self)÷count(all)`。**先不做 judge/貼標完整。** |
| 顯示 | `M-monitor` | 畫出三件套的 ①（數字）。**先不做②③。** |

> 沿途每個模組都只開「自己那塊 STATE」+ 一個最薄的 view。**owner 唯一、只透過 STATE 溝通**——
> 這兩條鐵則從第一刀就守，後面才接得回去。

---

## 3. 驗收標準（骨架算不算活）

打開畫面，看到：**「家登，相對心佔率 XX%（基於 3 題 × 1 模型）」** 這一個真實算出來的數字。
- 數字是真的從 mentions 數出來的（不是寫死的）。
- 改 seed 裡家登的 `aliases[]`，數字會跟著變（證明資料真的流過正規化）。

達到這個，骨架就活了。接下來才開始加肉。

---

## 4. 交接包清單（搬什麼進去）

```
contracts/                    ← 脊椎，源頭，進去先讀
  tokens.css                  設計 token（v1）
  schema.md                   資料 schema（v2，含分析層）
  permissions.md              權限矩陣（v1）
  modules.md                  模組地圖（v1）
  naming.md                   命名慣例（v1）
state/
  initial-state.js            STATE 實例 + 虎山/家登 seed（v1 形狀，v2 新鍵進對應模組時補）
docs/decisions/               ← 決策紀錄（為什麼這樣設計）
  探測設計層 / 競品分析 / 分析層與哲學地基 /
  解讀站 / 六視角能力盤 / 正規化站 / 分析產出規格 / 需求現場的解碼機
prototype/
  AI_Mindshare_產品原型.html  現有單檔原型（參考用，逐步被模組取代）
```

**契約即真相**：進去後任何爭議，以 `contracts/` 為準；程式碼對齊契約，不是契約遷就程式碼。
改設計＝先改契約、版號 +1，再改碼。

---

## 5. repo 初始結構建議

```
ai-mindshare/
├─ contracts/        （上面那五份，唯讀心態：要動先升版）
├─ src/
│  ├─ state/         initial-state.js → 演化成真正的 store
│  ├─ modules/       M-shell / M-asset-brand / M-research / …（一模組一資料夾）
│  └─ styles/        import contracts/tokens.css，禁止寫死色碼
├─ docs/decisions/
└─ ...
```

第一個 PR = walking skeleton（§1 那條路徑）。之後每個 PR = 把某模組的某一刀加厚。

---

## 6. 骨架活了之後的順序（加肉順序）

```
1. 把 M-asset-brand 做完整（編輯 + intake）← modules.md 指定的範本模組
2. M-research 四步 wizard + 任務庫選套
3. M-execution 多模型 fan-out + 計量
4. M-analysis 補貼標 → judge 效度 → 解讀（②）
5. 派工（③ owner_dept）→ 三件套補齊②③
6. 會記憶（跨期對照）
```

每一步都對照 `contracts/`，長得一樣、接得回去。

---

## 7. 故意先不做（留路、別手癢）

- 溯源層（URL→接觸點分類法）、行動層細節 ← 下游，骨架用不到
- 中國引擎實接、多市場、多鏡頭（先只品牌鏡頭）
- 六視角①以外的五個（留 `analysis_view` 接口）
- n8n 排程、LINE 派送、Neo4j、HubSpot
- AI-to-AI、情報訂閱、資料授權 ← 全是格局，不是 P1

---

## 8. 一句話總結

**搬家不是把所有設計變成程式，是讓一條最小路徑先在程式裡活著。**
契約帶進去當源頭，walking skeleton 當第一個 PR，骨架活了再照契約一刀一刀加肉——
你就不會進去就卡，也不會走一步算一步。
