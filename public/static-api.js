/* 晨读 · 静态数据适配层
   把原有手机端的 /api/* 请求映射到 data/latest.json + localStorage，
   这样同一个界面可以在 GitHub Pages 上纯静态运行。 */
(() => {
  const baseURL = () => new URL('./', document.baseURI)
  const DATA_URL = () => new URL('data/latest.json', baseURL()).href
  const META_URL = () => new URL('data/meta.json', baseURL()).href

  const CATS = [
    { key: 'finance', label: '金融', en: 'FINANCE' },
    { key: 'politics', label: '政治', en: 'POLITICS' },
    { key: 'literature', label: '文学', en: 'LITERATURE' },
    { key: 'tech', label: '科技', en: 'TECHNOLOGY' },
    { key: 'science', label: '科学', en: 'SCIENCE' },
  ]

  const LS_READ = 'dawn.read.v1'
  const LS_STAR = 'dawn.stars.v1'
  const LS_TR = 'dawn.tr.v1'

  const loadSet = (key) => { try { return new Set(JSON.parse(localStorage.getItem(key) || '[]')) } catch { return new Set() } }
  const readSet = loadSet(LS_READ)
  const starSet = loadSet(LS_STAR)
  let translations = {}
  try { translations = JSON.parse(localStorage.getItem(LS_TR) || '{}') } catch {}

  let data = null
  let loading = null
  let itemsById = new Map()
  let clustersById = new Map()
  let trDirty = false

  const persist = () => {
    try {
      localStorage.setItem(LS_READ, JSON.stringify([...readSet]))
      localStorage.setItem(LS_STAR, JSON.stringify([...starSet]))
      if (trDirty) {
        // 控制体积，只保留最近 900 条译文
        const keys = Object.keys(translations)
        if (keys.length > 900) for (const k of keys.slice(0, keys.length - 900)) delete translations[k]
        localStorage.setItem(LS_TR, JSON.stringify(translations))
        trDirty = false
      }
    } catch {}
  }

  const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })

  async function loadData(force = false) {
    if (data && !force) return data
    if (loading) return loading
    loading = (async () => {
      let res = null
      try {
        res = await fetch(DATA_URL() + '?t=' + Date.now(), { cache: 'no-store' })
      } catch {
        try { res = await caches.match(DATA_URL()) } catch {}
      }
      if (!res || !res.ok) throw new Error('数据加载失败')
      const raw = await res.json()
      data = raw
      itemsById = new Map((raw.items || []).map((it) => [it.id, it]))
      clustersById = new Map((raw.clusters || []).map((c) => [c.id, c]))
      return data
    })()
    try { return await loading } finally { loading = null }
  }

  const decorate = (it) => it ? { ...it, read: readSet.has(it.id), starred: starSet.has(it.id) } : null

  function hydrateEdition(ed) {
    if (!ed) return null
    const pick = (entry) => {
      const it = itemsById.get(entry.id)
      return it ? { ...decorate(it), cluster: entry.cluster || null } : null
    }
    return {
      ...ed,
      lead: (ed.lead || []).map(pick).filter(Boolean),
      sections: (ed.sections || []).map((s) => ({ ...s, items: (s.items || []).map(pick).filter(Boolean) })),
    }
  }

  function statsOut() {
    const d = data
    return {
      today: d?.stats?.items || 0,
      total: d?.stats?.totalItems || 0,
      unread: Math.max(0, (d?.stats?.items || 0) - readSet.size),
      starred: starSet.size,
      sources: d?.stats?.sources || 0,
      byCategory: d?.stats?.byCategory || {},
    }
  }

  function bootstrap() {
    const d = data
    const now = Date.parse(d.generatedAt) || Date.now()
    const stats = statsOut()
    const feeds = (d.feeds || []).map((f) => ({
      id: f.id,
      name: f.name,
      category: f.category,
      lastOk: f.ok ? now : null,
      lastError: f.ok ? null : f.error || '抓取失败',
      lastCount: f.count || 0,
      failCount: f.ok ? 0 : 1,
    }))
    return {
      now,
      today: d.today,
      dateLabel: d.dateLabel,
      stamp: d.generatedAt,
      edition: hydrateEdition(d.edition),
      editionDate: d.edition?.date || null,
      stats,
      categories: CATS.map((c) => ({ ...c, count: stats.byCategory[c.key] || 0 })),
      feeds,
      archives: [],
      sync: { syncing: false, done: 0, total: 0, lastSync: { at: now } },
      config: { port: 0, refreshMinutes: 20, translated: true },
    }
  }

  function feedQuery(params) {
    const view = params.get('view') || 'all'
    const cat = params.get('cat') || 'all'
    const lang = params.get('lang') || 'all'
    const q = (params.get('q') || '').trim().toLowerCase()
    const unread = params.get('unread') === '1'
    const limit = Math.max(1, Math.min(120, Number(params.get('limit')) || 40))
    const offset = Math.max(0, Number(params.get('offset')) || 0)

    let list = (data.items || []).map(decorate)
    if (view === 'starred') list = list.filter((it) => starSet.has(it.id))
    else if (cat !== 'all') list = list.filter((it) => it.category === cat)
    if (lang !== 'all') list = list.filter((it) => it.lang === lang)
    if (unread) list = list.filter((it) => !readSet.has(it.id))
    if (q) {
      list = list.filter((it) => {
        const tr = translations[it.id] || {}
        return [it.title, it.summary, it.source, tr.titleZh, tr.summaryZh].filter(Boolean).join(' ').toLowerCase().includes(q)
      })
    }
    list.sort((a, b) => b.published - a.published)
    return { items: list.slice(offset, offset + limit), total: list.length, hasMore: offset + limit < list.length, view }
  }

  async function googleTranslate(text) {
    if (!text) return ''
    const src = String(text).trim()
    if (!src) return ''
    if (/^[\u3400-\u9fff\s·—、，。！？：；“”‘’（）《》]+$/.test(src)) return src
    const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=' + encodeURIComponent(src.slice(0, 1600))
    for (let attempt = 0; attempt < 1; attempt++) {
      try {
        const res = await fetch(url, { headers: { accept: 'application/json' } })
        if (!res.ok) throw new Error('HTTP ' + res.status)
        const arr = await res.json()
        const out = (Array.isArray(arr?.[0]) ? arr[0] : []).map((s) => (Array.isArray(s) ? s[0] : '')).filter(Boolean).join('').trim()
        if (out) return out
      } catch {}
    }
    return ''
  }

  function decodeEntities(s) {
    return String(s || '')
      .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
      .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  }

  async function translateText(text) {
    const src = String(text || '').trim()
    if (!src) return ''
    if (/^[\u3400-\u9fff\s·—、，。！？：；“”‘’（）《》]+$/.test(src)) return src
    try {
      const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(src.slice(0, 450)) + '&langpair=en%7Czh-CN'
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), 9000)
      const res = await fetch(url, { signal: ctrl.signal, headers: { accept: 'application/json' } })
      clearTimeout(timer)
      if (res.ok) {
        const j = await res.json()
        if (!j.quotaFinished) {
          const out = decodeEntities(j.responseData?.translatedText).trim()
          if (out && out.toLowerCase() !== src.toLowerCase()) return out
        }
      }
    } catch {}
    // 国内网络通常直连不了 Google，放在最后作为兜底
    return googleTranslate(src)
  }

  async function pool(items, limit, fn) {
    const out = new Array(items.length)
    let i = 0
    await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++
        try { out[idx] = await fn(items[idx]) } catch { out[idx] = null }
      }
    }))
    return out
  }

  async function translateBatch(body) {
    const ids = Array.isArray(body.ids) ? body.ids.slice(0, 60) : []
    const includeSummary = !!body.summaries
    const results = {}
    const rows = ids.map((id) => itemsById.get(id)).filter(Boolean)
    await pool(rows, 3, async (it) => {
      if (it.lang === 'zh') return
      const cache = translations[it.id] || {}
      const entry = {}
      if (cache.titleZh) entry.titleZh = cache.titleZh
      else if (it.title) {
        const t = await translateText(it.title)
        if (t) { entry.titleZh = t; cache.titleZh = t }
      }
      if (includeSummary && it.summary) {
        if (cache.summaryZh) entry.summaryZh = cache.summaryZh
        else {
          const s = await translateText(it.summary)
          if (s) { entry.summaryZh = s; cache.summaryZh = s }
        }
      }
      translations[it.id] = cache
      trDirty = true
      results[it.id] = entry
    })
    persist()
    return { results }
  }

  async function readMeta() {
    let res = null
    try { res = await fetch(META_URL() + '?t=' + Date.now(), { cache: 'no-store' }) } catch {}
    if (!res || !res.ok) return null
    try { return await res.json() } catch { return null }
  }

  let metaCache = null
  async function pulse() {
    const meta = await readMeta()
    const stamp = meta?.generatedAt || data?.generatedAt || ''
    if (meta) metaCache = meta
    if (data && stamp && stamp !== data.generatedAt) {
      data = null
      itemsById = new Map()
      clustersById = new Map()
    }
    const d = data
    return {
      stamp,
      today: meta?.today || d?.today || '',
      stats: meta?.stats || d?.stats || { today: 0 },
      syncing: false,
      edition: meta?.edition || (d?.edition ? { date: d.edition.date, issue: d.edition.issue } : null),
    }
  }

  function pathAfterApi(pathname) {
    const i = pathname.lastIndexOf('/api/')
    return i >= 0 ? pathname.slice(i + 5) : ''
  }

  const origFetch = window.fetch.bind(window)
  window.fetch = async (input, init = {}) => {
    let url
    try {
      url = new URL(typeof input === 'string' ? input : input.url, document.baseURI)
    } catch {
      return origFetch(input, init)
    }
    if (url.origin !== location.origin || !url.pathname.includes('/api/')) return origFetch(input, init)

    const api = pathAfterApi(url.pathname)
    const method = String(init.method || 'GET').toUpperCase()
    let body = {}
    if (init.body) {
      try { body = typeof init.body === 'string' ? JSON.parse(init.body) : {} } catch {}
    }

    try {
      if (api === 'health') return json({ ok: true, static: true })
      if (api === 'bootstrap') {
        await loadData()
        return json(bootstrap())
      }
      if (api === 'clusters') {
        await loadData()
        const limit = Math.max(1, Math.min(40, Number(url.searchParams.get('limit')) || 12))
        return json({ hot: (data.hot || []).slice(0, limit), totalClusters: (data.clusters || []).length, byItemSize: itemsById.size })
      }
      if (api === 'feed') {
        await loadData()
        return json(feedQuery(url.searchParams))
      }
      if (api === 'cluster') {
        await loadData()
        const c = clustersById.get(url.searchParams.get('id'))
        if (!c) return json({ error: '热点已更新' }, 404)
        return json({ ...c, titleZh: translations[c.rep]?.titleZh || '' })
      }
      if (api.startsWith('items/')) {
        await loadData()
        const id = decodeURIComponent(api.slice(6))
        const it = itemsById.get(id)
        if (!it) return json({ error: '条目不存在' }, 404)
        if (method === 'POST') {
          if (typeof body.read === 'boolean') body.read ? readSet.add(id) : readSet.delete(id)
          if (typeof body.starred === 'boolean') body.starred ? starSet.add(id) : starSet.delete(id)
          persist()
        }
        const c = it.cluster ? clustersById.get(it.cluster.id) : null
        return json({ item: decorate(it), cluster: c || null, hotRank: it.cluster?.rank || null })
      }
      if (api === 'translate') {
        await loadData()
        return json(await translateBatch(body))
      }
      if (api === 'pulse') {
        return json(await pulse())
      }
      if (api === 'status') {
        await loadData()
        const d = data
        return json({
          syncing: false,
          done: 0,
          total: 0,
          ok: (d.feeds || []).filter((f) => f.ok).length,
          failed: (d.feeds || []).filter((f) => !f.ok).length,
          inserted: 0,
          errors: [],
          lastSync: { at: Date.parse(d.generatedAt) || Date.now() },
          feedsOk: (d.feeds || []).filter((f) => f.ok).length,
          feedsTotal: (d.feeds || []).length,
          items: statsOut(),
        })
      }
      if (api === 'sync') {
        data = null
        itemsById = new Map()
        clustersById = new Map()
        return json({ started: true, syncing: false })
      }
      if (api === 'edition/rebuild') {
        data = null
        return json({ ok: true })
      }
      if (api === 'export') {
        return json({ error: '静态版请使用浏览器打印或分享' }, 400)
      }
      if (api === 'tunnel') {
        return json({ enabled: false, running: false, url: '', key: '', lan: [], cloudflared: false })
      }
      return json({ error: 'not found' }, 404)
    } catch (err) {
      return json({ error: String(err.message || err) }, 503)
    }
  }

  // 静态版没有 SSE，用 20 秒轮询替代；同时避免 EventSource 404 噪音
  window.EventSource = class EventSourceStub {
    constructor() {
      this.readyState = 0
      setTimeout(() => { try { this.onerror?.({}) } catch {} }, 0)
    }
    addEventListener() {}
    removeEventListener() {}
    close() {}
  }
})()
