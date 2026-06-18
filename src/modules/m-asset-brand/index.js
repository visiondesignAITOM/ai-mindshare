// M-asset-brand  ·  擁有 assets.brands（範本模組 · modules §4）
// ---------------------------------------------------------------
// 「做完整」這一刀：品牌庫 + 編輯（god）+ intake（品牌方）。
// 其餘模組照本模組的形狀複製，所以這裡把模式立乾淨：
//   · owner 唯一：所有 action 只 commit assets.brands，別的 slice 一律不碰。
//   · 權限在 action 層硬擋（permissions §2/§4），不只靠 UI 藏。
//   · RLS：品牌方只看得到 / 改得動自己的 brand_id（permissions §1）。
//   · 計算讀 STATE，不讀 DOM；改資料只透過 action（schema §6）。
// ---------------------------------------------------------------

import { getState, commit } from '../../state/store.js';

// —— 欄位定義（唯一真相，表單與 completeness 都讀這份）——————————————
// kind：scalar 純值｜list 字串陣列｜pairs 物件陣列（{a,b} 兩欄）
// intake：品牌方 intake 可否填（permissions §4：只能填自己品牌的描述性欄位）
export const BRAND_FIELDS = [
  { key: 'name',            label: '品牌名稱',     kind: 'scalar', intake: false, core: true },
  { key: 'legal_id',        label: '法人/統一編號', kind: 'scalar', intake: true,  core: false },  // v5 身分欄，非探測
  { key: 'industry',        label: '產業',         kind: 'scalar', intake: true,  core: true },
  { key: 'website',         label: '官方網站',     kind: 'scalar', intake: true,  core: true },     // v5
  { key: 'market',          label: '市場',         kind: 'scalar', intake: true,  core: true },
  { key: 'languages',       label: '語言',         kind: 'list',   intake: true,  core: true },
  { key: 'positioning',     label: '一句話定位',   kind: 'scalar', intake: true,  core: true },
  { key: 'product_lines',   label: '產品/服務線',  kind: 'list',   intake: true,  core: true },     // v5
  { key: 'differentiator',  label: '核心差異',     kind: 'scalar', intake: true,  core: true },     // v5
  { key: 'target_audience', label: '目標客群',     kind: 'scalar', intake: true,  core: true },     // v5
  { key: 'value_props',     label: '價值主張',     kind: 'list',   intake: true,  core: true },
  { key: 'key_message',     label: '關鍵訊息',     kind: 'scalar', intake: true,  core: true },
  { key: 'competitors',     label: '競品',         kind: 'pairs',  intake: true,  core: true, cols: ['name', 'note'] },
  { key: 'touchpoints',     label: '接觸點',       kind: 'pairs',  intake: true,  core: false, cols: ['type', 'url'] },
  { key: 'probe_keywords',  label: '探測關鍵字',   kind: 'list',   intake: true,  core: true },
  { key: 'aliases',         label: '別名表',       kind: 'list',   intake: true,  core: true },
];

const CORE_KEYS = BRAND_FIELDS.filter((f) => f.core).map((f) => f.key);

// —— completeness：核心欄位填了幾成（計算讀 STATE，不讀 DOM）——————————
export function computeCompleteness(brand) {
  const filled = CORE_KEYS.filter((k) => {
    const v = brand[k];
    if (Array.isArray(v)) return v.length > 0;
    return v != null && String(v).trim() !== '';
  }).length;
  return Math.round((filled / CORE_KEYS.length) * 100);
}

// —— 選擇器（含 RLS 投影：品牌方只見自己）—————————————————————————
export function listBrands(session = getState().session) {
  const all = getState().assets.brands;
  if (session.role === 'brand') return all.filter((b) => b.brand_id === session.brand_id);
  return all;
}

export function getBrand(brandId) {
  return getState().assets.brands.find((b) => b.brand_id === brandId) || null;
}

// —— 內部：以 patch 更新一筆 brand 並重算 completeness（owner 寫入點）——————
function writeBrand(label, brandId, patch, extra = {}) {
  commit(label, (s) => ({
    ...s,
    assets: {
      ...s.assets,
      brands: s.assets.brands.map((b) => {
        if (b.brand_id !== brandId) return b;
        const next = { ...b, ...patch, ...extra };
        next.completeness = computeCompleteness(next);
        return next;
      }),
    },
  }));
}

// —— 動作 1：god 新增品牌（permissions：品牌庫 god R/W）——————————————
export function addBrand(session = getState().session) {
  if (session.role !== 'god') throw new Error('權限不足：只有源點可新增品牌');
  const id = `b_${Date.now().toString(36)}`;
  const blank = {
    brand_id: id, tenant_id: session.tenant_id,
    name: '（未命名品牌）', industry: '', market: '', languages: [],
    positioning: '', value_props: [], key_message: '',
    competitors: [], touchpoints: [], probe_keywords: [], aliases: [],
    evidence_assets: [], completeness: 0, intake_status: 'draft',
  };
  commit('addBrand', (s) => ({
    ...s,
    assets: { ...s.assets, brands: [...s.assets.brands, blank] },
  }));
  return id;
}

// —— 動作 2：god 編輯（可改全部欄位，permissions §2 品牌檔案 god R/W）————
export function updateBrand(brandId, patch, session = getState().session) {
  if (session.role !== 'god') throw new Error('權限不足：品牌方請走 intake');
  // 守住 identity 不被亂改
  const { brand_id, tenant_id, ...safe } = patch;
  writeBrand('updateBrand', brandId, safe);
}

// —— 動作 3：品牌方 intake（permissions §4：只能填自己品牌的描述性欄位）——
const INTAKE_KEYS = BRAND_FIELDS.filter((f) => f.intake).map((f) => f.key);

export function submitIntake(brandId, patch, session = getState().session) {
  // RLS 硬隔離：只能填自己綁定的 brand_id（permissions §1）
  if (session.role === 'brand' && session.brand_id !== brandId) {
    throw new Error('權限不足：品牌方只能填自己的 intake');
  }
  // 白名單：非 intake 欄位一律丟掉（identity / 狀態欄不可由 intake 改）
  const safe = {};
  for (const k of INTAKE_KEYS) if (k in patch) safe[k] = patch[k];
  writeBrand('submitIntake', brandId, safe, { intake_status: 'submitted' });
}
