// AI Mindshare · 骨架回歸測試 + 契約守門
// ---------------------------------------------------------------
// 零依賴、純 node。跑法：node test/skeleton.test.mjs（或 npm test）。
// 守三件事：
//   A. walking skeleton 驗收標準（搬家指南 §3）：分數是真算的、改 aliases 會變。
//   B. M-asset-brand 範本模組不變式：owner 純淨、權限硬擋、RLS、intake 白名單。
//   C. 契約硬規則：黃金律（問句不得出現品牌名）+ 受控 enum（naming §6）。
// 任何一條破了 → 非零退出，CI/SessionStart 會擋下。
// ---------------------------------------------------------------

import { getState, resetState } from '../src/state/store.js';
import {
  listBrands, getBrand, addBrand, updateBrand, submitIntake, computeCompleteness,
} from '../src/modules/m-asset-brand/index.js';
import { setSession } from '../src/modules/m-shell/index.js';
import { getSkeletonTemplate } from '../src/modules/m-asset-template/index.js';
import { buildResearchDesign } from '../src/modules/m-research/index.js';
import { runDiagnosis, TASK_STATUS } from '../src/modules/m-execution/index.js';
import { runAnalysis } from '../src/modules/m-analysis/index.js';

// —— 迷你斷言器 —————————————————————————————————————
let pass = 0; const fails = [];
function ok(cond, msg) { if (cond) { pass++; } else { fails.push(msg); console.error('  ✗ ' + msg); } }
function throws(fn, msg) { try { fn(); fails.push(msg + '（應丟錯卻沒丟）'); console.error('  ✗ ' + msg); } catch { pass++; } }

// 跑一次完整骨架，回 score（每次先 reset，測項互不污染）
async function diagnose(patchBrand) {
  resetState();
  if (patchBrand) updateBrand('b_gudeng', patchBrand);
  const brand = getBrand('b_gudeng');
  const rd = buildResearchDesign(brand, getSkeletonTemplate());
  const run = await runDiagnosis(rd);
  return { score: runAnalysis(run, rd), run };
}

// ===== A. walking skeleton 驗收 =====================================
async function testSkeleton() {
  console.log('A. walking skeleton 驗收');
  const { score, run } = await diagnose();
  ok(Number.isFinite(score.mindshare) && score.mindshare > 0 && score.mindshare < 1,
    `mindshare 應是 (0,1) 的真數，得 ${score.mindshare}`);
  ok(score.self_count > 0 && score.all_count >= score.self_count,
    `self(${score.self_count}) 應 >0 且 <= all(${score.all_count})`);
  ok(score.all_count === score.breakdown.reduce((a, b) => a + b.count, 0),
    'all_count 應等於 breakdown 各實體加總（分母從 mentions 數）');
  ok(score.basis.questions === 3 && score.basis.models === 1, '基於 3 題 × 1 模型');
  ok(run.baseline_flag === true && run.prev_run_id === null, '首跑誠實基準線');

  // 改 aliases → 數字必須變（拔掉 Gudeng 系列別名，self 應變少、佔比下降）
  const reduced = await diagnose({ aliases: ['家登', '家登精密', '3680'] });
  ok(reduced.score.mindshare < score.mindshare,
    `拔別名後 mindshare 應下降：${(score.mindshare * 100).toFixed(1)}% → ${(reduced.score.mindshare * 100).toFixed(1)}%`);
}

// ===== D. RISKS 便宜鉤子（schema v4）================================
async function testCheapHooks() {
  console.log('D. RISKS 便宜鉤子');
  resetState();
  const brand = getBrand('b_gudeng');
  const rd = buildResearchDesign(brand, getSkeletonTemplate());
  // R3：矩陣筆數 = personas × models × 問句 × repeat
  ok(rd.matrix_size === rd.personas.length * rd.models.length * rd.questions.length * rd.repeat,
    `rd.matrix_size 正確，得 ${rd.matrix_size}`);
  const run = await runDiagnosis(rd);
  // R1：完成比例（骨架全成功 = 100）
  ok(run.completeness === 100, `run.completeness 骨架應 100，得 ${run.completeness}`);
  // R4：用到的模型 = rd.models、無缺席
  ok(JSON.stringify(run.models_used) === JSON.stringify(rd.models), 'run.models_used = rd.models');
  ok(run.models_absent.length === 0, 'run.models_absent 骨架應為空');
  // task 狀態值域留好（R1）
  ok(TASK_STATUS.includes('failed') && TASK_STATUS.includes('retrying'), 'TASK_STATUS 留有 failed/retrying');
}

// ===== B. M-asset-brand 範本模組不變式 ==============================
async function testAssetBrand() {
  console.log('B. M-asset-brand 不變式');
  resetState();

  // completeness 真算
  ok(computeCompleteness(getBrand('b_gudeng')) === 100, '家登核心欄位齊 → completeness 100');

  // god 編輯：欄位變、owner 純淨（不波及別的 slice）
  const personasBefore = getState().assets.personas.length;
  updateBrand('b_gudeng', { positioning: '改過的定位' });
  ok(getBrand('b_gudeng').positioning === '改過的定位', 'god 可改欄位');
  ok(getState().assets.personas.length === personasBefore, 'owner 純淨：改 brand 不動 personas');

  // god 新增
  const id = addBrand();
  ok(getBrand(id) && getBrand(id).completeness === 0, 'god 新增空品牌 completeness=0');

  // 切品牌方（家登）：RLS + 權限硬擋
  setSession({ role: 'brand', brand_id: 'b_gudeng' });
  ok(listBrands().length === 1 && listBrands()[0].brand_id === 'b_gudeng', 'RLS：品牌方只見自己');
  throws(() => updateBrand('b_gudeng', { name: 'x' }), '品牌方不能走 god-edit');
  throws(() => submitIntake('b_hushan', { positioning: 'x' }), '品牌方不能填別人 intake');

  // intake 白名單：只收描述欄、identity/狀態不被竄改
  submitIntake('b_gudeng', { positioning: '我方定位', brand_id: 'HACK', intake_status: 'god_filled' });
  const b = getBrand('b_gudeng');
  ok(b.positioning === '我方定位', 'intake 收描述欄');
  ok(b.brand_id === 'b_gudeng', 'intake 不能竄改 brand_id');
  ok(b.intake_status === 'submitted', 'intake 後狀態轉 submitted（非外部帶入值）');

  setSession({ role: 'god', brand_id: null });
}

// ===== C. 契約硬規則守門 ============================================
function testContracts() {
  console.log('C. 契約守門');
  resetState();
  const s = getState();

  // 黃金律：問句不得出現任何品牌名/別名（schema §2 / naming §6）
  const brandTokens = s.assets.brands.flatMap((b) => b.aliases);
  const allQuestions = [
    ...s.assets.question_banks.map((q) => q.question_template),
    ...getSkeletonTemplate().questions.map((q) => q.text),
  ];
  for (const q of allQuestions) {
    const hit = brandTokens.find((t) => q.includes(t));
    ok(!hit, `黃金律：問句不得含品牌名，命中「${hit}」於：${q.slice(0, 24)}…`);
  }

  // 受控 enum（naming §6）
  const CAMP = ['western', 'china'];
  const QTYPE = ['scenario', 'attribute', 'comparison', 'channel'];
  const LENS_STATUS = ['active', 'planned'];
  const ROLE = ['champion', 'economic_buyer', 'technical_buyer', 'end_user', 'compliance', 'coach'];
  s.ip.ai_models.forEach((m) => ok(CAMP.includes(m.camp), `ai_model.camp 受控：${m.model_id}=${m.camp}`));
  s.assets.question_banks.forEach((q) => ok(QTYPE.includes(q.q_type), `q_type 受控：${q.bank_id}=${q.q_type}`));
  s.assets.lenses.forEach((l) => ok(LENS_STATUS.includes(l.status), `lens.status 受控：${l.lens_id}=${l.status}`));
  s.assets.personas.forEach((p) => ok(ROLE.includes(p.role), `persona.role 受控：${p.persona_id}=${p.role}`));
}

// ===== 跑 =====
const t0 = Date.now();
await testSkeleton();
await testCheapHooks();
await testAssetBrand();
testContracts();

console.log(`\n${fails.length ? '❌ FAIL' : '✅ PASS'} — ${pass} 通過, ${fails.length} 失敗（${Date.now() - t0}ms）`);
if (fails.length) { fails.forEach((f) => console.error(' - ' + f)); process.exit(1); }
