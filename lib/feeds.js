/** 全球资讯源目录。weight 用于热度加权，max 为单次抓取保留的最新条目上限。 */

export const CATEGORIES = [
  { key: 'finance', label: '金融', en: 'FINANCE', order: 1 },
  { key: 'politics', label: '政治', en: 'POLITICS', order: 2 },
  { key: 'literature', label: '文学', en: 'LITERATURE & CULTURE', order: 3 },
  { key: 'tech', label: '科技', en: 'TECHNOLOGY', order: 4 },
  { key: 'science', label: '科学', en: 'SCIENCE', order: 5 },
]

const gnews = (query, zh = false) => zh
  ? `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=zh-CN&gl=CN&ceid=CN:zh-Hans`
  : `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`

export const FEEDS = [
  // ───────────────────────── 金融 ─────────────────────────
  { id: 'ft-home', name: 'Financial Times', url: 'https://www.ft.com/rss/home', category: 'finance', lang: 'en', max: 12, weight: 1.15 },
  { id: 'ft-markets', name: 'FT Markets', url: 'https://www.ft.com/markets?format=rss', category: 'finance', lang: 'en', max: 14, weight: 1.1 },
  { id: 'ft-economy', name: 'FT Global Economy', url: 'https://www.ft.com/global-economy?format=rss', category: 'finance', lang: 'en', max: 12, weight: 1.1 },
  { id: 'bbc-business', name: 'BBC Business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml', category: 'finance', lang: 'en', max: 14, weight: 1.0 },
  { id: 'cnbc-markets', name: 'CNBC Markets', url: 'https://www.cnbc.com/id/15839069/device/rss/rss.html', category: 'finance', lang: 'en', max: 12, weight: 1.0 },
  { id: 'cnbc-economy', name: 'CNBC Economy', url: 'https://www.cnbc.com/id/20910258/device/rss/rss.html', category: 'finance', lang: 'en', max: 12, weight: 1.0 },
  { id: 'marketwatch', name: 'MarketWatch', url: 'https://feeds.content.dowjones.io/public/rss/mw_topstories', category: 'finance', lang: 'en', max: 10, weight: 1.0 },
  { id: 'economist-finance', name: 'The Economist · 财经', url: 'https://www.economist.com/finance-and-economics/rss.xml', category: 'finance', lang: 'en', max: 18, weight: 1.15 },
  { id: 'economist-business', name: 'The Economist · 商业', url: 'https://www.economist.com/business/rss.xml', category: 'finance', lang: 'en', max: 18, weight: 1.15 },
  { id: 'wscn', name: '华尔街见闻', url: 'https://dedicated.wallstreetcn.com/rss.xml', category: 'finance', lang: 'zh', max: 20, weight: 1.0 },
  { id: 'gnews-bloomberg', name: 'Bloomberg', url: gnews('Bloomberg markets'), category: 'finance', lang: 'en', max: 25, weight: 1.15, aggregator: true },
  { id: 'gnews-reuters-biz', name: 'Reuters', url: gnews('Reuters business'), category: 'finance', lang: 'en', max: 25, weight: 1.15, aggregator: true },
  { id: 'gnews-caixin', name: '财新', url: gnews('财新', true), category: 'finance', lang: 'zh', max: 20, weight: 1.1, aggregator: true },
  { id: 'gnews-jiemian', name: '界面新闻', url: gnews('界面新闻', true), category: 'finance', lang: 'zh', max: 18, weight: 0.95, aggregator: true },

  // ───────────────────────── 政治 / 世界 ─────────────────────────
  { id: 'bbc-world', name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml', category: 'politics', lang: 'en', max: 16, weight: 1.05 },
  { id: 'bbc-zh', name: 'BBC 中文', url: 'https://feeds.bbci.co.uk/zhongwen/simp/rss.xml', category: 'politics', lang: 'zh', max: 14, weight: 1.0 },
  { id: 'nyt-world', name: 'The New York Times · World', url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml', category: 'politics', lang: 'en', max: 16, weight: 1.15 },
  { id: 'aljazeera', name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml', category: 'politics', lang: 'en', max: 14, weight: 1.0 },
  { id: 'france24', name: 'France 24', url: 'https://www.france24.com/en/rss', category: 'politics', lang: 'en', max: 12, weight: 0.95 },
  { id: 'dw-world', name: 'DW', url: 'https://rss.dw.com/rdf/rss-en-world', category: 'politics', lang: 'en', max: 10, weight: 0.95 },
  { id: 'npr-world', name: 'NPR World', url: 'https://feeds.npr.org/1004/rss.xml', category: 'politics', lang: 'en', max: 10, weight: 1.0 },
  { id: 'politico', name: 'POLITICO', url: 'https://rss.politico.com/politics-news.xml', category: 'politics', lang: 'en', max: 12, weight: 1.0 },
  { id: 'foreignpolicy', name: 'Foreign Policy', url: 'https://foreignpolicy.com/feed/', category: 'politics', lang: 'en', max: 12, weight: 1.0 },
  { id: 'foreignaffairs', name: 'Foreign Affairs', url: 'https://www.foreignaffairs.com/rss.xml', category: 'politics', lang: 'en', max: 10, weight: 1.1 },
  { id: 'scmp', name: 'South China Morning Post', url: 'https://www.scmp.com/rss/91/feed', category: 'politics', lang: 'en', max: 14, weight: 1.0 },
  { id: 'economist-asia', name: 'The Economist · 亚洲', url: 'https://www.economist.com/asia/rss.xml', category: 'politics', lang: 'en', max: 14, weight: 1.1 },
  { id: 'gnews-ap', name: 'Associated Press', url: gnews('Associated Press world'), category: 'politics', lang: 'en', max: 25, weight: 1.1, aggregator: true },
  { id: 'gnews-thepaper', name: '澎湃新闻', url: gnews('澎湃新闻', true), category: 'politics', lang: 'zh', max: 20, weight: 0.95, aggregator: true },
  { id: 'gnews-xinhua', name: '新华社', url: gnews('新华社 国际', true), category: 'politics', lang: 'zh', max: 18, weight: 1.0, aggregator: true },

  // ───────────────────────── 文学 / 文化 ─────────────────────────
  { id: 'newyorker', name: 'The New Yorker', url: 'https://www.newyorker.com/feed/everything', category: 'literature', lang: 'en', max: 14, weight: 1.1 },
  { id: 'atlantic', name: 'The Atlantic', url: 'https://www.theatlantic.com/feed/all/', category: 'literature', lang: 'en', max: 12, weight: 1.05 },
  { id: 'lithub', name: 'Literary Hub', url: 'https://lithub.com/feed/', category: 'literature', lang: 'en', max: 10, weight: 1.0 },
  { id: 'nyt-books', name: 'NYT · Books', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Books.xml', category: 'literature', lang: 'en', max: 12, weight: 1.1 },
  { id: 'parisreview', name: 'The Paris Review', url: 'https://www.theparisreview.org/blog/feed/', category: 'literature', lang: 'en', max: 8, weight: 1.05 },
  { id: 'electriclit', name: 'Electric Literature', url: 'https://electricliterature.com/feed/', category: 'literature', lang: 'en', max: 8, weight: 0.95 },
  { id: 'longreads', name: 'Longreads', url: 'https://longreads.com/feed', category: 'literature', lang: 'en', max: 10, weight: 0.95 },
  { id: 'aeon', name: 'Aeon', url: 'https://aeon.co/feed.rss', category: 'literature', lang: 'en', max: 10, weight: 1.05 },
  { id: 'marginalian', name: 'The Marginalian', url: 'https://www.themarginalian.org/feed/', category: 'literature', lang: 'en', max: 6, weight: 0.95 },
  { id: 'rumpus', name: 'The Rumpus', url: 'https://therumpus.net/feed/', category: 'literature', lang: 'en', max: 8, weight: 0.9 },

  // ───────────────────────── 科技 ─────────────────────────
  { id: 'hn', name: 'Hacker News', url: 'https://hnrss.org/frontpage', category: 'tech', lang: 'en', max: 15, weight: 0.95 },
  { id: 'techcrunch', name: 'TechCrunch', url: 'https://techcrunch.com/feed/', category: 'tech', lang: 'en', max: 12, weight: 1.0 },
  { id: 'arstechnica', name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index', category: 'tech', lang: 'en', max: 12, weight: 1.0 },
  { id: 'theverge', name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml', category: 'tech', lang: 'en', max: 10, weight: 1.0 },
  { id: 'mittr', name: 'MIT Technology Review', url: 'https://www.technologyreview.com/feed/', category: 'tech', lang: 'en', max: 10, weight: 1.05 },
  { id: 'ieee', name: 'IEEE Spectrum', url: 'https://spectrum.ieee.org/feeds/feed.rss', category: 'tech', lang: 'en', max: 8, weight: 1.0 },
  { id: 'ithome', name: 'IT之家', url: 'https://www.ithome.com/rss/', category: 'tech', lang: 'zh', max: 18, weight: 0.9 },
  { id: 'sspai', name: '少数派', url: 'https://sspai.com/feed', category: 'tech', lang: 'zh', max: 8, weight: 0.9 },

  // ───────────────────────── 科学 ─────────────────────────
  { id: 'nature', name: 'Nature', url: 'https://www.nature.com/nature.rss', category: 'science', lang: 'en', max: 12, weight: 1.15 },
  { id: 'science-news', name: 'Science', url: 'https://www.science.org/rss/news_current.xml', category: 'science', lang: 'en', max: 10, weight: 1.1 },
  { id: 'quanta', name: 'Quanta Magazine', url: 'https://www.quantamagazine.org/feed/', category: 'science', lang: 'en', max: 6, weight: 1.05 },
  { id: 'physorg', name: 'Phys.org', url: 'https://phys.org/rss-feed/', category: 'science', lang: 'en', max: 12, weight: 0.9 },
  { id: 'sciencedaily', name: 'ScienceDaily', url: 'https://www.sciencedaily.com/rss/all.xml', category: 'science', lang: 'en', max: 12, weight: 0.85 },
  { id: 'nautilus', name: 'Nautilus', url: 'https://nautil.us/feed/', category: 'science', lang: 'en', max: 8, weight: 1.0 },
]

export const CATEGORY_BY_KEY = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]))
export const FEED_BY_ID = Object.fromEntries(FEEDS.map((f) => [f.id, f]))
