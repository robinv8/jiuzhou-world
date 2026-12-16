;(() => {
 const $ = selector => document.querySelector(selector)
 const all = selector => [...document.querySelectorAll(selector)]
 const media = window.lakeMedia
 const file = key => window.lakeFiles?.[key] || media[key].file
 const references = [
  ['https://town.zjol.com.cn/czjsb/202305/t20230512_25732797.shtml','浙江在线 · 南苕溪源流','Zhejiang Online · The South Tiao Stream'],
  ['https://zjnews.zjol.com.cn/zjnews/hznews/201911/t20191104_11304291.shtml','浙江在线 · 青山水库沿革','Zhejiang Online · Qingshan Reservoir'],
  ['https://zjnews.zjol.com.cn/zjnews/hznews/201907/t20190710_10556715.shtml','浙江在线 · 林场口述与三次受淹记录','Zhejiang Online · The forester’s account and flood records'],
  ['https://m.thepaper.cn/newsDetail_forward_32297927','杭州发布 · 临天林场育苗往事','Hangzhou · The nursery at Lintian Forest Farm'],
  ['https://zjnews.zjol.com.cn/zjnews/202311/t20231104_26420966.shtml','潮新闻 · 湖面浮萍','Tide News · Duckweed on the lake'],
  ['https://hznews.hangzhou.com.cn/chengshi/content/2023-11/22/content_8646654.htm','杭州日报 · 北湖区的秋色','Hangzhou Daily · Autumn in the north of the lake'],
  ['https://www.inaturalist.org/observations/251884690','iNaturalist · Wang.QG 的观察记录','iNaturalist · Observation by Wang.QG'],
  ['https://hznews.hangzhou.com.cn/xinzheng/tujian/content/2019-07/23/content_7231773.htm','杭州网 · 青山湖绿道成环','Hangzhou.com · The greenway loop'],
  ['https://zzhz.zjol.com.cn/hhpd/hzls/201908/t20190817_10826903.shtml','浙江在线 · 绿道沿线','Zhejiang Online · Along the greenway']
 ]
 let lang = Number(location.pathname.startsWith('/en/'))
 const t = values => values[lang]
 for (const a of all('nav a')) $('#contents').append(a.cloneNode(true))
 const labels = all('[data-en]').map(el => [el,[el.textContent,el.dataset.en]])
 $('.real').src = file('rays')
 const box = $('#lightbox')
 function show(key) {
  const item = media[key]
  $('#lightbox img').src = file(key)
  $('#lightbox img').alt = $('#lightbox strong').textContent = t(item.caption)
  const [credit,licence] = all('#lightbox a')
  credit.textContent = item.author+' ↗'
  credit.href = item.source
  licence.textContent = item.license+' ↗'
  licence.href = item.licenseUrl
  box.showModal()
 }
 function plate(btn,key) {
  const caption = t(media[key].caption)
  btn.setAttribute('aria-haspopup','dialog')
  btn.setAttribute('aria-label',t(['看原幅 · ','Full image · '])+caption)
  btn.onclick = () => show(key)
  const img = btn.querySelector('img')
  if (img) {
   if (btn.dataset.loaded !== key) img.src = file(key)
   img.alt = caption
   btn.dataset.loaded = key
  }
 }
 const bird = $('#watch .print')
 function selectBird(key) {
  bird.dataset.full = key
  plate(bird,key)
  for (const b of all('[data-bird]')) b.setAttribute('aria-pressed',String(b.dataset.bird === key))
 }
 for (const b of all('[data-bird]')) b.onclick = () => selectBird(b.dataset.bird)
 const floods = all('[data-days]')
 let selected = floods.length-1
 function flood(index) {
  selected = index
  let sum = 0
  floods.forEach((btn,i) => {
   if (i <= index) sum += Number(btn.dataset.days)
   btn.classList.toggle('counted',i <= index)
   btn.setAttribute('aria-pressed',String(i === index))
  })
  $('.total').textContent = t([
   ['第一次水退时','两次水退后','三次涨水'][index]+'，树苗累计受淹 '+sum+' 天。',
   'Total time under water after '+['one flood','two floods','three floods'][index]+' was '+sum+' days.'
  ])
 }
 floods.forEach((btn,i) => {
  const ticks = document.createElement('i')
  ticks.setAttribute('aria-hidden','true')
  for (let n = 0; n < Number(btn.dataset.days); n++) ticks.append(document.createElement('b'))
  btn.append(ticks)
  btn.onclick = () => flood(i)
 })
 function render() {
  document.documentElement.lang = lang ? 'en' : 'zh-CN'
  document.title = t(['青山湖 · 水上森林 · 九州志','Qingshan Lake · The Flooded Forest · Jiuzhou'])
  for (const [el,values] of labels) el.textContent = t(values)
  $('.real').alt = t(media.rays.caption)
  for (const b of all('[data-full]')) plate(b,b.dataset.full)
  selectBird(bird.dataset.full)
  flood(selected)
  $('.references').replaceChildren(...references.map(([href,...names]) => {
   const a = document.createElement('a')
   a.href = href
   a.textContent = t(names)+' ↗'
   a.target = '_blank'
   a.rel = 'noopener'
   return a
  }))
  $('.photo-index').replaceChildren(...Object.keys(media).map(key => {
   const b = document.createElement('button')
   b.textContent = t(media[key].caption)+' ↗'
   plate(b,key)
   return b
  }))
 }
 function menu(open) {
  $('#contents').hidden = !open
  $('.menu').setAttribute('aria-expanded',String(open))
 }
 $('.menu').onclick = () => menu($('#contents').hidden)
 document.addEventListener('click',e => { if (!e.target.closest('.menu')) menu(false) })
 document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && !$('#contents').hidden) { menu(false); $('.menu').focus() }
 })
 for (const btn of all('.language')) btn.onclick = () => {
  lang = 1-lang
  render()
  if (btn.closest('footer')) $('footer').scrollIntoView({block:'end',behavior:'instant'})
 }
 for (const dialog of all('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.onclick = e => {
   const rect = dialog.getBoundingClientRect()
   if (e.target === dialog && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)) dialog.close()
  }
 }
 $('.credits').onclick = () => { $('#notes').showModal(); $('#notes').scrollTop = 0 }
 render()
})()
