// M-shell（入口）·  路由 + role-gate + 把各 owner 模組的 view 投影到畫面
// ---------------------------------------------------------------
// shell 只編排與投影；資料/計算都在各 owner 模組裡。
// 兩個 view：
//   · brands    → M-asset-brand（廠商資料：一覽 → 詳情，master-detail）
//   · diagnosis → walking skeleton 那條路徑（god 專屬）
// 詳情模式依角色投影：god → 全欄編輯；品牌方 → intake 受限（interaction §3）。
// ---------------------------------------------------------------

import { getState, subscribe } from './state/store.js';
import { setSession, canSee } from './modules/m-shell/index.js';

import {
  listBrands, getBrand, addBrand, updateBrand, submitIntake,
} from './modules/m-asset-brand/index.js';
import {
  renderBrandLibrary, renderBrandDetail, renderBrandCard, collectPatch,
} from './modules/m-asset-brand/views.js';

import { getSkeletonTemplate } from './modules/m-asset-template/index.js';
import { buildResearchDesign } from './modules/m-research/index.js';
import { runDiagnosis } from './modules/m-execution/index.js';
import { runAnalysis } from './modules/m-analysis/index.js';
import { renderScoreCard } from './modules/m-monitor/index.js';

const FOCAL_BRAND = 'b_gudeng';

// —— shell 本地狀態（路由 / 開啟中的詳情）：ephemeral，不進 STATE ——————
const ui = { view: 'brands', detailBrand: null };
let diagnosing = false;

// 詳情模式由角色投影決定（不另存）
const detailMode = (session) => (session.role === 'god' ? 'god' : 'intake');

// —— 診斷骨架：對焦點品牌跑整條路徑，結果落 STATE.runs ——————————————
async function runPipeline() {
  diagnosing = true;
  const brand = getBrand(FOCAL_BRAND);
  const rd = buildResearchDesign(brand, getSkeletonTemplate());
  const run = await runDiagnosis(rd);
  runAnalysis(run, rd);
  diagnosing = false;
  render();
}

function latestScore(brandId) {
  const scores = getState().runs.scores.filter((s) => s.brand_id === brandId);
  return scores[scores.length - 1] || null;
}

// —— 渲染 —————————————————————————————————————————————
function navHtml(session) {
  const tabs = [['brands', '廠商資料'], ['diagnosis', '診斷']]
    .filter(([v]) => canSee(v, session.role))
    .map(([v, label]) => `<button class="navlink ${ui.view === v ? 'on' : ''}" data-view="${v}">${label}</button>`)
    .join('');
  const roleSw = `
    <span class="rolesw">
      <button class="navlink ${session.role === 'god' ? 'on' : ''}" data-role="god">源點 god</button>
      <button class="navlink ${session.role === 'brand' ? 'on' : ''}" data-role="brand">品牌方（家登）</button>
    </span>`;
  return `${tabs}<span class="spacer"></span>${roleSw}`;
}

function viewHtml(session) {
  if (ui.view === 'brands') {
    // 詳情優先（一覽 → 詳情 master-detail）
    if (ui.detailBrand) {
      const brand = getBrand(ui.detailBrand);
      if (brand) return renderBrandDetail(brand, detailMode(session));
      ui.detailBrand = null;
    }
    return renderBrandLibrary(listBrands(session), session);
  }
  if (ui.view === 'diagnosis') {
    const brand = getBrand(FOCAL_BRAND);
    const score = latestScore(FOCAL_BRAND);
    if (!score && !diagnosing) { runPipeline(); return '<div class="card muted">診斷中…</div>'; }
    return renderBrandCard(brand) + (score
      ? renderScoreCard(score, brand)
      : '<div class="card muted">診斷中…</div>')
      + '<div class="actions"><button class="btn" data-act="diagnose">重新診斷</button></div>';
  }
  return '';
}

function render() {
  const session = getState().session;
  if (!canSee(ui.view, session.role)) ui.view = 'brands'; // role-gate 失格 → 回廠商資料
  document.getElementById('nav').innerHTML = navHtml(session);
  document.getElementById('view').innerHTML = viewHtml(session);
}

// —— 事件委派（所有寫入都走 owner 模組的 action）——————————————
function onClick(e) {
  const t = e.target.closest('[data-view],[data-role],[data-act]');
  if (!t) return;
  const session = getState().session;

  if (t.dataset.view) { ui.view = t.dataset.view; ui.detailBrand = null; render(); return; }

  if (t.dataset.role) {
    ui.detailBrand = null;
    if (t.dataset.role === 'brand') setSession({ role: 'brand', brand_id: FOCAL_BRAND });
    else setSession({ role: 'god', brand_id: null });
    return; // setSession 的 commit 會觸發 subscribe → render
  }

  const act = t.dataset.act;
  if (act === 'open') { ui.detailBrand = t.dataset.brand; render(); return; }
  if (act === 'add') { ui.detailBrand = addBrand(session); render(); return; }
  if (act === 'back') { ui.detailBrand = null; render(); return; }
  if (act === 'genIntake') {
    // 殼層級互動：之後接「生成品牌方填寫連結/表單」（interaction §3、AI-assist）。骨架先佔位。
    alert('（殼層佔位）之後在此生成品牌方 intake 填寫表單／連結。現可用上方「品牌方（家登）」切換預覽 intake 模式。');
    return;
  }
  if (act === 'save') {
    const form = t.closest('form');
    const brandId = form.dataset.brand;
    const patch = collectPatch(form);
    try {
      if (form.dataset.mode === 'god') updateBrand(brandId, patch, session);
      else submitIntake(brandId, patch, session);
      // 留在詳情，commit 觸發 render 顯示更新後的完整度
    } catch (err) { alert(err.message); }
    return;
  }
  if (act === 'diagnose') { runPipeline(); return; }
}

function boot() {
  document.getElementById('app').addEventListener('click', onClick);
  subscribe(() => render()); // STATE 變 → 重畫（UI 只把 STATE 畫出來）
  render();
}

document.addEventListener('DOMContentLoaded', boot);
