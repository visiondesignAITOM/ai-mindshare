// M-asset-brand · views（品牌庫 / 編輯 / intake / 唯讀卡）
// ---------------------------------------------------------------
// view 只把 STATE 畫出來、把表單收回成 patch；寫入一律走 index.js 的 action。
// 同一份 STATE、兩種投影：god = 全欄可編；品牌方 intake = 只描述性欄位可編。
// ---------------------------------------------------------------

import { BRAND_FIELDS } from './index.js';

function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

// —— 儲存值 → 輸入框字串 —————————————————————————————
function toInputValue(field, brand) {
  const v = brand[field.key];
  if (field.kind === 'scalar') return v ?? '';
  if (field.kind === 'list') return (v || []).join('\n');
  if (field.kind === 'pairs') return (v || []).map((o) => field.cols.map((c) => o[c] ?? '').join(' | ')).join('\n');
  return '';
}

// —— 輸入框字串 → 儲存值（收表單時用）——————————————————
function fromInputValue(field, raw) {
  if (field.kind === 'scalar') return raw.trim();
  if (field.kind === 'list') return raw.split('\n').map((s) => s.trim()).filter(Boolean);
  if (field.kind === 'pairs') {
    return raw.split('\n').map((s) => s.trim()).filter(Boolean).map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      const o = {};
      field.cols.forEach((c, i) => { o[c] = parts[i] || ''; });
      return o;
    });
  }
  return raw;
}

// —— 單一欄位（editable 決定可編或唯讀投影）——————————————
function renderField(field, brand, editable) {
  const val = toInputValue(field, brand);
  const hint = field.kind === 'pairs' ? `（每行一筆：${field.cols.join(' | ')}）`
    : field.kind === 'list' ? '（每行一項）' : '';
  if (!editable) {
    return `<label class="field ro"><span class="fl">${field.label}</span>
      <div class="rovalue">${esc(val) || '<span class="muted">—</span>'}</div></label>`;
  }
  const input = field.kind === 'scalar'
    ? `<input type="text" data-field="${field.key}" value="${esc(val)}">`
    : `<textarea data-field="${field.key}" rows="${field.kind === 'pairs' ? 3 : 2}">${esc(val)}</textarea>`;
  return `<label class="field"><span class="fl">${field.label}<em class="hint">${hint}</em></span>${input}</label>`;
}

// —— 表單（mode：'god' 全欄可編｜'intake' 只 intake 欄位可編）————
export function renderBrandForm(brand, mode) {
  const fields = BRAND_FIELDS.map((f) => {
    const editable = mode === 'god' ? true : f.intake;
    return renderField(f, brand, editable);
  }).join('');
  const title = mode === 'god' ? '編輯品牌（源點）' : '填寫品牌資料（intake）';
  const note = mode === 'intake'
    ? '<p class="muted note">品牌方只能填自己品牌的描述性欄位；身分與狀態欄不可改（permissions §4）。</p>'
    : '<p class="muted note">源點可編全部欄位（permissions §2 品牌檔案 god R/W）。</p>';
  return `
    <form class="brand-form card" data-brand="${brand.brand_id}" data-mode="${mode}">
      <div class="kicker">M-asset-brand · ${mode}</div>
      <h2>${title}</h2>
      ${note}
      <div class="fields">${fields}</div>
      <div class="form-actions">
        <button type="button" class="rerun" data-act="save">${mode === 'god' ? '儲存' : '送出 intake'}</button>
        <button type="button" class="ghost" data-act="cancel">取消</button>
        <span class="completeness">完整度 ${brand.completeness}%</span>
      </div>
    </form>`;
}

// —— 從表單 DOM 收回 patch（給 shell 呼叫 action）————————————
export function collectPatch(formEl) {
  const mode = formEl.dataset.mode;
  const patch = {};
  for (const f of BRAND_FIELDS) {
    const editable = mode === 'god' ? true : f.intake;
    if (!editable) continue;
    const el = formEl.querySelector(`[data-field="${f.key}"]`);
    if (el) patch[f.key] = fromInputValue(f, el.value);
  }
  return patch;
}

// —— 品牌庫列表（RLS 投影後的 brands）——————————————————
function bar(pct) {
  return `<span class="bar"><span class="fill" style="width:${pct}%"></span></span>`;
}

export function renderBrandLibrary(brands, session) {
  const rows = brands.map((b) => `
    <tr data-brand="${b.brand_id}">
      <td><strong>${esc(b.name)}</strong><br><span class="muted">${esc(b.industry)}</span></td>
      <td>${bar(b.completeness)} <span class="mono">${b.completeness}%</span></td>
      <td><span class="chip">${esc(b.intake_status)}</span></td>
      <td class="row-acts">
        ${session.role === 'god' ? `<button class="link" data-act="edit" data-brand="${b.brand_id}">編輯</button>` : ''}
        ${(session.role === 'god' || session.brand_id === b.brand_id) ? `<button class="link" data-act="intake" data-brand="${b.brand_id}">intake</button>` : ''}
      </td>
    </tr>`).join('');

  const addBtn = session.role === 'god'
    ? '<button class="rerun" data-act="add">＋ 新增品牌</button>' : '';

  return `
    <section class="card">
      <div class="kicker">M-asset-brand · 品牌庫${session.role === 'brand' ? '（RLS：只見自己）' : ''}</div>
      <h2>品牌庫</h2>
      <table class="breakdown">
        <thead><tr><th>品牌</th><th>完整度</th><th>intake</th><th></th></tr></thead>
        <tbody>${rows || '<tr><td colspan="4" class="muted">無品牌</td></tr>'}</tbody>
      </table>
      <div class="form-actions">${addBtn}</div>
    </section>`;
}

// —— 唯讀品牌卡（診斷視角重用）————————————————————————
export function renderBrandCard(brand) {
  if (!brand) return '<div class="card muted">查無品牌</div>';
  const props = brand.value_props.map((v) => `<li>${esc(v)}</li>`).join('');
  const aliases = brand.aliases.map((a) => `<span class="chip">${esc(a)}</span>`).join('');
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
