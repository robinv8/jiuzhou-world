;(() => {
  const $ = q => document.querySelector(q)
  const sheet = $('#atlasShelf')
  const places = [
    [7,'桂林','Guilin','广西','Guangxi','峰林之间，漓江转了一个弯。','The Li River winds between karst peaks.','gx-xianggong'],
    [8,'德钦','Deqin','云南','Yunnan','晨光落在卡瓦格博的雪脊。','First light on the snowy ridges of Kawagarbo.','yn-kawagarbo'],
    [6,'敦煌','Dunhuang','甘肃','Gansu','风在鸣沙山上刻出沙脊。','Wind-carved ridges in the Mingsha dunes.','gs-mingsha'],
    [5,'黄山','Huangshan','安徽','Anhui','从始信峰向北，石峰层层叠叠。','Granite peaks north of Shixin Peak.','ah-huangshan'],
    [4,'杭州','Hangzhou','浙江','Zhejiang','从柳枝间望向西湖。','West Lake through the willows.','zj-westlake-willows']
  ]
  let current=location.hash==='#china'?4:7
  const photos = window.journeyPhotos
  const buttons = places.map(([key],index) => {
    const b = document.createElement('button')
    b.type='button'
    b.dataset.place=key
    b.innerHTML='<i aria-hidden="true">0'+(index+1)+'</i><strong></strong><span></span>'
    b.onclick=()=>{current=key;render()}
    $('.locations').append(b)
    return b
  })
  function render(){
    const lang=Number(document.documentElement.lang==='en')
    buttons.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(places[i][0]===current))
      b.querySelector('strong').textContent=places[i][1+lang]
      b.querySelector('span').textContent=places[i][3+lang]
    })
    const place=places.find(p=>p[0]===current)
    const photo=photos.find(p=>p.id===place[7])
    const img=$('.sample-photo img')
    if(img.getAttribute('src')!==photo.file){
      const next = new Image()
      next.alt = lang ? photo.placeEn : photo.place
      next.loading = 'lazy'
      next.src = photo.file
      img.replaceWith(next)
    }
    $('.sample-copy strong').textContent=lang?photo.placeEn:photo.place
    $('.caption-line').textContent=place[5+lang]
    $('.sample-credit').textContent='© '+photo.author+' · '+photo.year+' · '+photo.license+' ↗'
    $('.sample-credit').href=photo.source
  }
  $('.open-place').onclick=()=>{
    $('#atlas .at-tabs button[data-region="'+current+'"]').click()
    $('#atlas .at-spots button:nth-child('+(current===4?2:1)+')')?.click()
    sheet.showModal()
    sheet.scrollTop=0
  }
  $('#atlas .to-feature').addEventListener('click',()=>sheet.close())
  sheet.addEventListener('click',e=>{
    const r=sheet.getBoundingClientRect()
    if(e.target===sheet && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))sheet.close()
  })
  new MutationObserver(render).observe(document.documentElement,{attributeFilter:['lang']})
  render()
})()
