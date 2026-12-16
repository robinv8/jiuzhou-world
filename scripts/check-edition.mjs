// Run after astro build. Check the public files, including paths created by the plate catalogs.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import assert from 'node:assert/strict'

const site = 'https://jiuzhou.world'
const read = file => readFileSync(file, 'utf8')
const pages = ['/', '/guilin/', '/zhejiang/', '/hangzhou/', '/hangzhou/linan/', '/topics/qingshan-lake/']
const sitemap = read('dist/sitemap-0.xml')
const credits = read('src/edition-credits.md')
const files = readdirSync('dist/edition', { recursive: true })
for (const path of files) {
    const file = 'dist/edition/' + path
    if (!statSync(file).isFile()) continue
    if (file.endsWith('.webp')) assert(credits.includes(path.split('/').pop()), 'Missing credit for ' + file)
    if (file.endsWith('.js')) {
        for (const [image] of read(file).matchAll(/\/edition\/images\/[\w-]+\.webp/g)) {
            assert(statSync('dist' + image).isFile(), image)
        }
    }
}
for (const locale of ['', '/en']) {
    for (const path of pages) {
        const url = site + locale + path
        const html = read('dist' + locale + path + 'index.html')
        if (path === '/') {
            assert(!/第一期|每期|本期|期刊|this issue|each issue|issue 0\d/i.test(html))
            assert(html.includes('href="' + locale + '/guilin/"'))
            assert(html.includes('/edition/images/04.webp'))
        }
        assert(html.includes(`rel="canonical" href="${url}"`), url)
        assert(sitemap.includes('<loc>' + url + '</loc>'), 'Sitemap missing ' + url)
        assert(!/file:\/\/|localhost|\{\{|\.\.\/public|\/editorial\//.test(html), url)
        assert(html.includes('<h1') && html.includes('fetchpriority="high"'), url)
        for (const [,link] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
            const ref = new URL(link, url)
            if (ref.origin !== site) continue
            const target = 'dist' + ref.pathname + (ref.pathname.endsWith('/') ? 'index.html' : '')
            assert(statSync(target).isFile(), target)
            if (ref.hash) assert(read(target).includes(`id="${ref.hash.slice(1)}"`), link)
        }
    }
}
for (const prefix of ['', '/en', '/zh-hant', '/ko', '/ja']) {
    for (const dir of ['', '/hangzhou', '/hangzhou/linan']) {
        const notice = read('dist' + prefix + dir + '/contribute/index.html')
        assert(!/<input|<form/.test(notice) && notice.includes('hello@jiuzhou.world'))
    }
}
console.log('Checked bilingual stories, assets, credits and five-language submission notices.')
