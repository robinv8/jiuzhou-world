// The stamp is a short display label. The letter keeps the full viewpoint.
window.postmarkPlace = (raw, en) => {
 const text = (raw || '').trim().replace(/\s+/g, ' ')
 if (!text) return ''
 const key = text.replace(/[·、，,\s/]+/g, '').replace(/^中国/, '')
 const words = text.toLowerCase().replace(/['’\-]/g, '')
 const linan = /^(?:浙江省?)?(?:杭州市?)?(?:临安|天目山)/.test(key)
   || /^(?:浙江省?杭州市?|杭州市?|浙江省?)青山湖/.test(key)
   || /^青山湖(?:畔|景区|水上森林|国家森林公园)?$/.test(key)
   || /\blinan\b/.test(words)
   || /^(?:qingshan lake|(?:mount |mt\.? )?tianmu(?: mountain)?)(?:,? (?:hangzhou|zhejiang))?$/.test(words)
 if (linan) return en ? 'Lin’an · Zhejiang' : '浙江 · 临安'
 if (/^(?:浙江省?)?杭州/.test(key) || /\bhangzhou\b/.test(words))
  return en ? 'Hangzhou · Zhejiang' : '浙江 · 杭州'
 if (/^(?:广西(?:壮族自治区)?)?(?:桂林|阳朔|兴坪|漓江)/.test(key)
   || /\b(?:guilin|yangshuo|xingping|li river)\b/.test(words))
  return en ? 'Guilin · Guangxi' : '广西 · 桂林'
 if (/^(?:浙江省?|zhejiang)$/i.test(key)) return en ? 'Zhejiang' : '浙江'
 if (/^(?:广西(?:壮族自治区)?|guangxi)$/i.test(key)) return en ? 'Guangxi' : '广西'

 // Use only explicit regional names for places outside the current stories.
 const region = key.match(/^([\p{Script=Han}]{2,3}?)省([\p{Script=Han}]{2,6}?)(?:市|地区|自治州|县)/u)
 if (region) return region[1]+' · '+region[2]
 return text.replace(/^([\p{Script=Han}]{2,3})省(?=\p{Script=Han})/u, '$1·')
  .replace(/(\p{Script=Han})\s+(?=\p{Script=Han})/gu, '$1·')
  .split(/[·、，,/]+/).map(s => s.trim()).filter(Boolean).join(' · ')
}
