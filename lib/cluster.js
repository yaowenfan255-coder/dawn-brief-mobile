import { DAY, sha1 } from './util.js'
import { FEED_BY_ID } from './feeds.js'

const STOP = new Set((
  'the a an and or but nor of for to in on at by with from as is are was were be been being ' +
  'this that these those its it he she they them their his her we you i not no will would can could ' +
  'should may might must have has had do does did said says say tell after before over under about ' +
  'into than then so if while amid among against between during through out up down off again more most ' +
  'new news latest report reports reported update updates live today yesterday tomorrow week month year ' +
  'how why what who when where which whose what’s here there very just also still even only ever never ' +
  'one two three first second next last another other some any all both each few many much such own same ' +
  'could would should might upon via per amid get gets got make makes made take takes took come comes came ' +
  'look looks looked like likely set sets put puts going goes went going back well way time times'
).split(/\s+/))

const CJK = /[\u3400-\u9fff]/

function stem(w) {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3)
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) return w.slice(0, -1)
  return w
}

export function tokenize(title) {
  const t = String(title || '')
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\b(?:reuters|bloomberg|associated press|ap|afp|cnn|bbc|ft|wsj|cnbc)\b/gi, ' ')
  const tokens = new Set()

  for (const m of t.matchAll(/[a-z][a-z'’-]{2,}/g)) {
    const raw = m[0].replace(/['’]s$/, '').replace(/['’]$/, '')
    const w = stem(raw)
    if (w.length < 3 || STOP.has(w)) continue
    tokens.add(w)
  }
  for (const m of t.matchAll(/\d+(?:\.\d+)?%?/g)) {
    if (m[0].length >= 2) tokens.add(m[0])
  }
  const cjkRuns = t.match(/[\u3400-\u9fff]{2,}/g) || []
  for (const run of cjkRuns) {
    for (let i = 0; i < run.length - 1; i++) {
      const bg = run.slice(i, i + 2)
      if (!CJK.test(bg)) continue
      tokens.add(bg)
    }
  }
  return tokens
}

function sourceWeight(item) {
  return FEED_BY_ID[item.feed]?.weight || 1
}

/**
 * 用标题词元重叠把同一事件的多家报道归并成「热点」。
 * 返回 Map(itemId -> cluster) 与按热度排序的 cluster 列表。
 */
export function buildClusters(items, now = Date.now()) {
  const n = items.length
  const toks = new Array(n)
  const index = new Map()

  for (let i = 0; i < n; i++) {
    const set = tokenize(items[i].title)
    toks[i] = set
    for (const t of set) {
      let arr = index.get(t)
      if (!arr) index.set(t, (arr = []))
      if (arr.length < 120) arr.push(i)
    }
  }

  const parent = new Int32Array(n)
  for (let i = 0; i < n; i++) parent[i] = i
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  const union = (a, b) => {
    a = find(a); b = find(b)
    if (a !== b) parent[b] = a
  }

  const pairs = new Map()
  for (const arr of index.values()) {
    if (arr.length < 2 || arr.length > 120) continue
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        const key = arr[i] * n + arr[j]
        pairs.set(key, (pairs.get(key) || 0) + 1)
      }
    }
  }

  for (const [key, shared] of pairs) {
    if (shared < 2) continue
    const a = Math.floor(key / n)
    const b = key % n
    const sa = toks[a].size
    const sb = toks[b].size
    if (sa < 2 || sb < 2) continue
    const jac = shared / (sa + sb - shared)
    const contain = shared / Math.min(sa, sb)
    if (jac >= 0.46 || (shared >= 4 && contain >= 0.62)) union(a, b)
  }

  const groups = new Map()
  for (let i = 0; i < n; i++) {
    const root = find(i)
    let g = groups.get(root)
    if (!g) groups.set(root, (g = []))
    g.push(items[i])
  }

  const clusterList = []
  const byItem = new Map()

  for (const group of groups.values()) {
    const sources = [...new Set(group.map((it) => it.source))]
    const latest = Math.max(...group.map((it) => it.published))
    const recency = Math.max(0, 1 - (now - latest) / DAY)
    const maxWeight = Math.max(...group.map(sourceWeight))
    const raw = 26 * Math.log2(1 + sources.length) + 11 * Math.log2(1 + group.length) + 22 * recency + 7 * maxWeight
    const id = 'c' + sha1(group.map((it) => it.id).sort().join('|')).slice(0, 10)

    // 代表条目：权威来源 + 时效性综合，避免晨报头条全是前一天的旧闻
    const rep = [...group].sort((a, b) => {
      const rec = (x) => Math.max(0, 1 - (now - x.published) / DAY)
      return (sourceWeight(b) + rec(b) * 0.45) - (sourceWeight(a) + rec(a) * 0.45)
    })[0]
    const catCount = new Map()
    for (const it of group) catCount.set(it.category, (catCount.get(it.category) || 0) + 1)
    let category = rep.category
    let bestCount = 0
    for (const [k, v] of catCount) {
      if (v > bestCount) { bestCount = v; category = k }
    }

    const cluster = {
      id,
      size: group.length,
      sources,
      raw,
      latest,
      title: rep.title,
      rep: rep.id,
      repSource: rep.source,
      category,
      items: group.map((it) => ({ id: it.id, title: it.title, source: it.source, url: it.url, published: it.published, category: it.category })),
    }
    clusterList.push(cluster)
    for (const it of group) byItem.set(it.id, cluster)
  }

  clusterList.sort((a, b) => b.raw - a.raw)
  const maxRaw = clusterList.length ? clusterList[0].raw : 1
  clusterList.forEach((c, i) => {
    c.heat = Math.round((c.raw / maxRaw) * 100)
    c.rank = i + 1
    for (const it of c.items) {
      const e = byItem.get(it.id)
      if (e) e.heat = c.heat
    }
  })

  return { list: clusterList, byItem }
}

/** 给前端用的精简 cluster 信息 */
export function clusterBrief(cluster) {
  if (!cluster) return null
  return {
    id: cluster.id,
    size: cluster.size,
    sources: cluster.sources.slice(0, 8),
    heat: cluster.heat,
    rank: cluster.rank,
  }
}
