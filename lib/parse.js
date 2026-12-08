import { cleanText, decodeEntities, detectLang, normalizeUrl, stripTags } from './util.js'

const DATE_TAGS = ['pubDate', 'published', 'updated', 'dc:date', 'prism:publicationDate', 'date', 'lastBuildDate']

function unwrapCdata(s) {
  return String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
}

function getTag(block, name) {
  const re = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, 'i')
  const m = block.match(re)
  return m ? m[1] : ''
}

function attr(block, tag, name) {
  const re = new RegExp(`<${tag}\\b([^>]*)>`, 'i')
  const m = block.match(re)
  if (!m) return ''
  const a = m[1].match(new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`, 'i'))
  return a ? a[1] : ''
}

function text(s) {
  return decodeEntities(unwrapCdata(String(s || ''))).replace(/\s+/g, ' ').trim()
}

function normalizeDate(raw) {
  return String(raw)
    .replace(/\s+/g, ' ')
    .replace(/(\d{4}-\d{2}-\d{2})\s+T?\s*(\d{2}:\d{2})/, '$1T$2')
    .replace(/\s+Z$/, 'Z')
    .replace(/\s*([+-]\d{2}:?\d{2})$/, '$1')
    .trim()
}

function parseDate(block) {
  for (const tag of DATE_TAGS) {
    const raw = text(getTag(block, tag))
    if (!raw) continue
    const t = Date.parse(normalizeDate(raw))
    if (Number.isFinite(t)) return t
  }
  return 0
}

function parseLink(block, base) {
  const inner = text(getTag(block, 'link'))
  if (inner && /^https?:\/\//i.test(inner)) return normalizeUrl(inner, base)
  if (inner && inner.startsWith('/')) return normalizeUrl(inner, base)

  // Atom: <link rel="alternate" href="..."/>
  const linkTags = [...block.matchAll(/<link\b([^>]*)\/?>/gi)]
  for (const m of linkTags) {
    const attrs = m[1]
    const rel = (attrs.match(/rel\s*=\s*["']([^"']*)["']/i)?.[1] || 'alternate').toLowerCase()
    if (rel !== 'alternate' && rel !== 'self') continue
    const href = attrs.match(/href\s*=\s*["']([^"']*)["']/i)?.[1]
    if (href && /^https?:\/\//i.test(href)) return normalizeUrl(decodeEntities(href), base)
  }
  const guid = text(getTag(block, 'guid')) || text(getTag(block, 'id'))
  if (/^https?:\/\//i.test(guid)) return normalizeUrl(guid, base)
  return ''
}

function parseSummary(block, title) {
  const raw = getTag(block, 'description') || getTag(block, 'summary') || getTag(block, 'content:encoded') || getTag(block, 'content')
  let s = cleanText(unwrapCdata(raw), 420)
  // 期刊类源的固定前缀
  s = s.replace(/^(?:Nature|Science)\b[^;]{0,90}?(?:Published|First published|Published online)[^;]*;\s*doi:\s*\S+\s*/i, '').trim()
  if (!s) return ''
  // Google News 的 description 就是标题 + 来源，没有信息量
  const a = s.replace(/\s+/g, ' ').trim().toLowerCase()
  const b = title.replace(/\s+/g, ' ').trim().toLowerCase()
  if (a === b || (b && a.startsWith(b.slice(0, Math.min(b.length, 40))) && s.length < title.length + 40)) return ''
  return s
}

function parseSource(block) {
  return text(getTag(block, 'source'))
}

/** 解析 RSS 2.0 / Atom / RSS 1.0(RDF) */
export function parseFeed(xml, feed) {
  if (!xml) throw new Error('空响应')
  const head = xml.slice(0, 800)
  if (/^<!doctype html/i.test(head.trim()) || /<html[\s>]/i.test(head)) throw new Error('返回 HTML 页面（可能被反爬拦截）')
  if (!/<(rss|feed|rdf:RDF)[\s>]/i.test(xml)) throw new Error('不是有效的 RSS/Atom')

  const blocks = [
    ...(xml.match(/<item\b[\s\S]*?<\/item>/gi) || []),
    ...(xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || []),
  ]
  const channelTitle = text(getTag(xml, 'title')) || feed.name

  const items = []
  for (const block of blocks) {
    let title = cleanText(getTag(block, 'title'), 400)
    if (!title) continue
    const itemSource = parseSource(block)
    // 聚合源标题形如 "Headline - Reuters"
    if (feed.aggregator && itemSource) {
      const suffix = new RegExp(`\\s*[-–—|]\\s*${itemSource.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i')
      title = title.replace(suffix, '')
    }
    title = title.replace(/\s*[-–—|]\s*$/, '').trim()
    if (title.length < 4) continue

    const url = parseLink(block, feed.url)
    if (!url) continue
    const summary = parseSummary(block, title)
    // Hacker News 的链接指向评论区，正文里给了原文地址
    let finalUrl = url
    if (feed.id === 'hn') {
      const rawDesc = unwrapCdata(getTag(block, 'description'))
      const m = rawDesc.match(/Article URL:\s*(https?:\/\/[^\s<"]+)/i)
      if (m) finalUrl = normalizeUrl(decodeEntities(m[1]), feed.url)
    }
    const published = parseDate(block) || 0
    items.push({
      title,
      url: finalUrl,
      summary,
      published,
      source: feed.aggregator && itemSource ? itemSource.replace(/\.com$/i, '') : feed.name,
      lang: detectLang(title, feed.lang),
    })
  }
  return { channelTitle, items }
}

/** 依据 HTTP 头 / XML 声明选择编码解码 */
export function decodeBuffer(buf, contentType = '') {
  let charset = (String(contentType).match(/charset\s*=\s*["']?([\w-]+)/i) || [])[1]
  if (!charset) {
    const head = Buffer.from(buf).subarray(0, 800).toString('latin1')
    charset = (head.match(/encoding\s*=\s*["']([\w-]+)["']/i) || [])[1]
  }
  charset = String(charset || 'utf-8').toLowerCase()
  if (/^(gb2312|gbk|gb18030|x-gbk)$/.test(charset)) charset = 'gb18030'
  try {
    return new TextDecoder(charset, { fatal: false }).decode(buf)
  } catch {
    return new TextDecoder('utf-8', { fatal: false }).decode(buf)
  }
}

export { stripTags }
