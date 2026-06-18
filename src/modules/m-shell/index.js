// M-shell  ·  擁有 session（路由 / role-gate / RLS 投影）
// ---------------------------------------------------------------
// 骨架版：先做角色切換（god ↔ 品牌方）。多一個角色 = 多一層投影規則，
// 不是多一份程式碼（permissions §5）。路由本身是 shell 的本地狀態，不進 STATE。
// ---------------------------------------------------------------

import { commit } from '../../state/store.js';

// owner：只 commit session
export function setSession(patch) {
  commit('setSession', (s) => ({ ...s, session: { ...s.session, ...patch } }));
}

// 每個 view 允許哪些角色看（role-gate；對齊 permissions §2）
export const VIEW_ACCESS = {
  brands:    ['god', 'brand'], // 品牌庫：god 全部；品牌方 RLS 只見自己
  diagnosis: ['god'],          // 診斷流程：god 專屬（permissions §2 診斷設計/執行 god-only）
};

export function canSee(view, role) {
  return (VIEW_ACCESS[view] || []).includes(role);
}
