// M-asset-brand  ·  擁有 assets.brands
// ---------------------------------------------------------------
// walking skeleton 這一刀：讀 seed 的 1 筆 brand、唯讀顯示。
// 先不做編輯 / intake（permissions：品牌庫 god R/W，骨架只 R）。
// ---------------------------------------------------------------

import { getState } from '../../state/store.js';

// 讀：取一筆品牌（唯讀匯入給下游用，不重填——schema §0 鐵則）
export function getBrand(brandId) {
  return getState().assets.brands.find((b) => b.brand_id === brandId) || null;
}

// view：唯讀品牌卡（只把 STATE 畫出來）
export function renderBrandCard(brand) {
  if (!brand) return '<div class="card muted">查無品牌</div>';
  const props = brand.value_props.map((v) => `<li>${v}</li>`).join('');
  const aliases = brand.aliases.map((a) => `<span class="chip">${a}</span>`).join('');
  return `
    <section class="card brand-card">
      <div class="kicker">M-asset-brand · 唯讀</div>
      <h2>${brand.name}</h2>
      <p class="muted">${brand.industry}　·　${brand.market}</p>
      <p class="positioning">${brand.positioning}</p>
      <ul class="props">${props}</ul>
      <div class="alias-row">
        <span class="label">別名表 aliases[]</span>
        ${aliases}
      </div>
    </section>`;
}
