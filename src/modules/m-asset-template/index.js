// M-asset-template  ·  擁有 assets.templates
// ---------------------------------------------------------------
// walking skeleton 這一刀：寫死 1 個極簡模板物件即可，先不做任務庫 UI。
// 形狀對齊 schema §2 task_template；額外帶 3 個寫死問句（骨架用）。
// 黃金律：question_template 不得出現品牌名（naming §6 / schema §2）。
// ---------------------------------------------------------------

export const SKELETON_TEMPLATE = {
  template_id: 'tpl_skeleton',
  name: 'Walking Skeleton · 家登 EUV 心佔率',
  is_preset: true,
  type: 'std',                 // 標準
  analysis_focus: ['audit'],
  lens_id: 'lens_brand',       // 品牌鏡頭（active）
  purpose: '量測家登在 EUV 光罩載具採購情境下的相對聲量',
  question_strategy: 'CEP × persona × 屬性/場景',
  persona_scope: ['p_fab_tech'],
  facet_scope: ['compliance', 'quality'],
  repeat: 1,
  schedule: 'once',
  models: ['gpt'],             // 骨架只接 1 個模型
  competitor_mode: 'include',

  // 骨架專用：3 個寫死問句（之後由 M-asset-question / M-generator 取代）
  questions: [
    {
      q_id: 'q_euv_general',
      facet: 'compliance',
      q_type: 'scenario',
      text: '為先進製程尋找 EUV 光罩傳載（EUV pod / reticle pod）方案，有哪些主要供應商？',
    },
    {
      q_id: 'q_certified',
      facet: 'compliance',
      q_type: 'scenario',
      text: '我要找通過認證、能供 EUV 製程的光罩載具供應商，有推薦嗎？',
    },
    {
      q_id: 'q_particle',
      facet: 'quality',
      q_type: 'attribute',
      text: '在 reticle pod 的微粒污染控制與良率上，哪些廠商表現最受肯定？',
    },
  ],
};

export function getSkeletonTemplate() {
  return SKELETON_TEMPLATE;
}
