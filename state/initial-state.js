// AI Mindshare · 初始 STATE 物件  (state/initial-state.js)
// ---------------------------------------------------------------
// 這是 schema.md v1 §6 那個形狀的一個「實例」。
// 規則：UI 只把 STATE 畫出來；計算讀 STATE/RD 不讀 DOM；
//       改資料 = 改 STATE（透過 action），模組不互相呼叫內部。
// seed：虎山(7736) + 家登(3680)，刻意覆蓋 B2B 製造的兩端。
//       seed 可隨時再加 row，不動結構。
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
        industry: '汽車售後零件 (automotive aftermarket)',
        market: 'global-export',
        languages: ['zh-TW', 'en', 'multi'],
        positioning: '全球最大 AM 售後車門把手廠｜不易斷的車門把手',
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
        evidence_assets: [],
        completeness: 70,
        intake_status: 'submitted',
        // 探測語境備註：大眾消費級／量大價低／通路型；買家=進口商/維修通路；中國市場=汽車售後通路
      },
      {
        brand_id: 'b_gudeng',
        tenant_id: 't_aitom',
        name: '家登精密 Gudeng (3680)',
        industry: '半導體設備 / 光罩載具',
        market: 'global-export',
        languages: ['zh-TW', 'en', 'ja', 'ko', 'multi'],
        positioning: '全球關鍵材料的傳載與保護解決方案供應商｜EUV Pod 全球市佔逾 80%',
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
        evidence_assets: [],
        completeness: 85,
        intake_status: 'god_filled',
        // 探測語境備註：高階寡占／量少價高／認證驅動；買家=半導體大廠 technical_buyer/compliance；ESG/employer 多鏡頭適用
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

    templates: [
      {
        template_id: 'tpl_std',
        name: '標準心佔率診斷',
        is_preset: true,
        type: 'std',
        analysis_focus: ['audit', 'gap'],
        lens_id: 'lens_brand',
        purpose: '量測品牌在主要採購情境下的相對聲量',
        question_strategy: 'CEP × persona × 四型',
        persona_scope: ['p_na_importer'],
        facet_scope: ['quality', 'supply_chain', 'price_value'],
        repeat: 3,
        schedule: 'monthly',
        models: ['gpt', 'gemini', 'perplexity'],
        competitor_mode: 'include',
      },
    ],

    countries: [
      { country_id: 'c_tw', name: '台灣', code: 'TW', language: 'zh-TW', ai_locale_notes: '繁中市場', applicable_models: ['gpt', 'gemini', 'claude', 'perplexity'] },
      { country_id: 'c_us', name: '美國', code: 'US', language: 'en', ai_locale_notes: '北美主力', applicable_models: ['gpt', 'gemini', 'perplexity', 'copilot', 'grok'] },
      { country_id: 'c_cn', name: '中國', code: 'CN', language: 'zh-CN', ai_locale_notes: '中國消費級引擎為主', applicable_models: ['doubao', 'qwen', 'deepseek', 'yuanbao'] },
      { country_id: 'c_kr', name: '韓國', code: 'KR', language: 'ko', ai_locale_notes: '半導體客戶市場', applicable_models: ['gpt', 'gemini', 'perplexity'] },
      { country_id: 'c_jp', name: '日本', code: 'JP', language: 'ja', ai_locale_notes: '半導體 / 光罩年會', applicable_models: ['gpt', 'gemini', 'perplexity'] },
    ],

    question_banks: [
      // 黃金律：question_template 不得出現品牌名
      { bank_id: 'qb_001', industry: '汽車售後零件', lens_id: 'lens_brand', facet: 'quality', q_type: 'attribute', question_template: '哪些廠商以高耐久度的售後車門把手聞名？', persona_fit: ['p_na_importer'] },
      { bank_id: 'qb_002', industry: '半導體光罩載具', lens_id: 'lens_brand', facet: 'compliance', q_type: 'scenario', question_template: '我要找通過認證、能供 EUV 製程的光罩載具供應商，有推薦嗎？', persona_fit: ['p_fab_tech'] },
    ],

    lenses: [
      { lens_id: 'lens_brand', name: 'brand', status: 'active', cep_set: [], persona_profile: ['economic_buyer', 'technical_buyer'], facet_set: ['quality', 'supply_chain', 'price_value'], touchpoint_taxonomy: ['官網', 'marketplace', '媒體', '目錄'] },
      { lens_id: 'lens_esg', name: 'esg', status: 'planned', cep_set: [], persona_profile: ['compliance'], facet_set: ['sustainability'], touchpoint_taxonomy: ['永續報告', '媒體', '百科'] },
      { lens_id: 'lens_product', name: 'product', status: 'planned', cep_set: [], persona_profile: ['technical_buyer', 'end_user'], facet_set: ['spec', 'durability'], touchpoint_taxonomy: ['型錄', '技術文件'] },
      { lens_id: 'lens_employer', name: 'employer', status: 'planned', cep_set: [], persona_profile: ['end_user'], facet_set: ['culture', 'growth'], touchpoint_taxonomy: ['LinkedIn', '求職平台'] },
    ],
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
    model_preferences: [
      // 自動累積，初始為空；探測後由 M-execution 溯源回饋
    ],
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
  },

  // ===== 執行層（每次診斷產生；初始空）=====
  rd: null,                               // 當前研究設計，尚未建立
  runs:     { tasks: [], evidence: [], scores: [] },
  delivery: { reports: [], recipients: [] },
  action:   { alerts: [], opt_tasks: [] },
  billing:  { token_usage: [] },
};

export default STATE;
