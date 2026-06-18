// M-shell（骨架版）·  把最小路徑從頭通到尾
// ---------------------------------------------------------------
// 匯入家登 → 套極簡模板 → 呼叫 1 模型 → 收 raw_answer →
//   正規化出 mentions → 算 1 個真分數 → 畫在畫面上（三件套 ①）。
// shell 只負責編排與投影；計算/資料都在各 owner 模組裡。
// ---------------------------------------------------------------

import { getBrand, renderBrandCard } from './modules/m-asset-brand/index.js';
import { getSkeletonTemplate } from './modules/m-asset-template/index.js';
import { buildResearchDesign } from './modules/m-research/index.js';
import { runDiagnosis } from './modules/m-execution/index.js';
import { runAnalysis } from './modules/m-analysis/index.js';
import { renderScoreCard } from './modules/m-monitor/index.js';

const FOCAL_BRAND = 'b_gudeng'; // 骨架對家登（高階認證型）

async function runPipeline() {
  // 1) M-asset-brand：唯讀匯入 1 筆品牌
  const brand = getBrand(FOCAL_BRAND);

  // 2) M-asset-template：套 1 個極簡模板
  const template = getSkeletonTemplate();

  // 3) M-research：brand + template → rd（食譜）
  const rd = buildResearchDesign(brand, template);

  // 4) M-execution：建 run、fan-out 探測、存 raw_answer
  const run = await runDiagnosis(rd);

  // 5) M-analysis：正規化 → 聚合 → 1 個真分數
  const score = runAnalysis(run, rd);

  // 6) M-monitor：畫三件套 ①
  render(brand, score);
}

function render(brand, score) {
  document.getElementById('brand-slot').innerHTML = renderBrandCard(brand);
  document.getElementById('score-slot').innerHTML = renderScoreCard(score, brand);
}

function boot() {
  const btn = document.getElementById('rerun');
  if (btn) btn.addEventListener('click', () => runPipeline());
  runPipeline();
}

document.addEventListener('DOMContentLoaded', boot);
