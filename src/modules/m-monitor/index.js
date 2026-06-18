// M-monitor  ·  純讀（讀 runs.scores）
// ---------------------------------------------------------------
// walking skeleton 這一刀：畫出三件套的 ①（那個數字）。先不做 ②③。
// 純讀 STATE，不寫任何 slice（modules §1：M-monitor 無 owner）。
// ---------------------------------------------------------------

function pct(x) {
  return `${(x * 100).toFixed(1)}%`;
}

// 三件套 ①：相對心佔率數字（驗收標準的那一行）
export function renderScoreCard(score, brand) {
  if (!score) return '<div class="card muted">尚無分數</div>';

  const rows = score.breakdown
    .slice()
    .sort((a, b) => b.count - a.count)
    .map(
      (e) => `
      <tr class="${e.isSelf ? 'self' : ''}">
        <td>${e.label}${e.isSelf ? ' <span class="tag">本品牌</span>' : ''}</td>
        <td class="num">${e.count}</td>
        <td class="num">${score.all_count > 0 ? pct(e.count / score.all_count) : '—'}</td>
      </tr>`
    )
    .join('');

  const basis = `基於 ${score.basis.questions} 題 × ${score.basis.models} 模型`;
  const brandName = brand ? brand.name.split(' ')[0] : score.brand_id;

  return `
    <section class="card score-card">
      <div class="kicker">M-monitor · 三件套 ① 數字</div>
      <div class="headline">
        <span class="brand">${brandName}</span>
        <span class="label">相對心佔率</span>
        <span class="big mono">${pct(score.mindshare)}</span>
      </div>
      <p class="muted basis">${basis}　·　首次基準，無對照（baseline）</p>

      <table class="breakdown">
        <thead><tr><th>實體（同場景）</th><th class="num">被提及</th><th class="num">聲量占比</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><td>合計 mentions</td><td class="num">${score.all_count}</td><td class="num">100%</td></tr></tfoot>
      </table>

      <p class="note">
        這個數字是從 raw_answer 用 <code>aliases[]</code> 真的數出來的：
        本品牌被提及 ${score.self_count} 次 ÷ 同場景全部 ${score.all_count} 次。
        改 <code>src/state/initial-state.js</code> 裡家登的 <code>aliases[]</code> 再重整，數字會跟著變。
      </p>
    </section>`;
}
