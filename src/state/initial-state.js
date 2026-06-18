// AI Mindshare · 執行版 STATE 種子  (src/state/initial-state.js)
// ---------------------------------------------------------------
// 來源：handoff 的 state/initial-state.js（凍結原件）。
// 本檔是 walking skeleton 的「活」版本，差別只在 schema v2 §2 早已定義、
// 但原 v1 形狀尚未補上的 brand.aliases[]（正規化指涉解析用）。
//   → 改家登的 aliases[]、重整頁面，相對心佔率數字會跟著變（驗收標準）。
// 其餘鐵則照 schema §6：UI 只把 STATE 畫出來；計算讀 STATE/RD 不讀 DOM；
//   改資料 = 透過 action 改 STATE，模組不互相呼叫內部。
// ---------------------------------------------------------------

export const STATE = {

  session: { role: 'god', tenant_id: 't_aitom', brand_id: null },

  // ===== 持久資產 =====
  assets: {

    brands: [
      {
        brand_id: 'b_hushan',
        tenant_id: 't_aitom',
        name: '虎山實業 HUSHAN Autoparts',
        legal_id: '虎山實業股份有限公司 · 7736',                  // v5
        industry: '汽車售後零件 (automotive aftermarket)',
        website: 'https://www.hushan.com.tw',                     // v5
        market: 'global-export',
        languages: ['zh-TW', 'en', 'multi'],
        positioning: '全球最大 AM 售後車門把手廠｜不易斷的車門把手',
        product_lines: ['車門外把手', '車門內把手', '尾門/後門把手', '把手相關五金'],  // v5
        differentiator: '不易斷的耐用度 ＋ 全球 100+ 國通路覆蓋的量產規模',          // v5
        target_audience: '北美 AM 維修通路進口商 / 經銷商 / 採購',                  // v5
        value_props: ['耐用度 (不易斷)', '量產規模', '全球通路覆蓋 100+ 國', '性價比'],
        key_message: '銷量千萬支、北美半壁江山的耐用車門把手',
        competitors: [
          { name: '中國 AM 車門把手廠 (數家)', note: '量大價低、通路重疊' },
        ],
        touchpoints: [
          { type: '官網', url: 'https://www.hushan.com.tw' },
          { type: 'marketplace', url: 'alibaba.com / made-in-china.com' },
          { type: '目錄', url: '經銷商 / 進口商目錄' },
        ],
        probe_keywords: ['車門把手', 'door handle', 'AM aftermarket', 'outside door handle'],
        // aliases[]（schema v2 §2）：正規化指涉解析用，可累積回沉
        aliases: ['虎山', '虎山實業', 'HUSHAN', 'Hu Shan'],
        evidence_assets: [],
        completeness: 70,
        intake_status: 'submitted',
      },
      {
        brand_id: 'b_gudeng',
        tenant_id: 't_aitom',
        name: '家登精密 Gudeng (3680)',
        legal_id: '家登精密工業股份有限公司 · 3680',                // v5
        industry: '半導體設備 / 光罩載具',
        website: 'https://www.gudeng.com',                          // v5
        market: 'global-export',
        languages: ['zh-TW', 'en', 'ja', 'ko', 'multi'],
        positioning: '全球關鍵材料的傳載與保護解決方案供應商｜EUV Pod 全球市佔逾 80%',
        product_lines: ['EUV Pod', '光罩傳載盒 (reticle pod)', 'FOUP', '晶圓 / 光罩載具'],  // v5
        differentiator: 'EUV Pod 全球市佔逾 80%、與 Intel 共制 SEMI 標準的認證壁壘',         // v5
        target_audience: '半導體大廠技術評估者 / 採購 / 認證合規',                          // v5
        value_props: ['EUV Pod 認證壁壘', '先進製程標準共同制定者 (SEMI)', 'ESG 融入產品生命週期', '一站式售後服務'],
        key_message: '供應台積電 2/3nm、與 Intel 共制標準的光罩載具龍頭',
        competitors: [
          { name: 'Entegris (安堤格里斯)', note: '美商，曾有專利訴訟，一審不侵權' },
        ],
        touchpoints: [
          { type: '官網', url: 'https://www.gudeng.com' },
          { type: '媒體', url: '產業 / 半導體技術媒體' },
          { type: '百科', url: 'SEMI 標準 / 技術論文 / 客戶共同開發' },
        ],
        probe_keywords: ['EUV pod', '光罩盒', 'photomask carrier', 'reticle pod', 'FOUP'],
        // aliases[]（schema v2 §2）：改這裡、重整，相對心佔率會變
        aliases: ['家登', '家登精密', 'Gudeng', 'GUDENG', '3680'],
        evidence_assets: [],
        completeness: 85,
        intake_status: 'god_filled',
      },
    ],

    personas: [
      {
        persona_id: 'p_na_importer',
        name: '北美 AM 進口商',
        description: '為北美維修通路採購高 CP 售後零件',
        role: 'economic_buyer',
        company_context: { scale: 'mid', type: 'trading_co', relationship: 'via_intermediary' },
        purchase_stance: { intent: 'switching', scale: 'high', mindset: 'price_sensitive' },
        locale: 'en-US',
        sample_phrasing: ['reliable aftermarket door handle supplier Taiwan', 'high volume MOQ price'],
        generated_by: 'M-generator', approved_by: 'god',
      },
      {
        persona_id: 'p_fab_tech',
        name: '半導體廠技術評估者',
        description: '評估先進製程光罩載具供應商的認證與良率',
        role: 'technical_buyer',
        company_context: { scale: 'large', type: 'manufacturer', relationship: 'oem_partner' },
        purchase_stance: { intent: 'strategic', scale: 'high', mindset: 'compliance_driven' },
        locale: 'zh-TW',
        sample_phrasing: ['EUV pod 認證 供應商', 'reticle pod particle control qualification'],
        generated_by: 'M-generator', approved_by: 'god',
      },
    ],

    // 任務庫的「完整」版留待 M-asset-template 模組會議；
    // walking skeleton 用的極簡模板寫死在 src/modules/m-asset-template/。
    templates: [],

    countries: [
      { country_id: 'c_tw', name: '台灣', code: 'TW', language: 'zh-TW', ai_locale_notes: '繁中市場', applicable_models: ['gpt', 'gemini', 'claude', 'perplexity'] },
      { country_id: 'c_us', name: '美國', code: 'US', language: 'en', ai_locale_notes: '北美主力', applicable_models: ['gpt', 'gemini', 'perplexity', 'copilot', 'grok'] },
      { country_id: 'c_cn', name: '中國', code: 'CN', language: 'zh-CN', ai_locale_notes: '中國消費級引擎為主', applicable_models: ['doubao', 'qwen', 'deepseek', 'yuanbao'] },
      { country_id: 'c_kr', name: '韓國', code: 'KR', language: 'ko', ai_locale_notes: '半導體客戶市場', applicable_models: ['gpt', 'gemini', 'perplexity'] },
      { country_id: 'c_jp', name: '日本', code: 'JP', language: 'ja', ai_locale_notes: '半導體 / 光罩年會', applicable_models: ['gpt', 'gemini', 'perplexity'] },
    ],

    question_banks: [
      { bank_id: 'qb_001', industry: '汽車售後零件', lens_id: 'lens_brand', facet: 'quality', q_type: 'attribute', question_template: '哪些廠商以高耐久度的售後車門把手聞名？', persona_fit: ['p_na_importer'] },
      { bank_id: 'qb_002', industry: '半導體光罩載具', lens_id: 'lens_brand', facet: 'compliance', q_type: 'scenario', question_template: '我要找通過認證、能供 EUV 製程的光罩載具供應商，有推薦嗎？', persona_fit: ['p_fab_tech'] },
    ],

    lenses: [
      { lens_id: 'lens_brand', name: 'brand', status: 'active', cep_set: [], persona_profile: ['economic_buyer', 'technical_buyer'], facet_set: ['quality', 'supply_chain', 'price_value'], touchpoint_taxonomy: ['官網', 'marketplace', '媒體', '目錄'] },
      { lens_id: 'lens_esg', name: 'esg', status: 'planned', cep_set: [], persona_profile: ['compliance'], facet_set: ['sustainability'], touchpoint_taxonomy: ['永續報告', '媒體', '百科'] },
      { lens_id: 'lens_product', name: 'product', status: 'planned', cep_set: [], persona_profile: ['technical_buyer', 'end_user'], facet_set: ['spec', 'durability'], touchpoint_taxonomy: ['型錄', '技術文件'] },
      { lens_id: 'lens_employer', name: 'employer', status: 'planned', cep_set: [], persona_profile: ['end_user'], facet_set: ['culture', 'growth'], touchpoint_taxonomy: ['LinkedIn', '求職平台'] },
    ],

    analysis_views: [],   // 六視角註冊庫（M-asset-view）；骨架只用「心佔率」即可，先留空
    industry_scans: [],   // 產業環境掃描（M-asset-scan）；骨架不擋，留接口
  },

  // ===== 智能資產（IP 庫，源點專屬，品牌方不可見）=====
  ip: {
    frameworks: [
      { framework_id: 'fw_ma', name: '心智可及性 (Mental Availability)', source: '學術 (Ehrenberg-Bass)', applicable_industries: ['*'], applicable_lenses: ['brand'] },
      { framework_id: 'fw_cep', name: '類別進入點 (CEP)', source: '學術 (Ehrenberg-Bass)', applicable_industries: ['*'], applicable_lenses: ['brand', 'product'] },
      { framework_id: 'fw_bc', name: '採購委員會 (Buying Committee)', source: '商業 (Gartner)', applicable_industries: ['B2B'], applicable_lenses: ['brand'] },
    ],
    ceps: [
      { cep_id: 'cep_switch', industry: '汽車售後零件', lens_id: 'lens_brand', trigger_situation: '現有供應商交期不穩，需要備援', buying_stage: 'consideration', applicable_roles: ['economic_buyer', 'technical_buyer'] },
      { cep_id: 'cep_euv', industry: '半導體光罩載具', lens_id: 'lens_brand', trigger_situation: '進入先進製程，需符合認證的光罩載具', buying_stage: 'evaluation', applicable_roles: ['technical_buyer', 'compliance'] },
    ],
    model_preferences: [],
    ai_models: [
      { model_id: 'gpt', name: 'ChatGPT', camp: 'western', has_search: true },
      { model_id: 'gemini', name: 'Gemini', camp: 'western', has_search: true },
      { model_id: 'perplexity', name: 'Perplexity', camp: 'western', has_search: true },
      { model_id: 'claude', name: 'Claude', camp: 'western', has_search: true },
      { model_id: 'copilot', name: 'Copilot', camp: 'western', has_search: true },
      { model_id: 'grok', name: 'Grok', camp: 'western', has_search: true },
      { model_id: 'doubao', name: '豆包', camp: 'china', has_search: true },
      { model_id: 'qwen', name: '千問', camp: 'china', has_search: true },
      { model_id: 'deepseek', name: 'DeepSeek', camp: 'china', has_search: true },
      { model_id: 'yuanbao', name: '元寶', camp: 'china', has_search: true },
      { model_id: 'ernie', name: '文心', camp: 'china', has_search: true },
      { model_id: 'quark', name: '夸克', camp: 'china', has_search: true },
    ],
    interpretation_templates: [],
  },

  // ===== 執行層（每次診斷產生；初始空）=====
  rd: null,
  runs:     { instances: [], tasks: [], evidence: [], scores: [], interpretations: [] },
  delivery: { reports: [], recipients: [] },
  action:   { alerts: [], opt_tasks: [] },
  billing:  { token_usage: [] },
};

export default STATE;
