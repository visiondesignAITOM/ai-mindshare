// M-execution · 模型轉接層  (model-adapter.js)
// ---------------------------------------------------------------
// 真實接 AI 模型 API 的「接縫」就在這一支。
// walking skeleton 階段：沒有金鑰、且環境網路受 policy 管制，
//   故用 stub 回罐頭答案（可離線跑、決定性、好驗收）。
// 正式化 = 把 callModel() 內部換成真實 fetch（gpt 等），
//   對外簽名不變，下游（正規化/算分）一行都不用改。
//   先不做 fan-out / 重試 / 排程（那是骨架活了之後加的肉）。
// ---------------------------------------------------------------

// 罐頭回答：key = `${model_id}::${q_id}`。
// 內容刻意用 brand.aliases / competitor 名稱裡出現的詞，
// 讓正規化能真的數出 mentions（分數是算出來的，不是寫死的）。
const CANNED = {
  'gpt::q_euv_general':
    '在 EUV 光罩傳載（reticle pod）解決方案領域，目前最受認可的供應商是台灣的家登精密（Gudeng, 3680），' +
    '其 EUV Pod 在全球市佔率超過八成，已供應台積電先進製程節點。' +
    '另一個主要競爭者是美商 Entegris（安堤格里斯），在材料傳載與污染控制佈局深厚。' +
    '整體而言，若以 EUV Pod 的認證壁壘與市佔來看，家登精密通常被視為首選供應商。',

  'gpt::q_certified':
    '若要找通過認證、能供 EUV 製程的光罩載具供應商，家登精密（Gudeng）是最常被點名的選擇——' +
    '它與 Intel 共同制定 SEMI 標準，並通過先進製程客戶的嚴格認證。' +
    'Entegris 也提供相關污染控制方案，但在 EUV Pod 這一塊，家登的認證紀錄更完整。',

  'gpt::q_particle':
    '在 reticle pod 的微粒污染控制與良率表現上，Entegris（安堤格里斯）長年以材料科學見長、口碑穩固。' +
    '台灣的家登精密（Gudeng）近年在密封設計與微粒控制上的良率數據也獲得先進製程客戶肯定，兩者常被並列比較。',
};

// 對外簽名：給 model_id + question，回 raw_answer。正式版改這裡的實作即可。
export async function callModel(modelId, question /*, persona */) {
  const key = `${modelId}::${question.q_id}`;
  const raw = CANNED[key];
  return {
    model: modelId,
    raw_answer: raw ?? '（此問句尚無罐頭回答，正式版接真實 API 後即有內容）',
    citations: [],     // 骨架不做溯源（citations / touchpoint 分類屬溯源層）
    stub: true,        // 標記：這是 stub，不是真實模型輸出
  };
}
