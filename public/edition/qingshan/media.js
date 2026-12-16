// Use the originals already credited in Lin’an without duplicating the files.
;(() => {
 const shared = key => {
  const item = window.linanMedia[key]
  return {...item, file:item.file}
 }
 const birds = (name,id,cn,en) => ({
  file:'/edition/images/'+name+'.webp', author:'Wang.QG',
  source:'https://www.inaturalist.org/photos/'+id,
  license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/',
  caption:[cn+' · 青山水库 · 2024.11.16 观察记录',en+' · Qingshan Reservoir · Observed 16 Nov 2024']
 })
 window.lakeMedia = {
  rays:shared('rays'),
  vista:{
   file:'/edition/images/qingshan.webp', author:'MasaneMiyaPA',
   source:'https://commons.wikimedia.org/wiki/File:20200503%E9%9D%92%E5%B1%B1%E6%B9%96.jpg',
   license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',
   caption:['青山湖远眺 · 2020.05.03','Across Qingshan Lake · 3 May 2020']
  },
  spring:shared('spring'),
  canopy:{
   file:'/edition/images/canopy.webp',author:'vista pan',
   source:'https://unsplash.com/photos/sunlight-filters-through-a-dense-bamboo-forest-eujJBI0Bmy0',
   license:'Unsplash',licenseUrl:'https://unsplash.com/license',
   caption:['青山湖 · 逆光中的枝叶','Qingshan Lake · Backlit foliage']
  },
  cypress:shared('cypress'),
  waterbird:birds('waterbird','450789486','浮叶旁的野鸭','A duck beside the floating leaves'),
  pair:birds('pair','450789485','两只野鸭','Two ducks on the water'),
  morning:shared('morning')
 }
})()
