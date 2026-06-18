// M-research  ·  擁有 rd（research_design）
// ---------------------------------------------------------------
// walking skeleton 這一刀：把 brand + template 併成 1 個 rd 物件，
// 先不做四步 wizard。M-research 永遠唯讀資產層（匯入不重填，modules §1）。
// 形狀對齊 schema §3 research_design。
// ---------------------------------------------------------------

import { commit } from '../../state/store.js';

// 建 RD（owner：只 commit state.rd）
export function buildResearchDesign(brand, template) {
  const rd = {
    rd_id: 'rd_skeleton',
    brand_id: brand.brand_id,
    template_id: template.template_id,
    lens_id: template.lens_id,
    industry_scan_id: null,         // 骨架不做產業掃描，留接口
    targets: null,                  // 目標推導屬 industry_scan，骨架略
    markets: [brand.market],
    models: template.models.slice(), // 骨架 = ['gpt']
    repeat: template.repeat,
    schedule: template.schedule,
    competitors_in: brand.competitors.map((c) => c.name),
    personas: template.persona_scope.slice(),
    facets: template.facet_scope.slice(),
    questions: template.questions.slice(), // 骨架把問句帶進 rd 供執行層讀
    status: 'approved',             // 骨架直接核可，跳過 pending_review
    approved_by: 'god',
  };

  // R3 便宜鉤子：探測矩陣筆數可見（核准前先讓數字露出，之後接成本預估閘門）
  // 矩陣 = personas × models × 問句 × repeat（= M-execution 實際 fan-out 的維度）
  rd.matrix_size = rd.personas.length * rd.models.length * rd.questions.length * rd.repeat;

  commit('buildResearchDesign', (s) => ({ ...s, rd }));
  return rd;
}
