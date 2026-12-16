// Anchors use the illustration's 500-unit square, independent of viewport size.
window.teaStudy = {
  illustration:'/edition/images/longjing.webp',
  name:['茶树 · 枝叶与花','Tea plant in flower'],
  notes:[
    [450,54,366,20,'嫩芽','Bud','嫩芽蜷在枝头，颜色比老叶浅。','The new growth is paler than the mature leaves.'],
    [299,239,252,67,'茶花','Flower','白色花瓣间，簇着金黄的花蕊。','Golden stamens cluster inside the white petals.'],
    [423,282,365,390,'叶脉','Veins','翻到叶背，细脉从主脉向两侧分开。','Fine veins branch out from the central rib.']
  ]
}
document.querySelector('.teagarden').style.setProperty('--foreground',
  'url("' + window.issueImage(window.journeyPhotos.find(p=>p.id==='hz-longjing-tea').file) + '")')
