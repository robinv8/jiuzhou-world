window.issueImage = path => window.issueFiles?.[path] || path
;(() => {
  const $ = selector => document.querySelector(selector)
  const all = selector => [...document.querySelectorAll(selector)]
  let english = false
  const tr = pair => pair[Number(english)]
  const plates = [
    {
      titles: ['阳朔 · 江湾与村落', 'Yangshuo · A bend in the river'],
      alt: ['在广西阳朔，阳光越过峰林，照亮江湾两边的村落。','Sunlight falls across the villages on both banks of the river in Yangshuo, Guangxi.'],
      author: 'Willian Justen de Vasconcellos', url: 'https://unsplash.com/photos/karst-mountains-and-river-near-a-village-at-sunrise-vG6-pbX7024', img: $('.lead')
    },
    {
      titles: ['兴坪 · 浅滩', 'Xingping · The shallows'],
      alt: ['几排竹筏停在岸边，一个人站在近处的筏头。','A person stands on one of the bamboo rafts moored beside the shallows.'],
      author: 'Willian Justen de Vasconcellos', url: 'https://unsplash.com/photos/karst-mountains-rise-above-a-tranquil-river-with-bamboo-trees-uiLIZKss15Y', img: $('.bank img')
    },
    {
      titles: ['桂林 · 逆光漓江', 'Guilin · Light on the Li River'],
      alt: ['江上逆光，远处的船只剩下一点剪影。','A distant boat is silhouetted against the light on the river.'],
      author: 'Anthony Maw', url: 'https://unsplash.com/photos/mountains-and-river-under-a-cloudy-sky-H9HAjRoWNgI', img: $('#closing img')
    }
  ]
  function credit(a,p) {
    a.href=p.url
    a.textContent='© '+p.author+' ↗'
  }
  all('[data-credit]').forEach(a=>credit(a,plates[a.dataset.credit]))
  const gallery=$('#gallery')
  let current=0
  function view(i) {
    current=(i+plates.length)%plates.length
    const p=plates[current]
    $('#gallery img').src=p.img.src
    $('#gallery img').alt=tr(p.alt)
    $('#photoTitle').textContent=tr(p.titles)
    $('#plateText').textContent=tr(p.alt)
    $('#counter').textContent='0'+(current+1)+'　/　03'
    credit($('#gallery .by'),p)
  }
  all('[data-photo]').forEach(button => button.onclick=()=>{
    view(Number(button.dataset.photo))
    gallery.showModal()
  })
  $('#prev').onclick=()=>view(current-1)
  $('#next').onclick=()=>view(current+1)
  gallery.onkeydown=e=>{
    if(e.key==='ArrowLeft')view(current-1)
    if(e.key==='ArrowRight')view(current+1)
  }
  let touch
  gallery.ontouchstart=e=>touch=e.touches.length===1?e.touches[0]:null
  gallery.ontouchend=e=>{
    if(!touch)return
    const dx=e.changedTouches[0].clientX-touch.clientX
    if(Math.abs(dx)>Math.max(50,Math.abs(e.changedTouches[0].clientY-touch.clientY)*1.5))view(current-Math.sign(dx))
    touch=null
  }
  all('.aboutBtn').forEach(b=>b.onclick=()=>$('#about').showModal())
  all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
  for (const dialog of [gallery,$('#about')]){
    dialog.addEventListener('click', e=>{
      if(e.target!==dialog)return
      const r=dialog.getBoundingClientRect()
      if(dialog===gallery||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
    })
  }
  if ($('#more')) $('#more').onclick=()=>{
    const open=$('#karst').hidden
    $('#karst').hidden=!open
    $('#more').setAttribute('aria-expanded',String(open))
    $('#more span:last-child').textContent=open?'−':'＋'
  }
  const copy = all('[data-en]').map(el=>[el,[el.innerHTML,el.dataset.en]])
  function captions(){
    $('#sources').replaceChildren()
    plates.forEach((p,i)=>{
      p.img.alt=tr(p.alt)
      const a=document.createElement('a')
      a.target='_blank'
      a.rel='noopener'
      a.href=p.url
      a.textContent=tr(p.titles)+'　© '+p.author+' ↗'
      $('#sources').append(a)
      $('[data-photo="'+i+'"]').setAttribute('aria-label',tr(['打开漓江图集 · ','Open gallery · '])+tr(p.titles))
    })
    all('.language').forEach(b=>b.setAttribute('aria-label',tr(['Switch to English','切换至中文'])))
  }
  all('.language').forEach(b=>b.onclick=()=>{
    const anchor=b.closest('footer')||$('#cover')
    english=!english
    document.documentElement.lang=english?'en':'zh-CN'
    document.title=tr(['九州志 · 山河万里，人间万象','Jiuzhou · Landscapes and Life in China'])
    copy.forEach(([el,pair])=>el.innerHTML=tr(pair))
    window.setAtlasLanguage(english)
    window.setHangzhouLanguage(english)
    window.setExploreLanguage?.(english)
    captions()
    if(anchor.tagName==='FOOTER')anchor.scrollIntoView({behavior:'instant',block:'end'})
  })
  captions()
  const region = $('#atlas').dataset.start || '8'
  $('.at-tabs button[data-region="'+region+'"]').click()
})()

;(() => {
  const atlas = document.getElementById('atlas')
  const more = document.createElement('a')
  more.className = 'to-feature'
  atlas.querySelector('.at-credit').before(more)
  const descriptions = {
    'gx-xianggong':['从相公山望去，漓江在峰林间拐出一道弯。','The Li River bends between karst hills below Xianggong Mountain.'],
    'gx-karst':['暮色下的阳朔，竹筏上的灯在水面映出一点金色。','At dusk, a lantern on a raft casts a warm reflection on the water in Yangshuo.'],
    'zj-qiandao-meifeng':['从梅峰往下看，水道绕着一个个林木茂密的小岛。','From Meifeng, channels curve around the wooded islands of Qiandao Lake.'],
    'zj-westlake-willows':['从柳枝间望出去，湖岸在远处转了一个弯。','Beyond the willows, the shore of West Lake curves away.'],
    'zj-jianglang-reflection':['沿水面望去，江郎山的三座石峰又在倒影里出现了一次。','The three great rock pinnacles of Mount Jianglang reappear in the water.'],
    'zj-fuchun-dusk':['在建德，暮色把富春江两岸的山一层层分开。','Dusk separates the hills into layers along the Fuchun River in Jiande.'],
    'zj-town-wuzhen':['在乌镇，沿河人家的窗子开向水面。','In Wuzhen, windows of the canalside houses open onto the water.'],
    'hz-longjing-tea':['梅家坞在杭州西湖西南，茶树一行行顺着山坡起伏。','Rows of tea follow the hillsides of Meijiawu, southwest of West Lake.']
  }
  function connect() {
    const en = atlas.lang === 'en'
    const key = atlas.querySelector('.at-title h3').textContent
    const p = window.journeyPhotos.find(p=>p.place===key || p.placeEn===key)
    const texts=descriptions[p?.id]
    if(texts)atlas.querySelector('.at-story').textContent = texts[en?1:0]
    const gl=p?.region.startsWith('广西')
    more.hidden=!(gl || p?.region.startsWith('浙江'))
    if(gl || !window.openHangzhou){
      more.href=gl?(en?'/en/guilin/':'/guilin/'):'#hangzhou'
      more.onclick=null
    }else{
      more.href='#explore'
      more.onclick=e=>{e.preventDefault();window.openHangzhou()}
    }
    more.textContent=gl?(en?'Explore Guilin →':'走进桂林 →'):(window.openHangzhou?(en?'Explore Hangzhou ↗':'读杭州故事 ↗'):(en?'Explore Hangzhou ↓':'读杭州故事 ↓'))
  }
  new MutationObserver(connect).observe(atlas.querySelector('.at-title h3'),{childList:true})
  connect()
})()
