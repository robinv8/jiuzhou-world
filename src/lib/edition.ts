import { readFileSync } from 'node:fs'

const pages = {
  'issue-01': {
    path: '/', cover: '04',
    zh: ['九州志 · 山河万里，人间万象', '从广西桂林的漓江出发，走进阳朔的峰林和兴坪古镇。翻阅各地摄影图集，探访山河之间的日常生活。'],
    en: ['Jiuzhou · Landscapes and Life in China', 'Explore China through photography, from the limestone peaks of Guilin and the streets of Xingping to the tea fields of Hangzhou.'],
  },
  zhejiang: {
    path: '/zhejiang/', cover: 'zj-fuchun-dusk',
    zh: ['浙江 · 九州志', '从浙西南的梯田到舟山的海岛，翻阅浙江十一城的风景，沿运河、西湖和钱塘江走进杭州。'],
    en: ['Zhejiang · Jiuzhou', 'Explore eleven cities of Zhejiang, from the terraced hills of Yunhe to the islands of Zhoushan, then follow the Grand Canal into Hangzhou.'],
  },
  hangzhou: {
    path: '/hangzhou/', cover: 'westlake-leifeng-2025',
    zh: ['杭州 · 九州志', '对照画卷和实拍看西湖，沿钱塘江读杭州的城市变迁，尝一碗片儿川，再向西去临安。'],
    en: ['Hangzhou · Jiuzhou', 'Compare West Lake in paintings and photographs, follow Hangzhou’s changing skyline and discover the flavours of the city.'],
  },
  linan: {
    path: '/hangzhou/linan/', cover: 'linglong-2025',
    zh: ['临安 · 杭州专题 · 九州志', '从青山湖到天目山，寻访吴越遗迹，走进今天杭州市临安区的山林与街巷。'],
    en: ['Lin’an · Hangzhou · Jiuzhou', 'From Qingshan Lake to Mount Tianmu, explore traces of the Wuyue kingdom and everyday life in Hangzhou’s Lin’an District.'],
  },
  qingshan: {
    path: '/topics/qingshan-lake/', cover: 'rays',
    zh: ['青山湖 · 水上森林 · 九州志', '杭州临安的青山湖怎样有了水上森林？从青山水库的来历、林场的种树记录到今天的水鸟与绿道。'],
    en: ['Qingshan Lake · The Flooded Forest · Jiuzhou', 'Trace the origins of the flooded forest at Qingshan Lake in Lin’an, from reservoir construction and tree planting to the birds along the shore.'],
  },
} as const

// Templates contain trusted editorial content only. Each locale has its own static URL.
export function edition(name: keyof typeof pages, lang: 'zh' | 'en') {
  const page = pages[name]
  const [title, description] = page[lang]
  const base = lang === 'zh' ? '' : '/en'
  const origin = 'https://jiuzhou.world'
  const url = origin + base + page.path
  const meta = `<title>${title}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="zh-CN" href="${origin}${page.path}">
<link rel="alternate" hreflang="en" href="${origin}/en${page.path}">
<link rel="alternate" hreflang="x-default" href="${origin}${page.path}">
<meta name="description" content="${description}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="${name === 'issue-01' ? 'website' : 'article'}">
<meta property="og:image" content="${origin}/edition/images/${page.cover}.webp">`
  const footer = `<div id="languages">
    <a href="/zh-hant/" lang="zh-Hant">繁體中文</a>
    <a href="/ja/" lang="ja">日本語</a>
    <a href="/ko/" lang="ko">한국어</a>
    <a href="mailto:hello@jiuzhou.world">hello@jiuzhou.world</a>
  </div>`
  let html = readFileSync(`src/edition/${name}.html`,'utf8')
    .replace('{{metadata}}',meta)
    .replaceAll('{{base}}',base)
    .replace('{{languages}}',footer)
    .replace('{{lang}}',lang === 'zh' ? 'zh-CN' : 'en')
  // Render translated text at build time, including for crawlers and slow connections.
  if (lang === 'en') {
    html = html.replace(/( data-en="([^"]*)"[^>]*>)[^<]*(?=<\/)/g, '$1$2')
  }
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
