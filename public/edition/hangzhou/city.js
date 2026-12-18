;(() => {
 const $ = s=>document.querySelector(s)
 const all = s=>[...document.querySelectorAll(s)]
 const media=window.hzMedia
 const src=f=>window.hzFiles?.[f] || f
 let en=Number(location.pathname.startsWith('/en/'))
 const t=pair=>pair[en]
 for(const a of all('nav a'))$('#contents').append(a.cloneNode(true))
 const labels=all('[data-en]').map(el=>[el,[el.textContent,el.dataset.en]])
 const dishes=[
  ['shrimp',['龙井虾仁','Longjing shrimp'],['一叶春茶','Tea in the wok'],['盘里一片白，仔细看，虾仁间藏着几片嫩绿的茶叶。热气一上来，茶香先到了。','Among the pale curls of shrimp, look for the green tips of Longjing leaves. The first hint of tea comes in the steam.']],
  ['noodle',['片儿川','Pian’erchuan'],['一碗热汤面','A bowl of noodles'],['笋片脆，肉片嫩，雪菜的咸鲜都进了汤。筷子先把面挑松，藏在碗底的几样浇头才露出来。','Bamboo shoots give a little crunch, pork stays tender, and preserved greens season the broth. Lift the noodles to find what has settled beneath them.']],
  ['pork',['东坡肉','Dongpo pork'],['一小盅慢炖','Braised pork'],['小盅揭开，酱色油亮。夹起一块，侧面能看见肥瘦相间的几层肉，底下留着一汪浓汁。','Each little pot holds a square of pork. Lift it to see bands of lean meat and fat, with a spoonful of dark sauce beneath.']]
 ]
 const entries=[
  [1937,'bridge',['江面上的钢梁','Steel above the water'],['这张施工照刊载于 1937 年 2 月的《东南日报》特刊。茅以升主持设计的钱塘江大桥分上下两层，汽车走上层，火车走下层。','A special edition of Dongnan Ribao published this photograph in February 1937. Mao Yisheng led the design of this two-level bridge, with road traffic above and trains below.']],
  [1984,'street',['树荫下的街市','Under the trees'],['树下摆满摊子，穿红衣的人从街心走过。阳光漏过树叶，把街上的人和货摊照得忽明忽暗。','Stalls line both sides of the street. A figure in red walks through alternating patches of shade and sunlight.']],
  [2006,'lane',['灯笼亮起前','Before the lanterns glow'],['抬头是几串灯笼，低头是往来的人。天还没黑，两侧屋檐下的招牌已经亮了起来。','Lanterns hang across the street. Before the sky goes dark, shop signs begin to glow beneath the eaves.']],
  [2018,'train',['东站的候车厅','Waiting at Hangzhou East'],['屋顶的灯排成一列列，尽头是发车信息屏。把视线移到画面下方，才看清密密的座位和候车的人。','Lines of lights lead down the station hall to the departure boards. Below them, rows of seats fill with travellers.']],
  [2020,'cbd2020',['江上望新城','Above the Qiantang'],['从钱塘江上空看钱江新城，楼群中露出一颗金色的球。再往下看，沿岸的树连成一条绿带。','Seen from above the Qiantang River, a golden sphere stands among the towers of Qianjiang New City. Below, trees form a green ribbon along the bank.']],
  [2023,'stadium',['江边的白莲','Petals by the river'],['离近一点看杭州奥体中心。白色的外壳一片压着一片，从地面望上去，便明白为什么大家叫它「大莲花」。','Stand close to the stadium at Hangzhou Olympic Sports Centre. From below, its overlapping white panels explain the local nickname, the Big Lotus.']],
  [2026,'cbd',['再望钱江新城','Six years on'],['钱江新城的楼群之间，一颗金色的球在江面上映出细细一道光。切到 2020 年，看看同一位摄影师当时拍下的江岸。','A golden sphere among the towers casts a sliver of light on the water. Select 2020 to see the same photographer’s earlier view of this riverbank.']]
 ]
 const box=$('#lightbox')
 function openImage(key){
  const m=media[key],img=$('#lightbox img')
  img.src=src(m.file)
  img.alt=$('#lightbox strong').textContent=t(m.caption)
  const [credit,licence]=all('#lightbox a')
  credit.href=m.source
  credit.textContent=m.author+' ↗'
  licence.href=m.licenseUrl
  licence.textContent=m.license+' ↗'
  box.showModal()
 }
 function plate(btn,id){
  btn.dataset.full=id
  const img=btn.querySelector('img')
  img.src=src(media[id].file)
  img.alt=t(media[id].caption)
  btn.setAttribute('aria-label',t(['看图 · ','View plate · '])+img.alt)
 }
 $('.painting').setAttribute('aria-hidden','true')
 $('.real').src=src(media.sunset.file)
 $('.painting').src=src(media.scroll.file)
 $('.sprig').src=src('/edition/images/longjing.webp')
 for(const btn of all('.print,button[data-full]')){
  btn.setAttribute('aria-haspopup','dialog')
  btn.onclick=()=>openImage(btn.dataset.full)
 }
 function controls(parent,rows,pick){
  return rows.map((_,i)=>{
   const b=document.createElement('button')
   b.onclick=()=>pick(i)
   $(parent).append(b)
   return b
  })
 }
 let flavor=0,year=entries.length-1
 const foods=controls('.dishes',dishes,showDish)
 const years=controls('.timeline',entries,showYear)
 function showDish(i){
  flavor=i
  const [id,,title,description]=dishes[i]
  foods.forEach((btn,j)=>{
   btn.textContent=t(dishes[j][1])
   btn.setAttribute('aria-pressed',String(i===j))
  })
  $('.flavour h3').textContent=t(title)
  $('.flavour p').textContent=t(description)
  plate($('.bowl'),id)
 }
 function showYear(i){
  year=(i+entries.length)%entries.length
  const [date,id,title,description]=entries[year]
  years.forEach((btn,j)=>{
   btn.textContent=entries[j][0]
   btn.setAttribute('aria-pressed',String(year===j))
  })
  $('.moment em').textContent=date
  $('.moment h3').textContent=t(title)
  $('.moment p').textContent=t(description)
  $('.move span').textContent='0'+(year+1)+' / 0'+entries.length
  plate($('.frame'),id)
 }
 all('.move button').forEach((b,i)=>b.onclick=()=>showYear(year+(i?1:-1)))
 const waters={
  lake:['2026 年 5 月，西里湖日落。天边还留着一抹暖色，岸边的灯已经亮了。','Sunset on Xili Lake, May 2026. Lights along the shore come on while a streak of warm colour still lingers above the hills.'],
  canal:['拱宸桥横跨京杭大运河，是运河南端的地标。三道石拱里，中间一道最高，行人也在这里走到桥顶。','Gongchen Bridge marks the southern end of the Grand Canal. The footway rises to its highest point above the central arch.'],
  cbd:['2026 年 8 月，从钱塘江上空看钱江新城，沿岸的树带在水面和楼群之间画出一条长线。','Qianjiang New City, August 2026. From above the Qiantang River, follow the strip of trees between the water and the towers.']
 }
 function chooseWater(id){
  for(const btn of all('[data-water]'))btn.setAttribute('aria-pressed',String(btn.dataset.water===id))
  plate($('.waters .print'),id)
  $('.waters figcaption').textContent=t(waters[id])
 }
 for(const btn of all('[data-water]'))btn.onclick=()=>chooseWater(btn.dataset.water)
 $('.feature-lake').src=src(media.morning.file)
 function render(){
  document.documentElement.lang=en?'en':'zh-CN'
  document.title=t(['杭州 · 九州志','Hangzhou · Jiuzhou'])
  labels.forEach(([el,pair])=>el.textContent=t(pair))
  for(const a of all('a[data-path]'))a.href=(en?'/en':'')+a.dataset.path
  $('.real').alt=t(media.sunset.caption)
  $('.feature-lake').alt=t(media.morning.caption)
  chooseWater($('.waters .print').dataset.full)
  $('.painting').alt=t(media.scroll.caption)
  for(const btn of all('.print[data-full]'))plate(btn,btn.dataset.full)
  showDish(flavor)
  showYear(year)
  $('.photo-index').replaceChildren(...Object.entries(media).map(([key,m])=>{
   const b=document.createElement('button')
   b.textContent=t(m.caption)+'　↗'
   b.onclick=()=>openImage(key)
   return b
  }))
 }
 const range=$('#comparison input')
 range.oninput=()=>$('#cover').style.setProperty('--split',range.value+'%')
 function compare(open){
  $('#cover').classList.toggle('comparing',open)
  $('.compare').setAttribute('aria-expanded',String(open))
  $('#comparison').hidden=!open
  $('.painting').setAttribute('aria-hidden',String(!open))
  if(open){
   $('#cover').scrollIntoView({behavior:'instant'})
   range.value=49
   range.oninput()
   range.focus({preventScroll:true})
  }else $('.compare').focus({preventScroll:true})
 }
 $('.compare').onclick=$('.again').onclick=()=>compare(true)
 $('.done').onclick=()=>compare(false)
 const toggle=open=>{
  $('#contents').hidden=!open
  $('.menu').setAttribute('aria-expanded',String(open))
 }
 $('.menu').onclick=()=>toggle($('#contents').hidden)
 document.addEventListener('click',e=>{if(!e.target.closest('.menu'))toggle(false)})
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||$('dialog[open]'))return
  if(!$('#contents').hidden){toggle(false);$('.menu').focus()}
  if(!$('#comparison').hidden)compare(false)
 })
 for(const b of all('.language'))b.onclick=()=>{
  en=1-en
  render()
  if(b.closest('footer'))$('footer').scrollIntoView({block:'end',behavior:'instant'})
 }
 for(const dialog of all('dialog')){
  dialog.querySelector('.close').onclick=()=>dialog.close()
  dialog.addEventListener('click',e=>{
   const r=dialog.getBoundingClientRect()
   if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) dialog.close()
  })
 }
 $('.credits').onclick=()=>{$('#notes').showModal();$('#notes').scrollTop=0}
 render()
})()
