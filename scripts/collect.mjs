/**
 * 晨读 · 云端采集器
 * 由 GitHub Actions 每 20 分钟运行一次：抓取全部 RSS，聚类，生成静态 JSON。
 * 不依赖数据库；输出到 public/data/latest.json。
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { CATEGORIES, FEEDS } from '../lib/feeds.js'
import { decodeBuffer, parseFeed } from '../lib/parse.js'
import { buildClusters, clusterBrief } from '../lib/cluster.js'
import { refineCategory } from '../lib/classify.js'
import { DAY, HOUR, mapLimit, normalizeUrl, sha1, sleep } from '../lib/util.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'public', 'data', 'latest.json')
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const ACCEPT = 'application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.9, */*;q=0.8'
const EPOCH = Date.UTC(2026, 11, 8)

const now = Date.now()
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(now))
const [yy, mm, dd] = today.split('-').map(Number)
const dateLabel = `${yy} 年 ${mm} 月 ${dd} 日 · 星期${['日', '一', '二', '三', '四', '五', '六'][new Date(Date.UTC(yy, mm - 1, dd)).getUTCDay()]}`
const issue = Math.max(1, Math.floor((Date.UTC(yy, mm - 1, dd) - EPOCH) / DAY) + 1)

async function fetchFeed(feed) {
  let lastErr = null
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(feed.url, {
        headers: { 'user-agent': UA, accept: ACCEPT, 'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8' },
        redirect: 'follow',
        signal: AbortSignal.timeout(25_000),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const buf = await res.arrayBuffer()
      if (buf.byteLength > 8_000_000) throw new Error('响应体过大')
      const xml = decodeBuffer(buf, res.headers.get('content-type') || '')
      const { items } = parseFeed(xml, feed)
      return items
    } catch (err) {
      lastErr = err
      await sleep(900)
    }
  }
  throw lastErr || new Error('抓取失败')
}


function cleanTitle(title) {
  return String(title || '')
    .replace(/\s*[-_–—|]\s*(首页幻灯片|手机新浪网|新浪财经|新浪新闻|新浪体育|新浪科技|新华网|人民网|央视网|中国新闻网|东方财富网|华尔街见闻|界面新闻|澎湃新闻|财新网|少数派)\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const CACHE_FILE = path.join(ROOT, 'cache', 'translations.json')
let trCache = {}
try { trCache = JSON.parse(await fs.readFile(CACHE_FILE, 'utf8')) } catch {}

function decodeEntities(s) {
  return String(s || '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
}

async function myMemory(text) {
  const q = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 450)
  if (!q) return ''
  const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(q) + '&langpair=en%7Czh-CN'
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': UA, accept: 'application/json' },
        signal: AbortSignal.timeout(12_000),
      })
      if (!res.ok) throw new Error('HTTP ' + res.status)
      const j = await res.json()
      if (j.quotaFinished) {
        const err = new Error('MyMemory quota finished')
        err.quota = true
        throw err
      }
      const out = decodeEntities(j.responseData?.translatedText).trim()
      if (out && out.toLowerCase() !== q.toLowerCase()) return out
    } catch (err) {
      if (err.quota) throw err
      await sleep(350 + attempt * 500)
    }
  }
  return ''
}

async function translateItems(outItems, priorityIds) {
  for (const it of outItems) {
    const c = trCache[it.id]
    if (c?.titleZh) it.titleZh = c.titleZh
    if (c?.summaryZh) it.summaryZh = c.summaryZh
  }
  const max = Number(process.env.MAX_TRANSLATIONS || 45)
  let summaries = 0
  // 头条摘要优先，保证首屏是中文
  const summaryTargets = outItems
    .filter((it) => priorityIds.has(it.id) && it.lang !== 'zh' && it.summary && !it.summaryZh)
    .slice(0, 4)
  await mapLimit(summaryTargets, 2, async (it) => {
    try {
      const s = await myMemory(it.summary)
      if (s) {
        trCache[it.id] = { ...(trCache[it.id] || {}), summaryZh: s }
        it.summaryZh = s
        summaries++
      }
    } catch {}
  })

  const candidates = outItems
    .filter((it) => it.lang !== 'zh' && !it.titleZh && it.title)
    .sort((a, b) => (priorityIds.has(b.id) ? 1 : 0) - (priorityIds.has(a.id) ? 1 : 0) || b.published - a.published)
    .slice(0, max)
  if (!candidates.length) return { translated: 0, summaries, quota: false }

  let quotaHit = false
  let translated = 0
  await mapLimit(candidates, 3, async (it) => {
    if (quotaHit) return
    try {
      const t = await myMemory(it.title)
      if (!t) return
      trCache[it.id] = { ...(trCache[it.id] || {}), titleZh: t }
      it.titleZh = t
      translated++
      if (priorityIds.has(it.id) && it.summary && !trCache[it.id].summaryZh) {
        const s = await myMemory(it.summary)
        if (s) {
          trCache[it.id].summaryZh = s
          it.summaryZh = s
          summaries++
        }
      }
    } catch (err) {
      if (err.quota) quotaHit = true
    }
  })
  return { translated, summaries, quota: quotaHit }
}

const feedStatus = []
const dedupe = new Map()
let done = 0

await mapLimit(FEEDS, 6, async (feed) => {
  const started = Date.now()
  try {
    const raw = await fetchFeed(feed)
    const cutoff = now - 21 * DAY
    const horizon = now + 6 * HOUR
    const fresh = raw
      .filter((it) => it.published >= cutoff && it.published <= horizon)
      .sort((a, b) => b.published - a.published)
      .slice(0, feed.max || 12)
      .map((it) => ({
        ...it,
        title: cleanTitle(it.title),
        id: sha1(normalizeUrl(it.url)).slice(0, 16),
        feed: feed.id,
        category: feed.aggregator ? refineCategory(it.title, feed.category) : feed.category,
      }))

    let added = 0
    for (const it of fresh) {
      if (dedupe.has(it.id)) continue
      dedupe.set(it.id, it)
      added++
    }
    feedStatus.push({ id: feed.id, name: feed.name, category: feed.category, ok: true, count: added, ms: Date.now() - started })
  } catch (err) {
    feedStatus.push({ id: feed.id, name: feed.name, category: feed.category, ok: false, count: 0, error: String(err.message || err).slice(0, 100) })
  } finally {
    done++
    if (done % 10 === 0) console.log(`[collect] ${done}/${FEEDS.length}`)
  }
})

const items = [...dedupe.values()].sort((a, b) => b.published - a.published)
const recent48 = items.filter((it) => it.published >= now - 48 * HOUR).slice(0, 2200)
const { list, byItem } = buildClusters(recent48, now)

const clusterOut = (c) => ({
  id: c.id,
  rep: c.rep,
  title: c.title,
  category: c.category,
  size: c.size,
  sources: c.sources,
  heat: c.heat,
  rank: c.rank,
  latest: c.latest,
  items: c.items.slice(0, 14).map((i) => ({ id: i.id, title: i.title, source: i.source, url: i.url, published: i.published, category: i.category })),
})

const outItems = items.slice(0, 900).map((it) => {
  const c = byItem.get(it.id)
  return {
    id: it.id,
    title: it.title,
    summary: it.summary || '',
    url: it.url,
    source: it.source,
    category: it.category,
    lang: it.lang,
    published: it.published,
    cluster: c ? clusterBrief(c) : null,
  }
})

// 24 小时晨报选材：头条跨栏目，栏目内限制单一来源
const clusters24 = list.filter((c) => c.latest >= now - DAY)
const used = new Set()
const lead = []
const leadCats = new Set()
for (const c of clusters24) {
  if (lead.length >= 3) break
  if (leadCats.has(c.category)) continue
  lead.push({ id: c.rep, cluster: clusterBrief(c) })
  leadCats.add(c.category)
  used.add(c.id)
}
for (const c of clusters24) {
  if (lead.length >= 3) break
  if (used.has(c.id)) continue
  lead.push({ id: c.rep, cluster: clusterBrief(c) })
  used.add(c.id)
}

const SECTION_LIMIT = { finance: 6, politics: 6, literature: 4, tech: 4, science: 3 }
const sections = []
for (const cat of CATEGORIES) {
  const limit = SECTION_LIMIT[cat.key] || 4
  const pool = clusters24.filter((c) => c.category === cat.key && !used.has(c.id))
  const picked = []
  const perSource = new Map()
  const maxPerSource = limit >= 5 ? 2 : 1
  for (const c of pool) {
    if (picked.length >= limit) break
    const src = c.items.find((i) => i.id === c.rep)?.source || 'unknown'
    const n = perSource.get(src) || 0
    if (n >= maxPerSource) continue
    picked.push(c)
    perSource.set(src, n + 1)
  }
  if (!picked.length && pool.length) picked.push(pool[0])
  for (const c of picked) used.add(c.id)
  sections.push({
    key: cat.key,
    label: cat.label,
    en: cat.en,
    items: picked.map((c) => ({ id: c.rep, cluster: clusterBrief(c) })),
  })
}

const items24 = items.filter((it) => it.published >= now - DAY)
const byCategory = {}
for (const c of CATEGORIES) byCategory[c.key] = items24.filter((it) => it.category === c.key).length
const sources = new Set(items24.map((it) => it.source))

const edition = {
  date: today,
  issue,
  generatedAt: now,
  window: { from: now - DAY, to: now },
  lead,
  sections,
  stats: { items: items24.length, sources: sources.size, clusters: clusters24.length },
}

const hot = list.slice(0, 12).map(clusterOut)
const stats = {
  items: items24.length,
  sources: sources.size,
  clusters: clusters24.length,
  byCategory,
  totalItems: items.length,
}

// 翻译优先级：晨报头条/栏目 + 热点榜；其余条目在后续运行或手机端补齐
const priority = new Set()
for (const e of lead) priority.add(e.id)
for (const s of sections) for (const e of s.items) priority.add(e.id)
for (const c of hot) priority.add(c.rep)

const tr = await translateItems(outItems, priority)
const titleZhById = new Map(outItems.filter((it) => it.titleZh).map((it) => [it.id, it.titleZh]))
for (const c of hot) {
  c.titleZh = titleZhById.get(c.rep) || ''
  for (const i of c.items) i.titleZh = titleZhById.get(i.id) || ''
}
const allClusters = list.slice(0, 80).map(clusterOut)
for (const c of allClusters) {
  c.titleZh = titleZhById.get(c.rep) || ''
  for (const i of c.items) i.titleZh = titleZhById.get(i.id) || ''
}

await fs.mkdir(path.dirname(CACHE_FILE), { recursive: true })
await fs.writeFile(CACHE_FILE, JSON.stringify(trCache))

const payload = {
  schema: 1,
  generatedAt: new Date(now).toISOString(),
  generatedAtMs: now,
  today,
  dateLabel,
  issue,
  edition,
  stats,
  items: outItems,
  hot,
  clusters: allClusters,
  feeds: feedStatus.sort((a, b) => (a.category === b.category ? a.name.localeCompare(b.name) : a.category.localeCompare(b.category))),
}

await fs.mkdir(path.dirname(OUT), { recursive: true })
const json = JSON.stringify(payload)
await fs.writeFile(OUT, json)
await fs.writeFile(path.join(ROOT, 'public', 'data', 'meta.json'), JSON.stringify({
  generatedAt: payload.generatedAt,
  today: payload.today,
  issue,
  stats: { today: items24.length, sources: sources.size, clusters: clusters24.length, total: items.length },
  edition: { date: today, issue },
}))
const ok = feedStatus.filter((f) => f.ok).length
console.log(`[collect] feeds ${ok}/${FEEDS.length}, items ${outItems.length}, clusters ${list.length}, json ${(json.length / 1024).toFixed(0)}KB`)
console.log(`[collect] edition #${issue} ${today}, lead ${lead.length}, sections ${sections.map((s) => s.items.length).join('/')}`)
console.log(`[collect] translated ${tr.translated} titles / ${tr.summaries} summaries${tr.quota ? ' (quota reached)' : ''}, cache ${Object.keys(trCache).length}`)
