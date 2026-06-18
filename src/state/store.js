// AI Mindshare · STATE store  (src/state/store.js)
// ---------------------------------------------------------------
// schema §6 鐵則的落地：
//   ① UI 只把 STATE 畫出來；計算讀 STATE/RD，不讀 DOM。
//   ② 改資料 = 透過 action（commit）改 STATE，模組不互相呼叫內部。
//   ③ owner 唯一：每個模組只 commit 自己擁有的那塊 slice（靠自律 + review 守）。
// 這是最小可跑的 store；骨架活了之後再演化成真正的 reducer/RLS 投影。
// ---------------------------------------------------------------

import SEED from './initial-state.js';

let _state = structuredClone(SEED);
const _subs = new Set();

export function getState() {
  return _state;
}

export function subscribe(fn) {
  _subs.add(fn);
  return () => _subs.delete(fn);
}

// commit：唯一的寫入口。producer 收到目前 state、回傳新 state。
// 慣例：呼叫端（owner 模組）只動自己那塊，其餘原樣帶過。
export function commit(label, producer) {
  _state = producer(_state);
  _subs.forEach((fn) => fn(_state, label));
  return _state;
}

// 測試/開發接縫：把 STATE 重置回 seed 的乾淨副本（讓每個測項彼此隔離）。
// 正式 UI 流程不該呼叫它。
export function resetState() {
  _state = structuredClone(SEED);
  return _state;
}
