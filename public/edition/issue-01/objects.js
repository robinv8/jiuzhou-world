;(() => {
  const $ = selector => document.querySelector(selector)
  const root = $('#explore')
  const overlay = $('#object-dialog')
  const shelf = $('#hzShelf')
  const photo = id => window.journeyPhotos.find(p => p.id === id)
  const unsplash = (file,author,slug) => ({
    file:'/edition/images/'+file+'.webp',author,source:'https://unsplash.com/photos/'+slug,
    license:'Unsplash',licenseUrl:'https://unsplash.com/license'
  })
  const pages = [
    {
      city:['桂林','Guilin'], province:['广西','Guangxi'], name:['桂林卤菜粉','Guilin rice noodles'],
      photo:unsplash('xingping','Willian Justen de Vasconcellos','a-person-stands-on-a-cobblestone-street-in-a-market-jmxti7RU-1Q'),
      location:['兴坪古镇','Xingping Old Town'], alt:['兴坪古镇，阳光照进小巷，一位行人站在两排摊铺之间。','A passerby in a lane of sunlit market stalls in Xingping.'],
      art:[0,0,642,580,396,52,76],
      notes:[
        [124,210,72,130,'卤肉','Braised meat','卤肉切成薄片，顺着碗边铺开。','Thin slices of braised meat line the bowl.'],
        [342,158,397,69,'锅烧','Guoshao','锅烧的脆皮下，肥瘦层层相间。','Crisp pork rind tops layers of meat and fat.'],
        [265,304,417,379,'米粉','Rice noodles','圆米粉拌上碗底的卤水，趁热吃。','Toss the warm noodles in the sauce underneath.']
      ]
    },
    {
      city:['杭州','Hangzhou'],province:['浙江','Zhejiang'],name:['龙井茶枝','A sprig of tea'],
      photo:photo('hz-longjing-tea'),location:['梅家坞 · 2018 年 11 月','Meijiawu · Nov 2018'],alt:['梅家坞的茶树沿山坡成行生长。','Tea bushes in rows on a hillside in Meijiawu.'],
      art:[648,0,606,581,366,68,70],
      notes:[
        [356,106,276,42,'嫩芽','Bud','枝头新发的嫩芽，和嫩叶一起摘下。','A new bud is picked with the tender leaves.'],
        [227,221,70,143,'茶花','Tea blossom','白色花瓣间，聚着一簇金黄色的花蕊。','Golden stamens cluster inside the white petals.'],
        [322,267,419,360,'叶脉','Leaf veins','从叶片中间的主脉，能看见细脉向两边分开。','Smaller veins branch out from the midrib.']
      ]
    },
    {
      city:['景德镇','Jingdezhen'],province:['江西','Jiangxi'],name:['青花梅瓶','Blue-and-white meiping vase'],
      photo:unsplash('jingdezhen','jason hu','aerial-view-of-a-traditional-village-by-the-water-bQ2iVLMxCAE'),
      location:['景德镇（据作者说明）','Jingdezhen (per photographer)'],alt:['水岸的屋顶连成一片，行人沿石墩过河。','Tiled roofs beside the river and a crossing of stepping stones.'],
      art:[0,589,640,665,386,61,38],
      notes:[
        [250,68,381,55,'瓶口','Mouth','瓶口小，肩部却向两侧舒展开来。','A narrow mouth above broad, rounded shoulders.'],
        [199,192,65,157,'缠枝莲','Lotus scroll','细茎在花叶间穿行，把一朵朵莲花连起来。','Winding stems link the lotus flowers.'],
        [282,327,416,389,'青花','Cobalt blue','隔着透明的釉，仍能看清蓝色的笔触。','Cobalt brushstrokes show through the clear glaze.']
      ]
    },
    {
      city:['敦煌','Dunhuang'],province:['甘肃','Gansu'],name:['琵琶','Pipa lute'],
      photo:photo('gs-mingsha'),location:['鸣沙山','Mingsha dunes'],alt:['敦煌鸣沙山，风在沙脊两侧刻出明暗。','Sunlight and shadow on the dunes of Mingsha.'],
      art:[647,581,607,673,350,75,46],
      notes:[
        [374,94,192,58,'弦轴','Pegs','琴头两旁伸出的弦轴，用来调节琴弦的松紧。','The pegs adjust string tension.'],
        [237,213,80,166,'品','Frets','顺着琴颈向下看，横排的品越来越密。','The frets get closer together towards the body.'],
        [240,331,388,380,'面板','Soundboard','弦的下方，是一块梨形的面板。','The soundboard beneath the strings is pear-shaped.']
      ]
    }
  ]
  if (window.teaStudy) Object.assign(pages[1], window.teaStudy)
  let current = Number(root.dataset.start || 0), language = 0, marked = -1
  const tr = pair => pair[language]
  const number = i => String(i+1).padStart(2,'0')
  const arrow = (n) => change((n+pages.length)%pages.length)
  const place = p => language ? p.city[1]+', '+p.province[1] : p.province[0]+' · '+p.city[0]
  const sheet = window.issueImage('/edition/images/specimens.webp')

  // Each object uses its own window into the transparent illustration sheet.
  function art(i) {
    const [x,y,w,h] = pages[i].art
    const box = document.createElement('span')
    box.className = 'specimen-window'
    box.style.aspectRatio = w+'/'+h
    const img = new Image()
    img.src = sheet
    img.alt = ''
    img.draggable = false
    img.style.cssText = 'width:'+1254/w*100+'%;left:'+-x/w*100+'%;top:'+-y/h*100+'%'
    box.append(img)
    return box
  }
  const buttons = pages.map((page,i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.append(art(i),document.createElement('span'))
    b.onclick = () => change(i)
    $('.object-tabs').append(b)
    return b
  })
  function note(index) {
    const item = pages[current]
    marked = index
    root.querySelectorAll('.callouts button').forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===index))
      $('.rulers').children[i].classList.toggle('picked',i===index)
    })
    $('.study figcaption i').textContent = (language?'Fig. ':'图 ')+number(current)
    $('.study figcaption span').textContent = marked < 0 ? tr(item.name) : item.notes[marked][6+language]
  }
  function draw(i) {
    const item = pages[i]
    const [,,,,width,x,y]=item.art
    const object = item.illustration ? new Image() : art(i)
    if (item.illustration) {
      object.src = window.issueImage(item.illustration)
      object.alt = ''
      object.draggable = false
    } else object.style.cssText += ';width:'+width/5+'%;left:'+x/5+'%;top:'+y/5+'%'
    $('.object-art').replaceChildren(object)
    $('.rulers').innerHTML = item.notes.map(([x,y,a,b]) => {
      const side = Math.sign(a-x)
      const edge = a-side*(language ? 60 : 33)
      return '<g><path d="M'+x+' '+y+' L'+(edge-side*13)+' '+b+' H'+edge+'"/><circle cx="'+x+'" cy="'+y+'" r="4"/></g>'
    }).join('')
    const pins=item.notes.map(([,,a,b,zh,en],j)=>{
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = language ? en : zh
      button.style.cssText = 'left:'+a/5+'%;top:'+b/5+'%'
      button.setAttribute('aria-controls','detail-line')
      button.onclick = () => {
        note(j===marked?-1:j)
        const caption = $('#detail-line')
        if(caption.getBoundingClientRect().bottom > innerHeight) caption.scrollIntoView({block:'nearest'})
      }
      return button
    })
    $('.callouts').replaceChildren(...pins)
    note(-1)
  }
  function change(i,animate=true) {
    const prev = current
    current = i
    const item = pages[i], story = window.objectStories[i]
    root.dataset.entry = i
    buttons.forEach((b,j)=>{
      b.setAttribute('aria-pressed',String(i===j))
      b.lastChild.textContent = tr(pages[j].city)
      b.setAttribute('aria-label',tr(pages[j].city)+' · '+tr(pages[j].name))
    })
    const img = $('.view-photo img')
    img.src = window.issueImage(item.photo.file)
    img.alt = tr(item.alt)
    $('.view-photo').setAttribute('aria-label',tr(['查看完整照片','View full photograph'])+' · '+tr(item.location))
    $('.view figcaption span').textContent = tr(item.location)
    const by = $('.view figcaption a')
    by.textContent = '© '+item.photo.author
    by.href = item.photo.source
    $('#place-title').textContent = tr(story.title)
    $('.region-note').textContent = place(item)
    $('.standfirst').textContent = tr(story.intro)
    $('.object-number').textContent = number(i)
    draw(i)
    if(animate && prev!==i && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      const forward = (i-prev+4)%4===1 || (i>prev && i-prev!==3)
      $('.spread').animate([{transform:'translateX('+(forward?15:-15)+'px)',opacity:.56},{transform:'none',opacity:1}],{duration:340,easing:'cubic-bezier(.2,.65,.3,1)'})
    }
  }
  const link = (url,label) => {
    const a = document.createElement('a')
    a.href = url
    a.target = '_blank'
    a.rel = 'noopener'
    a.textContent = label+' ↗'
    return a
  }
  function read(full) {
    const page = pages[current], copy = window.objectStories[current]
    const image = overlay.querySelector('img')
    overlay.querySelector('figcaption').id = 'object-caption'
    image.src = window.issueImage(page.photo.file)
    image.alt = tr(page.alt)
    overlay.classList.toggle('full-view',full)
    overlay.setAttribute('aria-labelledby',full?'object-caption':'story-title')
    overlay.querySelector('figcaption').replaceChildren(tr(page.location)+'　',link(page.photo.source,page.photo.author),'　',link(page.photo.licenseUrl,page.photo.license))
    const text = overlay.querySelector('article')
    text.innerHTML = '<small></small><h2 id="story-title"></h2>'
    text.querySelector('small').textContent = place(page)
    text.querySelector('h2').textContent = full ? tr(page.location) : tr(copy.title)
    for(const section of copy.sections){
      const title = document.createElement('h3'), body = document.createElement('p')
      title.textContent = tr(section.title)
      body.textContent = tr(section.body)
      text.append(title,body)
    }
    text.append(link(copy.source[2],tr(copy.source)))
    if(current===0){
      const city=document.createElement('a')
      city.href=language?'/en/guilin/#breakfast':'/guilin/#breakfast'
      city.textContent=tr(['走进桂林的米粉店 →','Inside a Guilin noodle shop →'])
      text.append(document.createElement('br'),city)
    }
    if(current===1){
      const more = document.createElement('button')
      more.textContent=tr(['再读杭州的街市与西湖 →','More stories from Hangzhou →'])
      more.onclick=()=>{overlay.close();window.openHangzhou()}
      text.append(more)
    }
    overlay.showModal()
    overlay.scrollTop=0
  }
  window.openHangzhou = () => {shelf.showModal();shelf.scrollTop=0}
  shelf.querySelector('.leaveShelf').onclick = () => shelf.close()
  overlay.querySelector('.close').onclick = () => overlay.close()
  for(const d of [overlay,shelf]) d.addEventListener('click',e=>{
    const r = d.getBoundingClientRect()
    if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()
  })
  $('.object-read').onclick = () => read(false)
  $('.view-photo').onclick = () => read(true)
  function turnPage(step) {
    arrow(current+step)
    const tabs = $('.object-tabs')
    if(tabs.getBoundingClientRect().top < 0) tabs.scrollIntoView({block:'start'})
  }
  $('.object-prev').onclick = () => turnPage(-1)
  $('.object-next').onclick = () => turnPage(1)
  root.onkeydown = e => {
    if(!['ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault()
    arrow(current+(e.key==='ArrowLeft'?-1:1))
    if(e.target.closest('.object-tabs,.callouts')) buttons[current].focus({preventScroll:true})
  }
  let start
  const spread = $('.spread')
  spread.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
  spread.addEventListener('touchcancel',()=>{start=null})
  spread.addEventListener('touchend',e=>{
    if(!start)return
    const dx=e.changedTouches[0].clientX-start.clientX
    const dy=e.changedTouches[0].clientY-start.clientY
    if(Math.abs(dx)>Math.max(55,Math.abs(dy)*1.7))arrow(current-Math.sign(dx))
    start=null
  },{passive:true})
  window.setExploreLanguage = en => {
    language = Number(en)
    root.lang = overlay.lang = shelf.lang = en?'en':'zh-CN'
    change(current,false)
  }
  window.setExploreLanguage(document.documentElement.lang==='en')
})()
