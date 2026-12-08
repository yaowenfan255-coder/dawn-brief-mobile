/** 极保守的标题纠偏：只修正同时命中两个强关键词的情况，避免误伤。 */

const RULES = {
  literature: /(金球奖|奥斯卡|格莱美|诺贝尔文学奖|书评|小说|诗集|散文|电影|音乐|艺术|摄影|展览|颁奖|提名|film|movie|novel|poetry|fiction|book review|art exhibition|awards?|oscars?|grammy|box office)/gi,
  finance: /(行长|利率|通胀|财报|股价|市值|债券|保险|银行|券商|基金|加息|降息|tariff|inflation|stocks?|shares?|bond yield|earnings|central bank|rate cut|rate hike)/gi,
  tech: /(人工智能|芯片|半导体|算法|机器人|自动驾驶|\bAI\b|semiconductor|chipmaker|openai|nvidia|software)/gi,
  science: /(科学家|研究团队|论文|量子|基因|疫苗|火星|月球|climate|quantum|researchers?|scientists?|telescope)/gi,
}

export function refineCategory(title, fallback) {
  if (!title) return fallback
  let best = fallback
  let bestScore = 1
  for (const [cat, re] of Object.entries(RULES)) {
    const hits = title.match(re)
    if (hits && hits.length > bestScore) {
      bestScore = hits.length
      best = cat
    }
  }
  return best
}
