/* 晨读 · 手机端 */
const $ = (sel, root = document) => root.querySelector(sel)
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)]

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const catOf = (key) => CATS[key] || { label: key || '', en: '' }

const CATS = {
  finance: { label: '金融', en: 'FINANCE' },
  politics: { label: '政治', en: 'POLITICS' },
  literature: { label: '文学', en: 'LITERATURE' },
  tech: { label: '科技', en: 'TECHNOLOGY' },
  science: { label: '科学', en: 'SCIENCE' },
}

const ICONS = {
  home: '<path d="M3.5 10.5 12 3l8.5 7.5"/><path d="M5.5 9.5V21h13V9.5"/>',
  live: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>',
  bookmark: '<path d="M6.5 4.5A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5V21l-5.5-3.8L6.5 21V4.5Z"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c1.2-4 3.8-6 7.2-6s6 2 7.2 6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  star: '<path d="m12 3.4 2.6 5.3 5.8.9-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.9L12 3.4Z"/>',
  starFill: '<path d="m12 3.4 2.6 5.3 5.8.9-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.9L12 3.4Z" fill="currentColor"/>',
  download: '<path d="M12 3v11m0 0 4-4m-4 4-4-4"/><path d="M4 16v3.2A1.8 1.8 0 0 0 5.8 21h12.4A1.8 1.8 0 0 0 20 19.2V16"/>',
  share: '<path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/>',
  external: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 19a2 2 0 0 0 4 0"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.4 5.7"/><path d="M20 5v6h-6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5s1.2-6.2 3.6-8.5Z"/>',
  wifi: '<path d="M4 9.5a12 12 0 0 1 16 0M7 13a7.5 7.5 0 0 1 10 0M10 16.5a3 3 0 0 1 4 0"/><circle cx="12" cy="19.5" r=".8" fill="currentColor"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  arrow: '<path d="M5 12h13M13 6l6 6-6 6"/>',
  sparkle: '<path d="M12 3.5 13.7 9l5.5 1.7-5.5 1.7L12 18l-1.7-5.6L4.8 10.7 10.3 9 12 3.5Z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.5"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
}
const icon = (name, cls = '') => `<svg viewBox="0 0 24 24" class="ic ${cls}" aria-hidden="true">${ICONS[name] || ''}</svg>`

const state = {
  boot: null,
  edition: null,
  hot: [],
  items: new Map(),
  feed: { items: [], total: 0, hasMore: false, cat: 'all', lang: 'all', unread: false, loading: false, offset: 0 },
  route: { name: 'home', arg: '' },
  translate: localStorage.getItem('dawn.m.translate') !== '0',
  theme: localStorage.getItem('dawn.m.theme') || (matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'),
  notify: localStorage.getItem('dawn.m.notify') === '1',
  stamp: null,
  live: false,
  newCount: 0,
  search: '',
  installEvent: null,
  swReg: null,
  polling: false,
  observer: null,
  lastRefresh: 0,
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function timeAgo(ts) {
  const diff = Date.now() - ts
  if (diff < 60e3) return '刚刚'
  if (diff < 3600e3) return `${Math.floor(diff / 60e3)} 分钟前`
  if (diff < 86400e3) return `${Math.floor(diff / 3600e3)} 小时前`
  const d = new Date(ts)
  if (diff < 3 * 86400e3) return `${d.getMonth() + 1} 月 ${d.getDate()} 日`
  return `${d.getMonth() + 1}/${d.getDate()}`
}
function timeShort(ts) {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
function dayLabel(ts) {
  const d = new Date(ts)
  const now = new Date()
  const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diff = (start(now) - start(d)) / 86400000
  if (diff <= 0) return '今天'
  if (diff === 1) return '昨天'
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日`
}
function weekday() {
  return ['日', '一', '二', '三', '四', '五', '六'][new Date().getDay()]
}
function initial(source) {
  const s = String(source || '').replace(/^the\s+/i, '').trim()
  if (!s) return '·'
  return /[\u4e00-\u9fa5]/.test(s[0]) ? s[0] : s[0].toUpperCase()
}

async function getJSON(url) {
  const res = await fetch(url, { headers: { accept: 'application/json' } })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}
async function postJSON(url, body) {
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) })
  return res.json().catch(() => ({}))
}

function toast(msg, ms = 2000) {
  const el = $('#toast')
  el.textContent = msg
  el.hidden = false
  clearTimeout(toast._t)
  toast._t = setTimeout(() => { el.hidden = true }, ms)
}
function haptic(ms = 8) {
  try { navigator.vibrate?.(ms) } catch {}
}

function applyTheme() {
  document.documentElement.dataset.theme = state.theme
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#0a0b0d' : '#f5f2eb')
}

function indexItem(it) {
  if (!it?.id) return it
  const prev = state.items.get(it.id)
  if (prev) {
    it.read = prev.read
    it.starred = prev.starred
    if (prev.titleZh) it.titleZh = prev.titleZh
    if (prev.summaryZh) it.summaryZh = prev.summaryZh
  }
  state.items.set(it.id, it)
  return it
}
function indexEdition(ed) {
  if (!ed) return
  ;(ed.lead || []).forEach(indexItem)
  for (const s of ed.sections || []) (s.items || []).forEach(indexItem)
}
function editionItems() {
  const ed = state.edition
  if (!ed) return []
  return [...(ed.lead || []), ...(ed.sections || []).flatMap((s) => s.items || [])]
}

function afterRender() {
  translateVisible(document)
  translateHot()
  updateTabbar()
  if (state.route.name === 'home' && state.edition?.lead?.[0]) translateSummaries([state.edition.lead[0].id])
  if (state.route.name === 'feed') translateSummaries(state.feed.items.slice(0, 3).map((it) => it.id))
}

const summaryTranslating = new Set()
async function translateSummaries(ids) {
  if (!state.translate) return
  const need = ids.filter((id) => {
    const it = state.items.get(id)
    return it && it.lang === 'en' && it.summary && !it.summaryZh && !summaryTranslating.has(id)
  })
  for (const id of need.slice(0, 3)) {
    if (summaryTranslating.has(id)) continue
    summaryTranslating.add(id)
    try {
      const r = await translateOne(id, { summary: true })
      if (r?.summaryZh) {
        for (const el of $$(`[data-sid="${id}"]`)) el.textContent = r.summaryZh
      }
    } finally {
      summaryTranslating.delete(id)
    }
  }
}

async function translateHot() {
  if (!state.translate) return
  const need = state.hot.filter((t) => !t.titleZh && t.rep).slice(0, 8)
  if (!need.length) return
  try {
    const { results } = await postJSON('/api/translate', { ids: need.map((t) => t.rep) })
    for (const t of need) {
      const r = results?.[t.rep]
      if (!r?.titleZh) continue
      t.titleZh = r.titleZh
      for (const el of $$(`[data-htid="${t.id}"]`)) {
        el.textContent = r.titleZh
        el.removeAttribute('lang')
      }
    }
  } catch {}
}

/* ───────────────────────── 顶栏 / 底栏 ───────────────────────── */

function livePill(on = state.live) {
  return `<span class="live ${on ? '' : 'off'}" id="livePill"><i></i>LIVE</span>`
}

function renderAppbar() {
  const n = state.route.name
  const el = $('#appbar')
  if (n === 'story' || n === 'topic') {
    const id = state.route.arg
    const it = state.items.get(id)
    el.innerHTML = `<div class="appbar-inner">
      <div class="appbar-title">
        <button class="iconbtn" data-act="back" aria-label="返回">${icon('back')}</button>
        <div><b>${n === 'story' ? '阅读' : '热点'}</b><span>${n === 'story' && it ? esc(catOf(it.category).label) : 'DAWN'}</span></div>
      </div>
      <div class="appbar-actions">
        <button class="iconbtn" data-act="share-story" data-id="${esc(id)}" aria-label="分享">${icon('share')}</button>
      </div>
    </div>`
    return
  }

  if (n === 'home') {
    el.innerHTML = `<div class="appbar-inner">
      <div class="brand">
        <div class="brand-mark">晨</div>
        <div><span class="brand-name">晨读</span><span class="brand-sub">DAWN BRIEF</span></div>
      </div>
      <div class="appbar-actions">
        ${livePill()}
        <button class="iconbtn" data-act="install" aria-label="安装到桌面">${icon('download')}</button>
        <a class="iconbtn" href="#/me" aria-label="我的">${icon('sliders')}</a>
      </div>
    </div>`
    return
  }

  const titles = { feed: ['实时流', 'LIVE FEED'], saved: ['收藏', 'SAVED'], me: ['我的', 'MY DAWN'], search: ['搜索', 'SEARCH'] }
  const [zh, en] = titles[n] || ['晨读', 'DAWN']
  el.innerHTML = `<div class="appbar-inner">
    <div class="appbar-title"><div><b>${zh}</b><span>${en}</span></div></div>
    <div class="appbar-actions">
      ${n === 'feed' ? `${livePill()}<a class="iconbtn" href="#/search" aria-label="搜索">${icon('search')}</a>` : ''}
      <a class="iconbtn" href="#/home" aria-label="晨报">${icon('home')}</a>
    </div>
  </div>`
}

function renderTabbar() {
  const tabs = [
    ['home', '晨报', 'home'],
    ['feed', '实时', 'live'],
    ['saved', '收藏', 'bookmark'],
    ['me', '我的', 'user'],
  ]
  $('#tabbar').innerHTML = tabs.map(([key, label, ic]) => `
    <a class="tab" href="#/${key}" data-tab="${key}">
      <span class="ico">${icon(ic)}</span><span>${label}</span>
    </a>`).join('')
  updateTabbar()
}
function updateTabbar() {
  const n = state.route.name
  $$('#tabbar .tab').forEach((el) => el.classList.toggle('on', el.dataset.tab === n))
  const saved = $('#tabbar .tab[data-tab="saved"]')
  if (saved && state.boot) {
    const n2 = state.boot.stats?.starred || 0
    let badge = saved.querySelector('.badge')
    if (n2 > 0) {
      if (!badge) {
        badge = document.createElement('span')
        badge.className = 'badge'
        saved.querySelector('.ico').appendChild(badge)
      }
      badge.textContent = n2 > 99 ? '99+' : String(n2)
    } else badge?.remove()
  }
}

/* ───────────────────────── 通用组件 ───────────────────────── */

function catPill(cat) {
  const c = catOf(cat)
  return `<span class="cat-pill" style="--c:var(--${cat})"><i></i>${esc(c.label)}</span>`
}

function avatarHtml(item) {
  return `<span class="avatar" style="--c:var(--${item.category})">${esc(initial(item.source))}</span>`
}

function rowHtml(item) {
  const showZh = state.translate && item.titleZh && item.lang !== 'zh'
  const title = showZh ? item.titleZh : item.title
  return `<div class="row ${item.read ? 'is-read' : ''}" data-row="${item.id}">
    <a class="row-link" href="#/story/${item.id}">
      ${avatarHtml(item)}
      <span class="row-main">
        <span class="row-title" data-tid="${item.id}" ${!showZh && item.lang === 'en' ? 'lang="en"' : ''}>${esc(title)}</span>
        <span class="row-meta">
          <span class="src">${esc(item.source)}</span><span class="dot-sep"></span><span>${timeAgo(item.published)}</span>
          ${item.cluster && item.cluster.size > 1 ? `<span class="dot-sep"></span><span class="heat">${item.cluster.size} 家</span>` : ''}
        </span>
      </span>
    </a>
    <button class="star-btn ${item.starred ? 'on' : ''}" data-act="star" data-id="${item.id}" aria-label="收藏">${icon(item.starred ? 'starFill' : 'star')}</button>
  </div>`
}

function feedCardHtml(item) {
  const showZh = state.translate && item.titleZh && item.lang !== 'zh'
  const title = showZh ? item.titleZh : item.title
  const deck = (state.translate && item.summaryZh) ? item.summaryZh : item.summary
  return `<article class="feed-card" data-id="${item.id}">
    <a class="feed-link" href="#/story/${item.id}">
      <div class="row-meta" style="--c:var(--${item.category})">
        <span class="cat-pill" style="--c:var(--${item.category});height:20px;padding:0 8px;font-size:9.5px"><i></i>${esc(catOf(item.category).label)}</span>
        <span class="src">${esc(item.source)}</span><span class="dot-sep"></span><span>${timeAgo(item.published)}</span>
      </div>
      <h3 class="feed-title" data-tid="${item.id}" ${!showZh && item.lang === 'en' ? 'lang="en"' : ''}>${esc(title)}</h3>
      ${deck ? `<p class="feed-deck" data-sid="${item.id}">${esc(deck)}</p>` : ''}
    </a>
    <div class="feed-foot">
      ${item.cluster && item.cluster.size > 1 ? `<span class="heat-chip">${item.cluster.size} 家媒体</span>` : ''}
      <button class="star-btn ${item.starred ? 'on' : ''}" style="margin-left:auto" data-act="star" data-id="${item.id}" aria-label="收藏">${icon(item.starred ? 'starFill' : 'star')}</button>
    </div>
  </article>`
}

function heroHtml(item) {
  const showZh = state.translate && item.titleZh && item.lang !== 'zh'
  const title = showZh ? item.titleZh : item.title
  const zhSummary = state.translate ? item.summaryZh : ''
  const clusterDeck = item.cluster && item.cluster.size > 1
    ? `${item.cluster.sources.slice(0, 3).join('、')} 等 ${item.cluster.size} 家媒体同时报道`
    : ''
  const deck = zhSummary || (item.lang === 'zh' ? item.summary : '') || clusterDeck
  return `<a class="hero" href="#/story/${item.id}" style="--c:var(--${item.category})">
    <div class="hero-top">${catPill(item.category)}<span class="hero-time">${timeAgo(item.published)}</span></div>
    <h1 class="hero-title" data-tid="${item.id}" ${!showZh && item.lang === 'en' ? 'lang="en"' : ''}>${esc(title)}</h1>
    ${item.lang === 'en' && showZh ? `<div class="hero-en" lang="en">${esc(item.title)}</div>` : ''}
    ${deck ? `<p class="hero-deck" data-sid="${item.id}">${esc(deck)}</p>` : ''}
    <div class="hero-foot">
      <span class="src">${esc(item.source)}</span><span class="dot-sep"></span>
      <span>${timeAgo(item.published)}</span>
      ${item.cluster && item.cluster.size > 1 ? `<span class="dot-sep"></span><span class="heat">${item.cluster.size} 家媒体</span>` : ''}
      <span class="hero-arrow">→</span>
    </div>
  </a>`
}

function miniHtml(item) {
  const showZh = state.translate && item.titleZh && item.lang !== 'zh'
  const title = showZh ? item.titleZh : item.title
  return `<a class="mini" href="#/story/${item.id}" style="--c:var(--${item.category})">
    <div>
      <div class="cat-line"><i></i>${esc(catOf(item.category).label)} · ${esc(item.source)}</div>
      <div class="mini-title" data-tid="${item.id}" ${!showZh && item.lang === 'en' ? 'lang="en"' : ''}>${esc(title)}</div>
    </div>
    <div class="mini-meta">${timeAgo(item.published)}${item.cluster && item.cluster.size > 1 ? ` · ${item.cluster.size} 家媒体` : ''}</div>
  </a>`
}

function topicCard(t, i) {
  const showZh = state.translate && t.titleZh
  const title = showZh ? t.titleZh : t.title
  return `<a class="topic" href="#/topic/${t.id}" style="--c:var(--${t.category})">
    <div class="topic-rank">${String(t.rank || i + 1).padStart(2, '0')}</div>
    <div class="topic-title" data-htid="${t.id}" ${!showZh ? 'lang="en"' : ''}>${esc(title)}</div>
    <div class="topic-meta"><span>${esc(catOf(t.category).label)}</span><span class="dot-sep"></span><span>${t.size} 家媒体</span><span class="topic-heat">${t.heat}</span></div>
  </a>`
}

function syncBarHtml() {
  const s = state.boot?.sync
  if (!s?.syncing) return ''
  const pct = s.total ? Math.round((s.done / s.total) * 100) : 0
  return `<div class="sync-bar" id="syncBar">
    <span>正在采集 ${s.done || 0}/${s.total || 0}</span>
    <span class="track"><i style="width:${pct}%"></i></span>
  </div>`
}

/* ───────────────────────── 首页 ───────────────────────── */

function renderHome() {
  if (!state.boot) {
    $('#app').innerHTML = `<div class="skel"><div class="sk hero"></div><div class="sk line w60"></div><div class="sk card"></div><div class="sk card"></div></div>`
    return
  }
  if (!state.edition) {
    if (state.boot.sync?.syncing || (state.boot.stats?.total || 0) === 0) return renderCollecting()
    return renderNoEdition()
  }

  const ed = state.edition
  const d = new Date(`${ed.date}T12:00:00`)
  const edWeek = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
  const past = ed.date !== state.boot.today
  const lead = ed.lead?.[0]
  const minis = (ed.lead || []).slice(1, 3)
  const stats = ed.stats || {}
  const hot = state.hot || []

  const sections = (ed.sections || []).map((s, i, arr) => sectionHtml(s, i)).join('')

  $('#app').innerHTML = `
    <div class="dateline">
      <div><b>${d.getMonth() + 1} 月 ${d.getDate()} 日</b> 星期${edWeek} · <span class="issue">${past ? '昨日晨报 · ' : ''}第 ${String(ed.issue || 1).padStart(3, '0')} 期</span></div>
      <span>${stats.sources || 0} 家媒体</span>
    </div>
    ${syncBarHtml()}
    ${lead ? heroHtml(lead) : ''}
    ${minis.length ? `<div class="mini-grid">${minis.map(miniHtml).join('')}</div>` : ''}
    <div class="kpis">
      <div class="kpi"><b>${stats.sources || 0}</b><span>家媒体</span></div>
      <div class="kpi"><b>${stats.items || 0}</b><span>条报道</span></div>
      <div class="kpi"><b>${stats.clusters || 0}</b><span>个热点</span></div>
    </div>
    ${hot.length ? `<section class="section">
      <div class="section-head"><div class="section-zh">正在发生</div><div class="section-en">HOT NOW</div><a class="section-more" href="#/feed">实时 →</a></div>
      <div class="hscroll">${hot.slice(0, 8).map(topicCard).join('')}</div>
    </section>` : ''}
    ${sections}
    <div class="foot-note">每天 05:00 自动汇编 · 标题经机器翻译，仅供参考<br>数据来自公开 RSS，版权归原作者</div>`

  afterRender()
}

function sectionHtml(s, i) {
  const items = s.items || []
  if (!items.length) return ''
  const shown = items.slice(0, 3)
  return `<section class="section">
    <div class="section-head">
      <div class="section-zh">${esc(s.label)}</div>
      <div class="section-en">${esc(s.en)}</div>
      <span class="section-meta">${items.length} 则</span>
      <a class="section-more" href="#/feed/${s.key}">全部</a>
    </div>
    <div class="group">${shown.map(rowHtml).join('')}</div>
  </section>`
}

function renderCollecting() {
  const s = state.boot?.sync || {}
  const pct = s.total ? Math.round((s.done / s.total) * 100) : 0
  $('#app').innerHTML = `
    <div class="empty" style="padding-top:40px">
      <div class="em">晨</div>
      <b>正在汇编今天的晨报</b>
      <p>首次运行需要连接 50 多个全球信源，大约 1 分钟。<br>采集完成后会自动出现。</p>
      <div class="sync-bar" style="margin-top:22px;text-align:left">
        <span class="mono">${s.done || 0}/${s.total || 53}</span>
        <span class="track"><i style="width:${pct}%"></i></span>
      </div>
    </div>`
  if (!state.polling) pollSync()
}

function renderNoEdition() {
  $('#app').innerHTML = `
    <div class="empty">
      <div class="em">晨</div>
      <b>今日晨报尚未汇编</b>
      <p>每天凌晨 5:00 生成当日期刊。<br>现在可以先看实时流。</p>
      <a class="btn btn-primary" style="margin-top:22px;display:inline-flex;width:auto;padding:0 22px" href="#/feed">打开实时流</a>
    </div>`
}

/* ───────────────────────── 实时流 ───────────────────────── */

async function renderFeedView(cat) {
  if (cat && cat !== state.feed.cat) {
    state.feed.cat = cat
    state.feed.items = []
  }
  const app = $('#app')
  app.innerHTML = `${filtersHtml()}
    <div class="feed-list">${'<div class="sk card"></div>'.repeat(5)}</div>`
  bindFilters()
  try {
    await loadFeed({ reset: true })
  } catch {
    app.innerHTML = filtersHtml() + `<div class="empty"><div class="em">!</div><b>加载失败</b><p>请稍后下拉刷新</p></div>`
    bindFilters()
    return
  }
  renderFeedList()
}

function filtersHtml() {
  const cats = [{ key: 'all', label: '全部' }, ...Object.entries(CATS).map(([key, v]) => ({ key, label: v.label }))]
  return `<div class="filters" id="filters">
    ${cats.map((c) => `<button class="chip ${state.feed.cat === c.key ? 'on' : ''}" data-filter-cat="${c.key}">${c.label}</button>`).join('')}
    <button class="chip ghost ${state.feed.unread ? 'on' : ''}" data-filter-unread="1">仅未读</button>
    <button class="chip ghost ${state.feed.lang === 'zh' ? 'on' : ''}" data-filter-lang="zh">中文</button>
    <button class="chip ghost ${state.feed.lang === 'en' ? 'on' : ''}" data-filter-lang="en">英文</button>
  </div>`
}

function bindFilters() {
  const box = $('#filters')
  if (!box) return
  box.addEventListener('click', async (e) => {
    const cat = e.target.closest('[data-filter-cat]')
    const unread = e.target.closest('[data-filter-unread]')
    const lang = e.target.closest('[data-filter-lang]')
    if (cat) {
      state.feed.cat = cat.dataset.filterCat
      location.hash = state.feed.cat === 'all' ? '#/feed' : `#/feed/${state.feed.cat}`
      return
    }
    if (unread) { state.feed.unread = !state.feed.unread; state.feed.items = []; renderFeedView() }
    if (lang) {
      state.feed.lang = state.feed.lang === lang.dataset.filterLang ? 'all' : lang.dataset.filterLang
      state.feed.items = []
      renderFeedView()
    }
  })
}

async function loadFeed({ reset = false, append = false } = {}) {
  if (state.feed.loading) return
  state.feed.loading = true
  try {
    const offset = reset || !append ? 0 : state.feed.items.length
    const params = new URLSearchParams({
      view: 'all',
      cat: state.feed.cat,
      lang: state.feed.lang,
      unread: state.feed.unread ? '1' : '0',
      limit: '20',
      offset: String(offset),
    })
    const data = await getJSON(`/api/feed?${params}`)
    const items = data.items || []
    items.forEach(indexItem)
    state.feed.items = append ? state.feed.items.concat(items) : items
    state.feed.total = data.total || 0
    state.feed.hasMore = !!data.hasMore
  } finally {
    state.feed.loading = false
  }
}

function feedListHtml() {
  let lastDay = ''
  return state.feed.items.map((it) => {
    const day = dayLabel(it.published)
    const divider = day !== lastDay ? `<div class="day-divider">${day}</div>` : ''
    lastDay = day
    return divider + feedCardHtml(it)
  }).join('')
}

function renderFeedList() {
  const app = $('#app')
  app.innerHTML = `${filtersHtml()}
    <div class="feed-list" id="feedList">${feedListHtml()}</div>
    ${state.feed.hasMore ? `<button class="load-more" id="loadMore">载入更多（还有 ${state.feed.total - state.feed.items.length} 条）</button>` : `<div class="foot-note">已经到底了 · 共 ${state.feed.total} 条</div>`}
    <div id="sentinel" style="height:1px"></div>`
  bindFilters()
  $('#loadMore')?.addEventListener('click', loadMoreFeed)
  observeSentinel()
  translateVisible(app)
  if (!state.feed.items.length) {
    app.innerHTML = filtersHtml() + `<div class="empty"><div class="em">—</div><b>这里还没有内容</b><p>换个栏目，或者稍后下拉刷新</p></div>`
    bindFilters()
  }
}

async function loadMoreFeed() {
  if (!state.feed.hasMore || state.feed.loading) return
  await loadFeed({ append: true })
  renderFeedList()
}

function observeSentinel() {
  state.observer?.disconnect()
  const sentinel = $('#sentinel')
  if (!sentinel || !state.feed.hasMore) return
  state.observer = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) loadMoreFeed()
  }, { rootMargin: '300px' })
  state.observer.observe(sentinel)
}

/* ───────────────────────── 收藏 ───────────────────────── */

/* ───────────────────────── 搜索 ───────────────────────── */

function renderSearch() {
  $('#app').innerHTML = `<div class="searchbar">
    ${icon('search')}
    <input id="q" type="search" inputmode="search" autocomplete="off" spellcheck="false" aria-label="搜索资讯" placeholder="搜索标题、媒体、关键词" value="${esc(state.search || '')}" />
    <button class="search-cancel" data-act="back">取消</button>
  </div>
  <div id="searchResults"></div>`

  const input = $('#q')
  const results = $('#searchResults')
  let timer = null

  const showHint = () => {
    results.innerHTML = `<div class="empty"><div class="em">搜</div><b>搜索今日资讯</b><p>试试「美联储」「AI」「小说」「Nvidia」</p></div>`
  }
  const run = async () => {
    const q = input.value.trim()
    state.search = q
    if (!q) return showHint()
    results.innerHTML = `<div class="sk card" style="margin-top:12px"></div><div class="sk card" style="margin-top:10px"></div>`
    try {
      const data = await getJSON(`/api/feed?view=all&q=${encodeURIComponent(q)}&limit=40`)
      const items = data.items || []
      items.forEach(indexItem)
      if (!items.length) {
        results.innerHTML = `<div class="empty"><div class="em">—</div><b>没有找到「${esc(q)}」</b><p>换个更短的关键词试试</p></div>`
        return
      }
      results.innerHTML = `<div class="dateline" style="margin-top:14px"><div>找到 <b>${data.total}</b> 条</div><span>${esc(q)}</span></div>
        <div class="group" style="margin-top:10px">${items.map(rowHtml).join('')}</div>`
      translateVisible(results)
    } catch {
      results.innerHTML = `<div class="empty"><div class="em">!</div><b>搜索失败</b><p>检查网络后重试</p></div>`
    }
  }

  input.addEventListener('input', () => {
    clearTimeout(timer)
    timer = setTimeout(run, 300)
  })
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); clearTimeout(timer); run(); input.blur() }
  })
  setTimeout(() => input.focus(), 80)
  if (state.search) run()
  else showHint()
}

async function renderSaved() {  const app = $('#app')
  app.innerHTML = `<div class="skel"><div class="sk card"></div><div class="sk card"></div><div class="sk card"></div></div>`
  try {
    const data = await getJSON('/api/feed?view=starred&limit=80')
    const items = data.items || []
    items.forEach(indexItem)
    if (!items.length) {
      app.innerHTML = `<div class="empty"><div class="em">☆</div><b>还没有收藏</b><p>在资讯卡片右下角点星标，<br>就能把重要内容留在这里慢慢读。</p><a class="btn btn-primary" style="margin-top:22px;display:inline-flex;width:auto;padding:0 22px" href="#/feed">去实时流看看</a></div>`
      return
    }
    app.innerHTML = `<div class="dateline"><div><b>${items.length}</b> 条收藏</div><span>${data.total || items.length} 条</span></div>
      <div class="group" style="margin-top:12px">${items.map(rowHtml).join('')}</div>`
    translateVisible(app)
  } catch {
    app.innerHTML = `<div class="empty"><div class="em">!</div><b>加载失败</b><p>下拉刷新试试</p></div>`
  }
}

/* ───────────────────────── 我的 ───────────────────────── */

function readProgress() {
  const items = editionItems()
  const read = items.filter((it) => state.items.get(it.id)?.read).length
  return { read, total: items.length, pct: items.length ? read / items.length : 0 }
}

function renderMe() {
  const b = state.boot
  if (!b) return
  const prog = readProgress()
  const r = 20
  const c = 2 * Math.PI * r
  const offset = c * (1 - prog.pct)
  const feeds = b.feeds || []
  const online = feeds.filter((f) => f.lastOk && f.lastOk > Date.now() - 86400e3).length
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone
  const edDate = state.edition ? new Date(`${state.edition.date}T12:00:00`) : new Date(b.now)
  const issue = String(state.edition?.issue || 1).padStart(3, '0')

  $('#app').innerHTML = `
    <div class="profile">
      <div class="profile-mark">晨</div>
      <div class="profile-info">
        <b>晨读</b>
        <p>${state.edition && state.edition.date !== b.today ? '昨日 · ' : ''}第 ${issue} 期 · ${edDate.getMonth() + 1} 月 ${edDate.getDate()} 日</p>
      </div>
      <div class="ring" title="本期阅读进度">
        <svg width="50" height="50" viewBox="0 0 50 50">
          <circle cx="25" cy="25" r="${r}" stroke="var(--line)" stroke-width="3" fill="none"/>
          <circle cx="25" cy="25" r="${r}" stroke="var(--accent)" stroke-width="3" fill="none"
            stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"/>
        </svg>
        <span>${Math.round(prog.pct * 100)}%</span>
      </div>
    </div>
    <div class="dateline" style="margin-top:12px"><div>本期已读 <b>${prog.read}</b> / ${prog.total} 则</div><span>${b.stats?.starred || 0} 条收藏</span></div>

    <div class="settings">
      <div class="set-group">
        <button class="set-row" data-act="toggle-translate">
          <span class="set-icon">${icon('globe')}</span>
          <span class="set-label">中文标题<small>英文报道自动翻译，原文保留</small></span>
          <span class="switch" aria-checked="${state.translate}"><i></i></span>
        </button>
        <button class="set-row" data-act="toggle-theme">
          <span class="set-icon">${icon(state.theme === 'dark' ? 'moon' : 'sun')}</span>
          <span class="set-label">深色外观<small>${state.theme === 'dark' ? '当前：深色' : '当前：浅色'}</small></span>
          <span class="switch" aria-checked="${state.theme === 'dark'}"><i></i></span>
        </button>
        <button class="set-row" data-act="toggle-notify">
          <span class="set-icon">${icon('bell')}</span>
          <span class="set-label">资讯提醒<small>页面在后台时提醒（需保持打开）</small></span>
          <span class="switch" aria-checked="${state.notify}"><i></i></span>
        </button>
      </div>

      <div class="set-group" style="margin-top:12px">
        <button class="set-row" data-act="refresh-now">
          <span class="set-icon">${icon('refresh')}</span>
          <span class="set-label">立即刷新<small>${b.sync?.lastSync ? `上次 ${timeAgo(b.sync.lastSync.at)}` : '尚未同步'}</small></span>
          <span class="set-value">${b.sync?.syncing ? '采集中' : '刷新'}</span>
        </button>
        <button class="set-row" data-act="rebuild">
          <span class="set-icon">${icon('sparkle')}</span>
          <span class="set-label">重新汇编晨报<small>用当前最新内容重排本期</small></span>
          <span class="set-value">→</span>
        </button>
        <button class="set-row" data-act="sources">
          <span class="set-icon">${icon('globe')}</span>
          <span class="set-label">资讯来源<small>${online} / ${feeds.length} 个源在线</small></span>
          <span class="set-value">${feeds.length}</span>
        </button>
        <a class="set-row" href="#/feed">
          <span class="set-icon">${icon('grid')}</span>
          <span class="set-label">实时流<small>全部栏目与筛选</small></span>
          <span class="set-value">→</span>
        </a>
      </div>
    </div>

    ${standalone ? '' : `<div class="install-card">
      <b>把它装到桌面</b>
      <p>像 App 一样全屏打开，不用每次输网址。${ios ? '在 Safari 中点「分享」→「添加到主屏幕」。' : '在浏览器菜单里选择「安装应用」或「添加到主屏幕」。'}</p>
      <button class="btn btn-primary" data-act="install" style="width:100%">${icon('download')} 安装到桌面</button>
    </div>`}

    <div class="foot-note">
      晨读 v1.1 · 本地运行 · 数据不出内网<br>
      标题译文来自 Google 翻译公共接口，仅供参考<br>
      <span style="color:var(--faint)">云端版 · 数据每 20 分钟更新</span>
    </div>`
}

/* ───────────────────────── 详情 ───────────────────────── */

async function renderStory(id) {
  const app = $('#app')
  app.innerHTML = `<div class="skel"><div class="sk line w60"></div><div class="sk hero" style="height:180px"></div><div class="sk card"></div></div>`
  let item = state.items.get(id)
  try {
    if (!item) {
      const data = await getJSON(`/api/items/${encodeURIComponent(id)}`)
      item = indexItem(data.item)
    }
  } catch {
    app.innerHTML = `<div class="empty"><div class="em">!</div><b>这条资讯已不在库里</b><p>可能已经过期或被清理。</p><a class="btn btn-primary" style="margin-top:22px;display:inline-flex;width:auto;padding:0 22px" href="#/home">返回晨报</a></div>`
    return
  }
  if (!item) return
  markRead(item.id)
  renderAppbar()

  let cluster = null
  if (item.cluster?.id) {
    try { cluster = await getJSON(`/api/cluster?id=${encodeURIComponent(item.cluster.id)}`) } catch {}
  }

  const showZh = state.translate && item.titleZh && item.lang !== 'zh'
  const summary = (state.translate && item.summaryZh) ? item.summaryZh : (item.summary || '')
  const coverage = (cluster?.items || []).slice(0, 12)
  const more = editionItems().filter((x) => x.category === item.category && x.id !== item.id).slice(0, 3)

  app.innerHTML = `
    <div class="detail-hero">
      <div class="detail-kicker">${catPill(item.category)}<span>${timeAgo(item.published)}</span></div>
      <h1 class="detail-title" data-tid="${item.id}" ${!showZh && item.lang === 'en' ? 'lang="en"' : ''}>${esc(showZh ? item.titleZh : item.title)}</h1>
      ${item.lang === 'en' && showZh ? `<div class="detail-en" lang="en">${esc(item.title)}</div>` : ''}
      <div class="detail-meta">
        ${avatarHtml(item)}
        <span>${esc(item.source)}</span><span class="dot-sep"></span>
        <span>${new Date(item.published).getMonth() + 1} 月 ${new Date(item.published).getDate()} 日 ${timeShort(item.published)}</span>
        ${item.cluster && item.cluster.size > 1 ? `<span class="dot-sep"></span><span class="heat">${item.cluster.size} 家媒体报道</span>` : ''}
      </div>
      <div class="detail-summary" data-sid="${item.id}">${esc(summary || '这条报道没有提供摘要，点开原文查看完整内容。')}</div>
    </div>
    ${coverage.length > 1 ? `<div class="cluster-box">
      <div class="cluster-head"><b>同一事件 · ${coverage.length} 家媒体</b><span>标题自动聚类</span></div>
      <div class="coverage">
        ${coverage.map((it) => `<a class="coverage-item" href="${/^https?:\/\//i.test(it.url) ? esc(it.url) : '#'}" target="_blank" rel="noopener">
          <div class="cm"><span>${esc(it.source)}</span><span>·</span><span>${timeAgo(it.published)}</span></div>
          <div class="ct">${esc(it.title)}</div>
        </a>`).join('')}
      </div>
    </div>` : more.length ? `<div class="cluster-box">
      <div class="cluster-head"><b>继续阅读 · ${esc(catOf(item.category).label)}</b><span>本期</span></div>
      <div class="group">${more.map(rowHtml).join('')}</div>
    </div>` : ''}
    <div class="foot-note">译文与聚类均由程序自动完成，可能有个别偏差</div>`

  document.body.classList.add('detail')
  const bar = document.createElement('div')
  bar.className = 'actionbar'
  bar.id = 'actionbar'
  bar.innerHTML = `
    <button class="btn" data-act="star" data-id="${item.id}" id="barStar" style="flex:1">
      ${icon(item.starred ? 'starFill' : 'star')} <span>${item.starred ? '已收藏' : '收藏'}</span>
    </button>
    <a class="btn btn-primary" style="flex:1.4" href="${/^https?:\/\//i.test(item.url) ? esc(item.url) : '#'}" target="_blank" rel="noopener">${icon('external')} 打开原文</a>`
  app.appendChild(bar)

  if (item.lang === 'en' && state.translate && !item.summaryZh && item.summary) {
    translateOne(item.id, { summary: true }).then(() => {
      const el = document.querySelector(`[data-sid="${item.id}"]`)
      if (el && state.items.get(item.id)?.summaryZh) el.textContent = state.items.get(item.id).summaryZh
    })
  }
  translateVisible(app)
}

async function renderTopic(id) {
  const app = $('#app')
  app.innerHTML = `<div class="skel"><div class="sk line w60"></div><div class="sk hero" style="height:140px"></div></div>`
  let c
  try {
    c = await getJSON(`/api/cluster?id=${encodeURIComponent(id)}`)
  } catch {
    app.innerHTML = `<div class="empty"><div class="em">—</div><b>这个话题刚刚更新</b><p>热点榜每十分钟重算一次，回首页再试。</p><a class="btn btn-primary" style="margin-top:22px;display:inline-flex;width:auto;padding:0 22px" href="#/home">返回</a></div>`
    return
  }
  const items = (c.items || []).slice().sort((a, b) => b.published - a.published)
  const title = (state.translate && c.titleZh) ? c.titleZh : c.title
  app.innerHTML = `
    <div class="detail-hero">
      <div class="detail-kicker">${catPill(c.category)}<span>热度 ${c.heat}</span></div>
      <h1 class="detail-title">${esc(title)}</h1>
      ${c.titleZh ? `<div class="detail-en" lang="en">${esc(c.title)}</div>` : ''}
      <div class="detail-meta">
        <span>${c.sources.length} 个信源</span><span class="dot-sep"></span>
        <span>${items.length} 篇报道</span><span class="dot-sep"></span>
        <span>最早 ${new Date(Math.min(...items.map((i) => i.published))).getMonth() + 1} 月 ${new Date(Math.min(...items.map((i) => i.published))).getDate()} 日</span>
      </div>
    </div>
    <div class="cluster-box">
      <div class="cluster-head"><b>各家报道</b><span>${items.length} 篇</span></div>
      <div class="coverage">
        ${items.map((it) => `<a class="coverage-item" href="${/^https?:\/\//i.test(it.url) ? esc(it.url) : '#'}" target="_blank" rel="noopener">
          <div class="cm"><span>${esc(it.source)}</span><span>·</span><span>${timeAgo(it.published)}</span></div>
          <div class="ct">${esc(it.title)}</div>
        </a>`).join('')}
      </div>
    </div>`
  if (!c.titleZh && state.translate) {
    const rep = c.rep || items[0]?.id
    if (rep) {
      translateOne(rep).then((r) => {
        if (r?.titleZh) {
          const h = $('.detail-title')
          if (h) h.textContent = r.titleZh
        }
      })
    }
  }
}

/* ───────────────────────── 翻译 ───────────────────────── */

const translating = new Set()
const translateFailed = new Set()
async function translateVisible(root = document) {
  if (!state.translate) return
  const els = [...root.querySelectorAll('[data-tid]')]
  const ids = [...new Set(els.map((e) => e.dataset.tid).filter(Boolean))]
  const need = ids.filter((id) => {
    const it = state.items.get(id)
    return it && it.lang !== 'zh' && !it.titleZh && !translating.has(id) && !translateFailed.has(id)
  })
  if (!need.length) return
  const batch = need.slice(0, 25)
  batch.forEach((id) => translating.add(id))
  try {
    const { results } = await postJSON('/api/translate', { ids: batch })
    for (const [id, r] of Object.entries(results || {})) {
      const it = state.items.get(id)
      if (it && r.titleZh) {
        it.titleZh = r.titleZh
        updateTitleEls(id)
      }
    }
    for (const id of batch) {
      const it = state.items.get(id)
      if (it && !it.titleZh) translateFailed.add(id)
    }
  } catch {
    batch.forEach((id) => translateFailed.add(id))
  } finally {
    batch.forEach((id) => translating.delete(id))
    const more = need.some((id) => !state.items.get(id)?.titleZh && !translateFailed.has(id))
    if (more) setTimeout(() => translateVisible(root), 350)
  }
}

function updateTitleEls(id) {
  const it = state.items.get(id)
  if (!it?.titleZh) return
  for (const el of $$(`[data-tid="${id}"]`)) {
    el.textContent = it.titleZh
    el.removeAttribute('lang')
  }
}

async function translateOne(id, { summary = false } = {}) {
  try {
    const { results } = await postJSON('/api/translate', { ids: [id], summaries: summary })
    const r = results?.[id]
    const it = state.items.get(id)
    if (it && r?.titleZh) it.titleZh = r.titleZh
    if (it && r?.summaryZh) it.summaryZh = r.summaryZh
    return r || null
  } catch {
    return null
  }
}

/* ───────────────────────── 操作 ───────────────────────── */

async function toggleStar(id) {
  const it = state.items.get(id)
  if (!it) return
  it.starred = !it.starred
  haptic()
  for (const btn of $$(`[data-act="star"][data-id="${id}"]`)) {
    btn.classList.toggle('on', it.starred)
    if (btn.id === 'barStar') btn.innerHTML = `${icon(it.starred ? 'starFill' : 'star')} <span>${it.starred ? '已收藏' : '收藏'}</span>`
    else btn.innerHTML = icon(it.starred ? 'starFill' : 'star')
  }
  const top = $('#topStar')
  if (top && top.dataset.id === id) {
    top.classList.toggle('accent', it.starred)
    top.innerHTML = icon(it.starred ? 'starFill' : 'star')
  }
  if (state.boot?.stats) state.boot.stats.starred = Math.max(0, (state.boot.stats.starred || 0) + (it.starred ? 1 : -1))
  updateTabbar()
  toast(it.starred ? '已收藏' : '已取消收藏', 1200)
  postJSON(`/api/items/${id}`, { starred: it.starred }).catch(() => {})
  if (state.route.name === 'saved' && !it.starred) renderSaved()
}

function markRead(id) {
  const it = state.items.get(id)
  if (!it || it.read) return
  it.read = true
  for (const row of $$(`.row[data-row="${id}"]`)) row.classList.add('is-read')
  postJSON(`/api/items/${id}`, { read: true }).catch(() => {})
}

async function shareStory(id) {
  const it = state.items.get(id)
  if (!it) {
    try {
      if (navigator.share) await navigator.share({ title: '晨读 · 热点', url: location.href })
      else {
        await navigator.clipboard.writeText(location.href)
        toast('链接已复制')
      }
    } catch {}
    return
  }
  const payload = { title: it.titleZh || it.title, text: `${it.source} · ${it.titleZh || it.title}`, url: it.url }
  try {
    if (navigator.share) await navigator.share(payload)
    else {
      await navigator.clipboard.writeText(`${payload.title}\n${payload.url}`)
      toast('链接已复制')
    }
  } catch {}
}

/* ───────────────────────── 弹层 ───────────────────────── */

function openSheet(html) {
  $('#sheetBody').innerHTML = html
  $('#sheet').hidden = false
  document.body.style.overflow = 'hidden'
}
function closeSheet() {
  $('#sheet').hidden = true
  document.body.style.overflow = ''
}

function openSources() {
  const feeds = state.boot?.feeds || []
  const groups = {}
  for (const f of feeds) (groups[f.category] ||= []).push(f)
  openSheet(`
    <h3>资讯来源</h3>
    <p>${feeds.filter((f) => !f.lastError).length} / ${feeds.length} 个源正常。个别源会因网络波动短暂失败，下一轮自动恢复。</p>
    <div class="sheet-list">
      ${Object.entries(groups).map(([cat, list]) => `
        <div style="margin-top:16px">
          <div class="mono" style="font-size:9px;letter-spacing:.2em;color:var(--faint);margin-bottom:6px">${esc(catOf(cat).label)}</div>
          <div class="group">
            ${list.map((f) => `<div class="row" style="padding:10px 14px">
              <span class="avatar" style="width:28px;height:28px;border-radius:9px;font-size:10px;--c:var(--${cat})">${esc(initial(f.name))}</span>
              <span class="row-main"><span class="row-title" style="font-size:12.5px;-webkit-line-clamp:1">${esc(f.name)}</span></span>
              <span class="mono" style="font-size:9px;color:${f.lastError ? 'var(--accent)' : 'var(--faint)'}">${f.lastError ? '异常' : (f.lastCount || 0) + ' 条'}</span>
            </div>`).join('')}
          </div>
        </div>`).join('')}
    </div>`)
}

function openInstall() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone
  openSheet(`
    <h3>安装到手机桌面</h3>
    <p>${standalone ? '已经在独立窗口里运行，无需再次安装。' : ios
      ? '在 Safari 中点击底部的「分享」按钮，然后选择「添加到主屏幕」。安装后可以全屏打开，并接收资讯提醒。'
      : '在浏览器右上角菜单里选择「安装应用」或「添加到主屏幕」。Chrome / Edge 会把它当作 App 安装。'}</p>
    ${state.installEvent ? `<button class="btn btn-primary" style="width:100%;margin-top:16px" data-act="install-prompt">立即安装</button>` : ''}
    <div class="foot-note" style="text-align:left;margin-top:18px">安装后：独立图标 · 全屏无地址栏 · 后台可提醒（取决于系统）</div>`)
}

function openAbout() {
  openSheet(`
    <h3>关于晨读</h3>
    <p>晨读把全球 50 多家媒体的公开 RSS 汇总成一份每天早上可读的简报。所有数据保存在你自己的电脑上，手机通过加密隧道或局域网访问。</p>
    <div class="set-group" style="margin-top:16px">
      <div class="set-row"><span class="set-icon">${icon('globe')}</span><span class="set-label">资讯源<small>53 个公开 RSS</small></span></div>
      <div class="set-row"><span class="set-icon">${icon('sparkle')}</span><span class="set-label">译文<small>Google 翻译公共接口</small></span></div>
      <div class="set-row"><span class="set-icon">${icon('info')}</span><span class="set-label">版本<small>v1.1 · 本地优先</small></span></div>
    </div>`)
}

/* ───────────────────────── 数据加载 ───────────────────────── */

async function refreshAll({ silent = false } = {}) {
  const t = Date.now()
  const [b, h] = await Promise.all([
    getJSON(`/api/bootstrap?t=${t}`),
    getJSON(`/api/clusters?limit=10&t=${t}`).catch(() => ({ hot: [] })),
  ])
  state.boot = b
  state.edition = b.edition
  indexEdition(b.edition)
  state.hot = h.hot || []
  state.stamp = b.stamp || null
  state.today = b.stats?.today || 0
  state.lastRefresh = Date.now()
  setLive(true)
  updateTabbar()
  if (!silent && state.route.name === 'home') renderHome()
}

async function pollSync() {
  if (state.polling) return
  state.polling = true
  try {
    while (true) {
      const s = await getJSON('/api/status')
      if (state.boot?.sync) {
        state.boot.sync = { ...state.boot.sync, syncing: s.syncing, done: s.done, total: s.total }
      }
      const bar = $('#syncBar')
      if (bar && s.total) {
        const pct = Math.round((s.done / s.total) * 100)
        bar.querySelector('.track i').style.width = pct + '%'
        bar.querySelector('span').textContent = `正在采集 ${s.done}/${s.total}`
      }
      if (!s.syncing) break
      await sleep(1600)
    }
    await refreshAll({ silent: true })
    state.polling = false
    if (state.route.name === 'home') {
      if (!state.edition) renderNoEdition()
      else renderHome()
    }
    toast('今日晨报已就绪')
  } catch {
    state.polling = false
    setTimeout(() => pollSync(), 4000)
  }
}

/* ───────────────────────── 实时 ───────────────────────── */

function setLive(on) {
  state.live = on
  const pill = $('#livePill')
  if (pill) {
    pill.classList.toggle('off', !on)
  }
}

function connectSSE() {
  if (!('EventSource' in window)) { setLive(false); return }
  let es
  try { es = new EventSource('/api/stream') } catch { setLive(false); return }
  es.addEventListener('hello', (e) => {
    setLive(true)
    try { state.stamp = JSON.parse(e.data).stamp } catch {}
  })
  es.addEventListener('tick', (e) => {
    setLive(true)
    let d
    try { d = JSON.parse(e.data) } catch { return }
    if (!d.stamp || d.stamp === state.stamp) return
    state.stamp = d.stamp
    onNewContent(d)
  })
  es.onopen = () => setLive(true)
  es.onerror = () => {}
}

function startPulse() {
  setInterval(async () => {
    if (document.visibilityState !== 'visible') return
    try {
      const p = await getJSON(`/api/pulse?t=${Date.now()}`)
      setLive(true)
      if (p.syncing && !state.polling) pollSync()
      if (p.edition && state.edition && p.edition.date !== state.edition.date) {
        await refreshAll({ silent: true })
        await route()
        return
      }
      if (p.stamp && p.stamp !== state.stamp) {
        state.stamp = p.stamp
        onNewContent({ stats: p.stats || {} })
      }
    } catch {
      setLive(false)
    }
  }, 20000)
}

function onNewContent(d) {
  const today = d.stats?.today || 0
  const add = Math.max(0, today - state.today)
  state.today = today
  state.newCount = add || 1
  const pill = $('#newPill')
  if (pill) {
    pill.textContent = add ? `+${add} 条新资讯 · 点击更新` : '有新资讯 · 点击更新'
    pill.hidden = false
  }
  if (state.notify && document.visibilityState === 'hidden') {
    const body = add ? `新增 ${add} 条报道，点击查看` : '有新的资讯更新'
    navigator.serviceWorker?.ready
      .then((reg) => reg.showNotification('晨读', { body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: 'dawn-news' }))
      .catch(() => {})
  }
}

async function enableNotify() {
  if (!('Notification' in window)) return toast('当前浏览器不支持通知')
  const perm = await Notification.requestPermission()
  state.notify = perm === 'granted'
  localStorage.setItem('dawn.m.notify', state.notify ? '1' : '0')
  toast(state.notify ? '已开启：页面在后台时会提醒' : '通知权限未开启')
  if (state.route.name === 'me') renderMe()
}

/* ───────────────────────── 路由 ───────────────────────── */

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '')
  const [name, arg] = raw.split('/')
  return { name: name || 'home', arg: arg ? decodeURIComponent(arg) : '' }
}

async function route() {
  const { name, arg } = parseHash()
  state.route = { name, arg }
  document.body.classList.toggle('detail', name === 'story' || name === 'topic')
  $('#actionbar')?.remove()
  updateTabbar()
  renderAppbar()
  if (name === 'story') await renderStory(arg)
  else if (name === 'topic') await renderTopic(arg)
  else if (name === 'feed') await renderFeedView(arg)
  else if (name === 'search') renderSearch()
  else if (name === 'saved') await renderSaved()
  else if (name === 'me') renderMe()
  else renderHome()
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
}

/* ───────────────────────── 下拉刷新 ───────────────────────── */

function setupPullToRefresh() {
  const ptr = $('#ptr')
  let start = null
  let pulled = 0
  const enabled = () => !document.body.classList.contains('detail')
  window.addEventListener('touchstart', (e) => {
    if (!enabled() || window.scrollY > 0 || e.touches.length !== 1) return
    start = e.touches[0].clientY
    pulled = 0
  }, { passive: true })
  window.addEventListener('touchmove', (e) => {
    if (start == null) return
    const dy = e.touches[0].clientY - start
    if (dy <= 0 || window.scrollY > 0) { start = null; ptr.classList.remove('show'); return }
    pulled = Math.min(90, dy * 0.55)
    if (pulled > 6) {
      e.preventDefault()
      ptr.classList.add('show')
      ptr.classList.toggle('ready', pulled >= 50)
      ptr.querySelector('.ptr-text').textContent = pulled >= 50 ? '松手刷新' : '下拉刷新'
      ptr.style.transform = `translate(-50%, ${Math.min(18, pulled * 0.2)}px)`
    }
  }, { passive: false })
  window.addEventListener('touchend', async () => {
    if (start == null) return
    start = null
    const go = pulled >= 50
    pulled = 0
    ptr.classList.remove('ready')
    ptr.style.transform = ''
    if (go) {
      ptr.classList.add('show')
      ptr.querySelector('.ptr-text').textContent = '刷新中'
      try {
        await refreshAll({ silent: true })
        await route()
        toast('已更新', 1200)
      } catch { toast('刷新失败，请检查连接') }
      ptr.classList.remove('show')
    } else {
      ptr.classList.remove('show')
    }
  })
}

/* ───────────────────────── 事件 ───────────────────────── */

function bindEvents() {
  document.addEventListener('click', async (e) => {
    const t = e.target.closest('[data-act]')
    if (!t) return
    const act = t.dataset.act
    if (act === 'back') {
      e.preventDefault()
      if (history.length > 1) history.back()
      else location.hash = '#/home'
      return
    }
    if (act === 'star') { e.preventDefault(); toggleStar(t.dataset.id); return }
    if (act === 'share-story') { e.preventDefault(); shareStory(t.dataset.id || state.route.arg); return }
    if (act === 'install') { e.preventDefault(); openInstall(); return }
    if (act === 'install-prompt') {
      if (state.installEvent) {
        state.installEvent.prompt()
        state.installEvent = null
        closeSheet()
      }
      return
    }
    if (act === 'close-sheet') { closeSheet(); return }
    if (act === 'toggle-translate') {
      state.translate = !state.translate
      localStorage.setItem('dawn.m.translate', state.translate ? '1' : '0')
      translateFailed.clear()
      haptic()
      renderMe()
      toast(state.translate ? '中文标题已开启' : '已切换为原文', 1400)
      route()
      return
    }
    if (act === 'toggle-theme') {
      state.theme = state.theme === 'dark' ? 'light' : 'dark'
      localStorage.setItem('dawn.m.theme', state.theme)
      applyTheme()
      haptic()
      renderMe()
      return
    }
    if (act === 'toggle-notify') { enableNotify(); return }
    if (act === 'refresh-now') {
      try {
        await postJSON('/api/sync')
        toast('开始采集最新资讯')
        if (!state.polling) pollSync()
      } catch { toast('刷新失败') }
      return
    }
    if (act === 'rebuild') {
      try {
        const r = await postJSON('/api/edition/rebuild')
        if (r.error) throw new Error(r.error)
        toast('本期晨报已重新汇编')
        await refreshAll({ silent: true })
        location.hash = '#/home'
        if (state.route.name === 'home') renderHome()
      } catch (err) {
        toast(err.message || '汇编失败')
      }
      return
    }
    if (act === 'sources') { openSources(); return }
    if (act === 'about') { openAbout(); return }
  })

  $('#sheet')?.addEventListener('click', (e) => {
    if (e.target.id === 'sheet') closeSheet()
    if (e.target.classList.contains('sheet-backdrop')) closeSheet()
  })

  window.addEventListener('hashchange', route)

  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'visible') {
      if (Date.now() - state.lastRefresh > 5 * 60_000) {
        try { await refreshAll({ silent: true }); if (state.route.name === 'home') renderHome() } catch {}
      }
      const pill = $('#newPill')
      if (pill && !state.newCount) pill.hidden = true
    }
  })

  $('#newPill').addEventListener('click', async () => {
    $('#newPill').hidden = true
    state.newCount = 0
    try {
      await refreshAll({ silent: true })
      await route()
      toast('已更新到最新', 1200)
    } catch { toast('更新失败') }
  })
}

/* ───────────────────────── PWA / 启动 ───────────────────────── */

function setupInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    state.installEvent = e
  })
  window.addEventListener('appinstalled', () => {
    state.installEvent = null
    toast('已安装到桌面')
  })
}

function registerSW() {
  if (!('serviceWorker' in navigator)) return
  if (location.search.includes('nosw')) {
    navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {})
    return
  }
  navigator.serviceWorker.register('./sw.js', { scope: './' })
    .then((r) => { state.swReg = r })
    .catch(() => {})
}

async function init() {
  applyTheme()
  renderTabbar()
  bindEvents()
  setupInstall()
  setupPullToRefresh()
  registerSW()

  try {
    await refreshAll()
  } catch (err) {
    if (String(err?.message || err).includes('401')) {
      location.reload()
      return
    }
    $('#app').innerHTML = `<div class="empty"><div class="em">!</div><b>连接不到晨读</b><p>请确认电脑上的晨读服务仍在运行。<br>如果使用公网隧道，重启后链接会变化，请重新扫码。</p><p style="font-size:10px;opacity:.6;margin-top:14px">${esc(String(err?.message || err))}</p><button class="btn btn-primary" style="margin-top:22px;display:inline-flex;width:auto;padding:0 22px" data-act="refresh-now">重试</button></div>`
    return
  }

  await route()
  connectSSE()
  startPulse()
  if (state.boot.sync?.syncing) pollSync()
  else if (!state.edition && (state.boot.stats?.total || 0) === 0) pollSync()
}

init()
