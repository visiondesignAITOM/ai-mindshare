// M-asset-brand · views（廠商資料：一覽 → 詳情 · 殼層級別 · 灰階）
// ---------------------------------------------------------------
// 結構與互動基準：prototype/MindShare_UI殼層_v1.html 的 vendor 頁（唯讀參考，未遷移其碼）。
// 互動模式：依 contracts/interaction.md —— 資產編輯走「清單 → 詳情」master-detail，
//   流程裡不就地改持久資產；god 全欄、品牌方 intake 受限投影（permissions §2/§4）。
// 視覺：灰階殼層期，皮最後上（見 app.css 的色彩中性化覆蓋區）。
// 資料/寫入一律走 index.js 的 action；view 只把 STATE 畫出來、把表單收成 patch。
// ---------------------------------------------------------------

import { BRAND_FIELDS } from './index.js';

function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
function fieldDef(key) { return BRAND_FIELDS.find((f) => f.key === key); }

// 詳情頁的欄位分組（對齊殼層 vendor 的卡片分組）。競爭格局 god 專屬（對品牌方隱藏）。
const FIELD_GROUPS = [
  { title: '企業基本資料', keys: ['name', 'legal_id', 'industry', 'website', 'market', 'languages'] },
  { title: '品牌定位與產品', keys: ['positioning', 'product_lines', 'differentiator', 'target_audience', 'value_props', 'key_message'] },
  { title: '競爭格局', keys: ['competitors'], godOnly: true, hint: '源點分析 · 對品牌方隱藏' },
  { title: '數位接觸點', keys: ['touchpoints'], hint: 'AI 會從這些來源讀到你' },
  { title: '探測種子', keys: ['probe_keywords', 'aliases'], hint: '生成問句 / 正規化比對的種子' },
];

// —— 儲存值 ↔ 輸入框字串 ————————————————————————————
function toInputValue(field, brand) {
  const v = brand[field.key];
  if (field.kind === 'scalar') return v ?? '';
  if (field.kind === 'list') return (v || []).join('\n');
  if (field.kind === 'pairs') return (v || []).map((o) => field.cols.map((c) => o[c] ?? '').join(' | ')).join('\n');
  return '';
}
function fromInputValue(field, raw) {
  if (field.kind === 'scalar') return raw.trim();
  if (field.kind === 'list') return raw.split('\n').map((s) => s.trim()).filter(Boolean);
  if (field.kind === 'pairs') {
    return raw.split('\n').map((s) => s.trim()).filter(Boolean).map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      const o = {}; field.cols.forEach((c, i) => { o[c] = parts[i] || ''; }); return o;
    });
  }
  return raw;
}

function renderField(field, brand, editable) {
  const val = toInputValue(field, brand);
  const hint = field.kind === 'pairs' ? `每行一筆：${field.cols.join(' | ')}`
    : field.kind === 'list' ? '每行一項' : '';
  if (!editable) {
    return `<div class="field"><label>${field.label}</label>
      <div class="rovalue">${esc(val) || '<span class="muted">—</span>'}</div></div>`;
  }
  const input = field.kind === 'scalar'
    ? `<input class="pin" data-field="${field.key}" value="${esc(val)}">`
    : `<textarea class="pin" data-field="${field.key}" rows="${field.kind === 'pairs' ? 3 : 2}">${esc(val)}</textarea>`;
  return `<div class="field"><label>${field.label}${hint ? ` <span class="fhint">（${hint}）</span>` : ''}</label>${input}</div>`;
}

// 完整度條
function bar(pct) { return `<span class="vbar"><span class="vbar-fill" style="width:${pct}%"></span></span>`; }

// ========== 一覽（vendorList）==========
export function renderBrandLibrary(brands, session) {
  const isGod = session.role === 'god';
  const cards = brands.map((b) => `
    <button class="vl-card" data-act="open" data-brand="${b.brand_id}">
      <div class="vl-name">${esc(b.name)}</div>
      <div class="vl-ind muted">${esc(b.industry) || '—'}</div>
      <div class="vl-meta">${bar(b.completeness)} <span class="mono">${b.completeness}%</span>
        <span class="chip">${esc(b.intake_status)}</span></div>
    </button>`).join('');

  return `
    <section class="view-pad">
      <div class="vhead">
        <div>
          <div class="kicker">M-asset-brand · 廠商資料${isGod ? '' : '（品牌方 · RLS 只見自己）'}</div>
          <h1>廠商資料</h1>
          <p class="muted">所有品牌方的正式資料表。點任一張卡進入${isGod ? '編輯' : '填寫'}${isGod ? '，或新增廠商建檔' : ''}。</p>
        </div>
        ${isGod ? '<button class="btn" data-act="add">＋ 新增廠商</button>' : ''}
      </div>
      <div class="vl-grid">${cards || '<p class="muted">無廠商</p>'}</div>
    </section>`;
}

// ========== 詳情（vendorDetail）==========
// mode：'god'（全欄可編）｜'intake'（品牌方受限投影，競爭格局隱藏、身分欄唯讀）
export function renderBrandDetail(brand, mode) {
  const isGod = mode === 'god';

  const groups = FIELD_GROUPS
    .filter((g) => isGod || !g.godOnly)            // 競爭格局對品牌方隱藏（permissions / 殼層 vd_compCard）
    .map((g) => {
      const fields = g.keys.map((k) => {
        const f = fieldDef(k);
        const editable = isGod ? true : f.intake;   // 品牌方只可編 intake 欄位
        return renderField(f, brand, editable);
      }).join('');
      return `<div class="card"><div class="ct">${g.title}${g.hint ? ` <span class="cthint">${g.hint}</span>` : ''}</div>${fields}</div>`;
    }).join('');

  const actions = isGod
    ? `<button class="btn ghost" data-act="genIntake" data-brand="${brand.brand_id}">✦ 產生品牌方填寫表單</button>
       <button class="btn" data-act="save">儲存廠商資料</button>`
    : `<button class="btn" data-act="save">送出我的資料給源點 →</button>`;

  const banner = isGod ? ''
    : '<div class="pfbanner">品牌方填寫模式：只可填自己品牌的描述性欄位；身分欄與競爭格局不開放（permissions §4）。</div>';

  return `
    <form class="view-pad" data-brand="${brand.brand_id}" data-mode="${mode}">
      <div class="vd-back" data-act="back">← 返回廠商一覽</div>
      <div class="vhead">
        <div>
          <div class="kicker">M-asset-brand · ${isGod ? '源點編輯' : '品牌方 intake'}</div>
          <h1>廠商資料 · ${esc(brand.name)}</h1>
        </div>
        <div class="vd-actions">
          <span class="vd-comp">完整度 <b class="mono">${brand.completeness}%</b></span>
          ${actions}
        </div>
      </div>
      ${banner}
      <div class="vd-bar">${bar(brand.completeness)}</div>
      <div class="pf2">${groups}</div>
    </form>`;
}

// 從詳情表單收回 patch（god 收全部可編欄、intake 只收 intake 欄）
export function collectPatch(formEl) {
  const isGod = formEl.dataset.mode === 'god';
  const patch = {};
  for (const f of BRAND_FIELDS) {
    if (!(isGod || f.intake)) continue;
    const el = formEl.querySelector(`[data-field="${f.key}"]`);
    if (el) patch[f.key] = fromInputValue(f, el.value);
  }
  return patch;
}

// 唯讀品牌卡（診斷視角重用）
export function renderBrandCard(brand) {
  if (!brand) return '<div class="card muted">查無品牌</div>';
  const props = (brand.value_props || []).map((v) => `<li>${esc(v)}</li>`).join('');
  const aliases = (brand.aliases || []).map((a) => `<span class="chip">${esc(a)}</span>`).join('');
  return `
    <section class="card brand-card">
      <div class="kicker">M-asset-brand · 唯讀</div>
      <h2>${esc(brand.name)}</h2>
      <p class="muted">${esc(brand.industry)}　·　${esc(brand.market)}</p>
      <p class="positioning">${esc(brand.positioning)}</p>
      <ul class="props">${props}</ul>
      <div class="alias-row"><span class="label">別名表 aliases[]</span>${aliases}</div>
    </section>`;
}
