import crypto from 'node:crypto'

export const DAY = 86_400_000
export const HOUR = 3_600_000

export const sha1 = (s) => crypto.createHash('sha1').update(String(s)).digest('hex')

export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

const TRACKING = new Set([
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id',
  'oc', 'mod', 'ref', 'fbclid', 'gclid', 'cmpid', 'smid', 'partner', 'siteid',
  'at_medium', 'at_campaign', 'cid', 'mc_cid', 'mc_eid', 'spm', 'from',
])

/** 归一化 URL：去掉跟踪参数与锚点，便于跨源去重 */
export function normalizeUrl(raw, base) {
  if (!raw) return ''
  let u
  try {
    u = new URL(String(raw).trim(), base || undefined)
  } catch {
    return String(raw).trim()
  }
  if (!/^https?:$/.test(u.protocol)) return u.toString()
  u.hash = ''
  for (const key of [...u.searchParams.keys()]) {
    const k = key.toLowerCase()
    if (TRACKING.has(k) || k.startsWith('utm_') || k.startsWith('syn-') || k.startsWith('at_') || k.startsWith('ns_') || k.startsWith('ito')) {
      u.searchParams.delete(key)
    }
  }
  // Google News 的 oc 参数删除后仍是可用的文章跳转
  u.hostname = u.hostname.toLowerCase()
  let s = u.toString()
  s = s.replace(/\/$/, '')
  return s
}

export function cleanText(s, max = 0) {
  if (!s) return ''
  // 先解码实体，再剥标签（Google News 的 description 是转义后的 HTML）
  let t = decodeEntities(String(s))
  t = t
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|div|li)>/gi, ' ')
    .replace(/<[^>]+>/g, '')
  t = decodeEntities(t).replace(/\s+/g, ' ').trim()
  // Hacker News 的固定前缀噪声
  t = t
    .replace(/Article URL:\s*\S+/gi, '')
    .replace(/Comments URL:\s*\S+/gi, '')
    .replace(/Points:\s*\d+/gi, '')
    .replace(/#\s*Comments:\s*\d+/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (max && t.length > max) {
    const cut = t.slice(0, max)
    const stop = Math.max(cut.lastIndexOf('。'), cut.lastIndexOf('. '), cut.lastIndexOf('！'), cut.lastIndexOf('？'))
    t = stop > max * 0.55 ? cut.slice(0, stop + 1) : cut.trimEnd() + '…'
  }
  return t
}

const NAMED = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—',
  hellip: '…', middot: '·', bull: '•', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“',
  laquo: '«', raquo: '»', copy: '©', reg: '®', trade: '™', deg: '°', euro: '€',
  pound: '£', yen: '¥', cent: '¢', sect: '§', para: '¶', times: '×', divide: '÷',
}

export function decodeEntities(input) {
  if (!input || !String(input).includes('&')) return input || ''
  return String(input).replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, body) => {
    if (body[0] === '#') {
      const hex = body[1] === 'x' || body[1] === 'X'
      const code = parseInt(body.slice(hex ? 2 : 1), hex ? 16 : 10)
      if (Number.isFinite(code) && code > 0 && code < 0x110000) {
        try { return String.fromCodePoint(code) } catch { return m }
      }
      return m
    }
    const v = NAMED[body.toLowerCase()]
    return v === undefined ? m : v
  })
}

export function stripTags(html) {
  return decodeEntities(String(html || '').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

/** 粗略判断语种，用于「中文 / 英文」筛选与翻译跳过 */
export function detectLang(text, fallback = 'en') {
  const s = String(text || '')
  const cjk = (s.match(/[\u3400-\u9fff]/g) || []).length
  const latin = (s.match(/[A-Za-z]/g) || []).length
  if (cjk > 2 && cjk * 2 >= latin * 0.4) return 'zh'
  if (latin > 0) return 'en'
  return fallback
}

export function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return '' }
}

export function pct(n, total) {
  return total > 0 ? Math.round((n / total) * 100) : 0
}

export function localDate(ts = Date.now()) {
  const d = new Date(ts)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function dateStringWithWeekday(ts = Date.now()) {
  const d = new Date(ts)
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 · 星期${week}`
}

/** 限制并发地跑一组异步任务 */
export async function mapLimit(items, limit, worker) {
  const out = new Array(items.length)
  let cursor = 0
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const i = cursor++
      if (i >= items.length) return
      try { out[i] = await worker(items[i], i) } catch (err) { out[i] = { error: err } }
    }
  })
  await Promise.all(runners)
  return out
}

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}
