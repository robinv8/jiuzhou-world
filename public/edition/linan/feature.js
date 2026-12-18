;(() => {
 const $ = s=>document.querySelector(s)
 const all = s=>[...document.querySelectorAll(s)]
 const photos=window.linanMedia
 const src=key=>window.linanFiles?.[key] || photos[key].file
 let language=Number(location.pathname.startsWith('/en/'))
 const t=pair=>pair[language]
 const references=[
  ['https://zjnews.zjol.com.cn/zjnews/hznews/201907/t20190710_10556715.shtml','浙江在线 · 青山湖畔的造林往事','Zhejiang Online · Planting a lakeside forest'],
  ['https://m.thepaper.cn/newsDetail_forward_32297927','杭州发布 · 青山湖的水上森林','Hangzhou · Qingshan Lake and its flooded forest'],
  ['https://ori.hangzhou.com.cn/ornews/content/2022-01/07/content_8138856.htm','杭州网 · 南宋京城图','Hangzhou.com · The Southern Song capital'],
  ['https://www.unesco.org/en/mab/tianmushan','联合国教科文组织 · 天目山','UNESCO · Tianmushan'],
  ['https://www.hzzx.gov.cn/cshz/content/2026-01/20/content_9164850.htm','杭州日报 · 临安吴越遗迹','Hangzhou Daily · Wuyue heritage'],
  ['https://www.hzzx.gov.cn/cshz/content/2025-03/03/content_8871689.htm','杭州政协网 · 衣锦城城墙遗址','Hangzhou CPPCC · Yijin City excavations'],
  ['https://z.hangzhou.com.cn/2020/rwwhql/content/content_7756959.htm','杭州市文物考古研究所 · 吴越国王陵','Hangzhou Institute of Cultural Relics and Archaeology · Royal tombs'],
  ['https://hznews.hangzhou.com.cn/chengshi/content/2026-09/08/content_9301389.htm','杭州网 · 山核桃采收','Hangzhou.com · Hickory harvest'],
  ['https://ori.hangzhou.com.cn/ornews/content/2020-04/23/content_7720609.htm','杭州网 · 地铁 16 号线开通','Hangzhou.com · Line 16']
 ]
 const relics=[
  ['pagoda',['功臣塔','Pagoda'],['树梢上的砖塔','Above the trees'],['功臣山上，透过树枝可以看见砖塔。顺着塔身向上数，每到一层，砖块便向外挑出一道檐。功臣塔是临安留存至今的吴越遗迹之一。','The pagoda rises above the treetops on Gongchen Hill. Look closer at the bands of brickwork projecting from each storey. The tower is one of the surviving traces of Wuyue in Lin’an.']],
  ['tile',['衣锦城','Yijin City'],['城墙边的一片瓦','One roof tile'],['这片吴越国板瓦出土于衣锦城南城墙遗址。看它微微翘起的两边，再想象许多片这样的瓦一道接一道，铺出一面屋顶。','This Wuyue roof tile was unearthed at the southern wall of Yijin City. Look at the slight curve along its sides. Imagine rows of these tiles laid together to cover a roof.']],
  ['tomb',['钱镠墓','Tomb'],['归葬太庙山','Home to Mount Taimiao'],['公元 932 年，钱镠墓建在临安太庙山南坡。今天沿着墓道向前走，路的尽头是红墙，墙后是山林。','In 932, the tomb of Qian Liu was built on the southern slope of Mount Taimiao in Lin’an. In this modern view the approach leads towards a red wall, with trees rising behind it.']]
 ]
 let active=0
 for(const a of all('nav a'))$('#contents').append(a.cloneNode(true))
 const labels=all('[data-en]').map(el=>[el,[el.textContent,el.dataset.en]])
 $('.real').src=src('linglong')
 function show(key){
  const item=photos[key]
  $('#lightbox img').src=src(key)
  $('#lightbox img').alt=$('#lightbox strong').textContent=t(item.caption)
  const [credit,license]=all('#lightbox a')
  credit.textContent=item.author+' ↗'
  credit.href=item.source
  license.textContent=item.license+' ↗'
  license.href=item.licenseUrl
  $('#lightbox').showModal()
 }
 function print(el,key){
  const caption=t(photos[key].caption)
  el.setAttribute('aria-haspopup','dialog')
  el.setAttribute('aria-label',t(['看原幅 · ','Full image · '])+caption)
  el.onclick=()=>show(key)
  const img=el.querySelector('img')
  if(img){img.src=src(key);img.alt=caption}
 }
 const choices=relics.map((_,i)=>{
  const btn=document.createElement('button')
  btn.onclick=()=>select(i)
  $('.choices').append(btn)
  return btn
 })
 function select(index){
  active=index
  choices.forEach((btn,i)=>{
   btn.textContent=t(relics[i][1])
   btn.setAttribute('aria-pressed',String(index===i))
  })
  const [key,,title,copy]=relics[index]
  $('.extract h3').textContent=t(title)
  $('.extract p').textContent=t(copy)
  $('.detail-photo').textContent=t(photos[key].caption)+' ↗'
  $('.relic').dataset.key=key
  print($('.relic'),key)
  print($('.detail-photo'),key)
 }
 const lakePlate=$('.water-plates .print')
 function showLake(key){
  lakePlate.dataset.full=key
  print(lakePlate,key)
  const credit=$('.water-plates a')
  credit.href=photos[key].source
  credit.textContent=photos[key].author+' ↗'
  for(const btn of all('[data-view]'))btn.setAttribute('aria-pressed',String(btn.dataset.view===key))
 }
 for(const btn of all('[data-view]'))btn.onclick=()=>showLake(btn.dataset.view)
 function render(){
  document.documentElement.lang=language?'en':'zh-CN'
  document.title=t(['临安 · 杭州专题 · 九州志','Lin’an · Hangzhou · Jiuzhou'])
  for(const [el,pair] of labels)el.textContent=t(pair)
  for(const a of all('a[data-path]'))a.href=(language?'/en':'')+a.dataset.path
  $('.real').alt=t(photos.linglong.caption)
  for(const btn of all('[data-full]'))print(btn,btn.dataset.full)
  showLake(lakePlate.dataset.full)
  select(active)
  $('.references').replaceChildren(...references.map(([href,...text])=>{
   const a=document.createElement('a')
   a.href=href;a.textContent=t(text)+' ↗';a.target='_blank';a.rel='noopener'
   return a
  }))
  $('.photo-index').replaceChildren(...Object.keys(photos).map(key=>{
   const btn=document.createElement('button')
   btn.textContent=t(photos[key].caption)+' ↗'
   print(btn,key)
   return btn
  }))
 }
 const menu=open=>{
  $('#contents').hidden=!open
  $('.menu').setAttribute('aria-expanded',String(open))
 }
 $('.menu').onclick=()=>menu($('#contents').hidden)
 document.addEventListener('click',e=>{if(!e.target.closest('.menu'))menu(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#contents').hidden){menu(false);$('.menu').focus()}})
 for(const btn of all('.language'))btn.onclick=()=>{
  language=1-language
  render()
  if(btn.closest('footer'))$('footer').scrollIntoView({block:'end',behavior:'instant'})
 }
 for(const d of all('dialog')){
  d.querySelector('.close').onclick=()=>d.close()
  d.addEventListener('click',e=>{
   const r=d.getBoundingClientRect()
   if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()
  })
 }
 $('.credits').onclick=()=>{$('#notes').showModal();$('#notes').scrollTop=0}
 render()
})()
