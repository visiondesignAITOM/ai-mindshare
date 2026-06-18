// M-execution  ·  擁有 runs.instances（run/期間）、runs.tasks、runs.evidence
// ---------------------------------------------------------------
// walking skeleton 這一刀：建 1 個 run，對 (persona × 問句 × model × repeat)
//   逐一呼叫模型、存 raw_answer。先不做 fan-out / 重試 / 排程。
// run / task / evidence 形狀對齊 schema §3；所有產物掛 run_id（v3）。
// 對照規則：骨架首跑無合格對照 → baseline_flag=true、prev_run_id=null（誠實基準線）。
// ---------------------------------------------------------------

import { commit } from '../../state/store.js';
import { callModel } from './model-adapter.js';

// task 狀態機（RISKS R1 便宜鉤子：先把值域留好，擴大時才接重試/續跑）
export const TASK_STATUS = ['pending', 'running', 'done', 'failed', 'retrying'];

function periodNow() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// 建 run + fan-out 探測（owner：只 commit runs.instances/tasks/evidence）
export async function runDiagnosis(rd) {
  const runId = `run_${Date.now()}`;
  const run = {
    run_id: runId,
    rd_id: rd.rd_id,
    brand_id: rd.brand_id,
    period: periodNow(),
    status: 'running',
    prev_run_id: null,      // 骨架首跑無合格對照
    baseline_flag: true,    // → 誠實顯示「首次基準，無對照」
    completeness: 0,        // R1 便宜鉤子：成功任務比例（容許部分失敗的完成判定）
    models_used: [],        // R4 便宜鉤子：本次實際跑出結果的模型
    models_absent: [],      // R4 便宜鉤子：本次缺席的模型（讓分數可解釋）
  };

  const tasks = [];
  const evidence = [];

  // 矩陣（骨架）：persona × 問句 × model × repeat_idx
  for (const personaId of rd.personas) {
    for (const model of rd.models) {
      for (const q of rd.questions) {
        for (let r = 0; r < rd.repeat; r++) {
          const taskId = `task_${runId}_${personaId}_${model}_${q.q_id}_${r}`;
          tasks.push({
            task_id: taskId,
            rd_id: rd.rd_id,
            run_id: runId,
            persona_id: personaId,
            facet: q.facet,
            model,
            repeat_idx: r,
            q_id: q.q_id,
            status: 'done',
          });

          const ans = await callModel(model, q, personaId);
          evidence.push({
            evidence_id: `ev_${taskId}`,
            task_id: taskId,
            run_id: runId,
            q_id: q.q_id,
            raw_answer: ans.raw_answer,
            citations: ans.citations,
            sentiment: null,        // judge / sentiment 屬 M-analysis [3]，骨架略
            judge_note: null,
            mentions: [],           // 由 M-analysis [1] 正規化回填（見該模組）
            stub: ans.stub,
          });
        }
      }
    }
  }

  // R1：完成判定容許部分失敗 → 記成功比例（骨架全成功 = 100）
  const doneCount = tasks.filter((t) => t.status === 'done').length;
  run.completeness = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;
  // R4：哪些模型真的跑出結果、哪些缺席（讓分數可解釋）
  run.models_used = rd.models.filter((m) => tasks.some((t) => t.model === m && t.status === 'done'));
  run.models_absent = rd.models.filter((m) => !run.models_used.includes(m));
  run.status = run.completeness === 100 ? 'done' : (run.completeness > 0 ? 'done' : 'failed');

  commit('runDiagnosis', (s) => ({
    ...s,
    runs: {
      ...s.runs,
      instances: [...s.runs.instances, run],
      tasks: [...s.runs.tasks, ...tasks],
      evidence: [...s.runs.evidence, ...evidence],
    },
  }));

  return run;
}
