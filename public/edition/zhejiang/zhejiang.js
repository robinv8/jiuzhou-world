window.issueImage = path => window.issueFiles?.[path] || path
;(() => {
 const $ = s=>document.querySelector(s)
 const all = s=>Array.from(document.querySelectorAll(s))
 const media = window.zhejiangPhotos
 let en=Number(location.pathname.startsWith('/en/')), selected='hangzhou', cover=0, active=0
 const text=a=>a[en]
 const translated=all('[data-en]').map(el=>[el,[el.textContent,el.dataset.en]])
 const cities={
  hangzhou:['杭州','Hangzhou'],huzhou:['湖州','Huzhou'],jiaxing:['嘉兴','Jiaxing'],
  shaoxing:['绍兴','Shaoxing'],ningbo:['宁波','Ningbo'],zhoushan:['舟山','Zhoushan'],
  quzhou:['衢州','Quzhou'],jinhua:['金华','Jinhua'],lishui:['丽水','Lishui'],
  taizhou:['台州','Taizhou'],wenzhou:['温州','Wenzhou']
 }
 const captions={
  fuchun:['建德 · 富春江暮色','Jiande · Dusk on the Fuchun River'],hangzhou:['杭州 · 西湖长桥','Hangzhou · West Lake'],
  quzhou:['江山 · 江郎山倒影','Jiangshan · Mount Jianglang'],lake:['淳安 · 千岛湖','Chun’an · Qiandao Lake'],jiaxing:['桐乡 · 乌镇','Tongxiang · Wuzhen'],
  tea:['杭州 · 梅家坞（2018 年 11 月）','Hangzhou · Meijiawu, November 2018'],zhoushan:['舟山 · 东极镇','Zhoushan · Dongji'],coast:['舟山 · 海岛公路','Zhoushan · Island road'],
  ningbo:['宁波 · 水上小亭','Ningbo · An island pavilion'],huzhou:['湖州 · 南浔','Huzhou · Nanxun'],shaoxing:['绍兴 · 新昌秋色','Shaoxing · Autumn in Xinchang'],
  wenzhou:['温州 · 城与江','Wenzhou · City and river'],jinhua:['金华 · 兰溪诸葛镇','Jinhua · Zhuge, Lanxi'],taizhou:['台州 · 岩岸','Taizhou · Rocky shore'],lishui:['丽水 · 云和梯田','Lishui · Yunhe rice terraces'],
  old:['杭州 · 1984 年的街景','Hangzhou · Street life in 1984'],modern:['杭州 · 钱江新城','Hangzhou · Qianjiang New City'],food:['杭州 · 龙井虾仁','Hangzhou · Longjing shrimp'],bridge:['杭州 · 拱宸桥','Hangzhou · Gongchen Bridge'],station:['杭州 · 杭州东站','Hangzhou · Hangzhou East station']
 }
 const covers=['fuchun','quzhou','coast']
 const chapters=[
  ['lishui',['山地','Hills'],['山坡上的田埂','Fields on the slopes'],['云和的山谷里，田埂顺着坡面拐弯。找一条最细的田埂，看看它怎样在山腰绕出一弯水。','In Yunhe, trace the edge of a rice terrace as it turns round the hill, holding a crescent of water.']],
  ['bridge',['人文','Heritage'],['运河上的拱宸桥','A bridge on the Grand Canal'],['沿着杭州城北的运河望去，拱宸桥横跨水面。桥顶的行人排成一线，桥下三道拱影落在水里。','Gongchen Bridge crosses the Grand Canal in northern Hangzhou. A line of people follows the curve of the bridge above three arches reflected in the water.']],
  ['food',['风味','Food'],['茶山到餐桌','From tea hill to table'],['在梅家坞，茶树沿着坡地一行行铺开。到了杭州人的餐桌上，龙井的嫩叶与河虾仁又见了一面。','Rows of tea follow the hills of Meijiawu. In Hangzhou kitchens the tender Longjing leaves find their way into a dish of river shrimp.']],
  ['zhoushan',['海岛','Islands'],['东极的船','Boats off Dongji'],['舟山群岛散落在东海。东极的海面上，灯塔和白船一前一后。再往远处看，海天之间只剩下一条淡淡的线。','Off Dongji in the Zhoushan archipelago, a lighthouse stands beyond a white boat. The sea meets the sky in a faint line.']]
 ]
 const stops=[
  ['hangzhou',['第一日','Day 1'],['杭州 · 西湖','West Lake, Hangzhou'],['从杭州东站进城，下午到西湖南岸，沿长桥一带的柳荫走到日落。','From Hangzhou East station, head for the south shore of West Lake. Walk under the willows near Long Bridge until sunset.']],
  ['jiaxing',['第二日','Day 2'],['嘉兴 · 乌镇','Wuzhen, Jiaxing'],['从杭州东站乘高铁至桐乡，换车进乌镇。留一个傍晚，看看临水的门窗怎样映在河里。','Take a train from Hangzhou East to Tongxiang, then continue by road to Wuzhen. Save the evening for the canals.']],
  ['lake',['第三至四日','Days 3–4'],['淳安 · 千岛湖','Qiandao Lake, Chun’an'],['经杭州转往淳安。到湖边住一晚，次日再从高处看岛屿之间的水道。','Travel via Hangzhou to Chun’an. Stay by the lake overnight and look down on the channels between the islands the next day.']]
 ]
 function show(dialog){dialog.showModal();dialog.scrollTop=0}
 const box=$('#lightbox')
 function photo(key){
  const item=media[key]
  $('#lightbox img').src=window.issueImage(item.file)
  $('#lightbox img').alt=$('#lightbox strong').textContent=text(captions[key])
  const [a,b]=all('#lightbox a')
  a.textContent=item.author+' ↗';a.href=item.source
  b.textContent=item.license+' ↗';b.href=item.licenseUrl
  show(box)
 }
 function plate(btn,key){
  const image=btn.querySelector('img')
  image.src=window.issueImage(media[key].file)
  image.alt=text(captions[key])
  btn.setAttribute('aria-label',text(['看原幅 · ','View photograph · '])+image.alt)
  btn.setAttribute('aria-haspopup','dialog')
  btn.onclick=()=>photo(key)
 }
 function swap(n){
  cover=(n+3)%3
  const key=covers[cover]
  $('#opening').dataset.photo=key
  $('.landscape').src=window.issueImage(media[key].file)
  $('.landscape').alt=$('.hero-caption span').textContent=text(captions[key])
  $('.switch i').textContent='0'+(cover+1)
 }
 $('.hero-caption').onclick=()=>photo(covers[cover])
 $('.back').onclick=()=>swap(cover-1)
 $('.forward').onclick=()=>swap(cover+1)
 const buttons=Object.keys(cities).map((id,i)=>{
  const b=document.createElement('button')
  b.type='button';b.className='pin'
  b.dataset.id=id;b.innerHTML='<i aria-hidden="true"></i><span></span>'
  b.querySelector('i').textContent=String(i+1).padStart(2,'0')
  b.onclick=()=>pick(id)
  $('.towns').append(b);return b
 })
 function pick(id){
  selected=id
  const data=window.cityNotes[id]
  buttons.forEach(b=>{
   b.querySelector('span').textContent=text(cities[b.dataset.id])
   b.setAttribute('aria-pressed',String(b.dataset.id===id))
  })
  $('.focus h3').textContent=text(cities[id])
  $('.focus-heading span').textContent=text(data.title)
  $('.focus p').textContent=text(data.body)
  $('.reference').href=media[id].source
  plate($('.town-photo'),id)
  const link=$('.town-link')
  link.textContent=id==='hangzhou'?text(['读杭州城志　↓','Hangzhou portrait ↓']):text(captions[id])+'　↗'
  link.onclick=e=>{if(id!=='hangzhou'){e.preventDefault();photo(id)}}
 }
 const leafButtons=chapters.map((_,i)=>{
  const b=document.createElement('button')
  b.innerHTML='<small></small><strong></strong><p></p>';b.onclick=()=>chapter(i)
  $('.chapters').append(b)
  return b
 })
 function chapter(i){
  active=i
  leafButtons.forEach((b,j)=>{
   const [,label,title,body]=chapters[j]
   b.querySelector('small').textContent=text(label)
   b.querySelector('strong').textContent=text(title)
   b.querySelector('p').textContent=text(body)
   b.querySelector('p').hidden=i!==j
   b.setAttribute('aria-expanded',String(i===j))
  })
  plate($('.large-photo'),chapters[i][0])
 }
 const schedule=stops.map(([id])=>{
  const card=document.createElement('article')
  card.innerHTML='<div class="day"></div><button class="plate"><img loading="lazy" alt=""></button><h3></h3><p></p>'
  $('.itinerary').append(card)
  return card
 })
 function render(){
  document.documentElement.lang=en?'en':'zh-CN'
  document.title=text(['浙江 · 九州志','Zhejiang · Jiuzhou'])
  $('.visit-hz').href=(en?'/en':'')+'/hangzhou/'
  translated.forEach(([el,pair])=>el.textContent=text(pair))

  swap(cover);pick(selected);chapter(active)
  all('[data-photo].plate').forEach(b=>plate(b,b.dataset.photo))
  schedule.forEach((card,i)=>{
    const [id,day,title,body]=stops[i]
    card.querySelector('.day').textContent=text(day)
    card.querySelector('h3').textContent=text(title)
    card.querySelector('p').textContent=text(body)
    plate(card.querySelector('button'),id)
  })
  $('.photo-index').replaceChildren(...Object.keys(media).map(key=>{
    const b=document.createElement('button')
    b.textContent=text(captions[key])+'　© '+media[key].author+' ↗'
    b.onclick=()=>photo(key)
    return b
  }))
  window.setHangzhouLanguage?.(!!en)
 }
 all('.language').forEach(b=>b.onclick=()=>{ en=1-en; render(); if(b.closest('footer'))$('footer').scrollIntoView({block:'end',behavior:'instant'}) })
 for(const dialog of all('dialog:not(#hz-reader)')){
   dialog.querySelector('.close,.leaveShelf').onclick=()=>dialog.close()
   dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect()
    if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) dialog.close()
   })
 }
 $('.credits').onclick=$('.source-link').onclick=()=>show($('#notes'))
 $('.read-hz').onclick=()=>show($('#hzShelf'))
 const toggle=(open)=>{$('#contents').hidden=!open;$('.menu').setAttribute('aria-expanded',String(open))}
 $('.menu').onclick=()=>toggle($('#contents').hidden)
 document.addEventListener('click',e=>{if(!e.target.closest('.menu'))toggle(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
 render()
 document.addEventListener('DOMContentLoaded',()=>window.setHangzhouLanguage(!!en))
})()
