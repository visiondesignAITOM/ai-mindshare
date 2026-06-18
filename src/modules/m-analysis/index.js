// M-analysis  ·  擁有 runs.scores（讀 runs.evidence，含 mentions[]）
// ---------------------------------------------------------------
// walking skeleton 跑兩站（modules §1b 的 [1] 與 [4]）：
//   [1] 正規化：從 raw_answer 用 aliases[] 比對出 named mentions。
//       先不做共指 / implied（那是加肉）。
//   [4] 聚合  ：mindshare = count(self) ÷ count(all)，分母直接從 mentions 數
//       （schema §3：相對聲量 = 你被提及 ÷ 同場景所有品牌含競品被提及加總）。
//
// owner 取捨（重要，留給 M-analysis 模組會議定案）：
//   schema §3 把 mentions[] 掛在 evidence 上，但 evidence 的 owner 是 M-execution，
//   modules §1 規定 M-analysis 只「讀」evidence、只「寫」scores。
//   兩條契約在此交會。骨架選「owner 唯一」這條硬規則（違反=整併衝突來源），
//   把 mentions 收進 analysis 自己擁有的 score.breakdown，不回寫 evidence。
//   → 已登記為待決：見 ai-mindshare/RISKS.md。
// ---------------------------------------------------------------

import { getState, commit } from '../../state/store.js';

// 把競品 name 拆成可比對的別名：「Entegris (安堤格里斯)」→ ['Entegris','安堤格里斯']
function competitorAliases(name) {
  const m = name.match(/^(.*?)\s*[（(]\s*(.*?)\s*[)）]\s*$/);
  if (m) return [m[1].trim(), m[2].trim()].filter(Boolean);
  return [name.trim()];
}

// 建這場景的指涉實體集（self = 焦點品牌；其餘 = 競品）
function buildEntities(brand) {
  const entities = [
    { key: brand.brand_id, label: brand.name, isSelf: true, aliases: brand.aliases.slice() },
  ];
  brand.competitors.forEach((c, i) => {
    entities.push({ key: `comp_${i}`, label: c.name, isSelf: false, aliases: competitorAliases(c.name) });
  });
  return entities;
}

// [1] 正規化：非重疊、最長別名優先掃描，數出每個實體的 named mentions
function countMentions(rawAnswer, entities) {
  const text = rawAnswer.toLowerCase();
  // (alias, key) 攤平，長的優先（避免「家登」吃掉「家登精密」造成重複計數）
  const pairs = [];
  for (const e of entities) for (const a of e.aliases) pairs.push([a.toLowerCase(), e.key]);
  pairs.sort((x, y) => y[0].length - x[0].length);

  const counts = {};
  entities.forEach((e) => { counts[e.key] = 0; });
  const mentions = []; // per-mention（schema §3 正規化輸出單位）

  let i = 0;
  while (i < text.length) {
    let hit = null;
    for (const [a, key] of pairs) {
      if (a && text.startsWith(a, i)) { hit = { a, key }; break; }
    }
    if (hit) {
      counts[hit.key] += 1;
      const ent = entities.find((e) => e.key === hit.key);
      mentions.push({
        brand_id: ent.isSelf ? hit.key : null,
        entity_key: hit.key,
        match: 'named',          // 骨架只認 named
        position: i,
        span: hit.a,
        coref_status: 'resolved',
      });
      i += hit.a.length;
    } else {
      i += 1;
    }
  }
  return { counts, mentions };
}

// [4] 聚合：跑完整條 run 的 evidence，算出 1 個 score（owner：只 commit runs.scores）
export function runAnalysis(run, rd) {
  const s = getState();
  const brand = s.assets.brands.find((b) => b.brand_id === rd.brand_id);
  const entities = buildEntities(brand);
  const evlist = s.runs.evidence.filter((e) => e.run_id === run.run_id);

  // 逐 evidence 正規化、累加
  const totals = {};
  entities.forEach((e) => { totals[e.key] = 0; });
  const perEvidence = [];
  for (const ev of evlist) {
    const { counts, mentions } = countMentions(ev.raw_answer, entities);
    entities.forEach((e) => { totals[e.key] += counts[e.key]; });
    perEvidence.push({ evidence_id: ev.evidence_id, q_id: ev.q_id, counts, mentions });
  }

  const selfKey = brand.brand_id;
  const selfCount = totals[selfKey];
  const allCount = Object.values(totals).reduce((a, b) => a + b, 0);
  const mindshare = allCount > 0 ? selfCount / allCount : 0;

  const breakdown = entities.map((e) => ({
    key: e.key,
    label: e.label,
    isSelf: e.isSelf,
    count: totals[e.key],
  }));

  const score = {
    score_id: `score_${run.run_id}`,
    rd_id: rd.rd_id,
    run_id: run.run_id,
    brand_id: brand.brand_id,
    mindshare,                       // 相對心佔率
    share_of_voice: mindshare,
    self_count: selfCount,
    all_count: allCount,
    by_model: rd.models.reduce((acc, m) => { acc[m] = mindshare; return acc; }, {}),
    by_facet: {},                    // 骨架先不拆 facet
    by_lens: { [rd.lens_id]: mindshare },
    vs_prev: null,                   // baseline（run.baseline_flag=true）→ 不假裝有對照
    vs_target: null,
    breakdown,
    per_evidence: perEvidence,       // mentions 收這裡（見檔頭 owner 取捨）
    basis: { questions: rd.questions.length, models: rd.models.length },
  };

  commit('runAnalysis', (st) => ({
    ...st,
    runs: { ...st.runs, scores: [...st.runs.scores, score] },
  }));

  return score;
}
