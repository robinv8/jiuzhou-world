// Render the same two layers for the on-screen animation and the saved JPEG.
// Only image pixels and the printed text are carried over, never EXIF metadata.
;(() => {
 const song='"Songti SC",STSong,"Source Han Serif SC","Noto Serif CJK SC",serif'
 function clipped(ctx,text,limit){
  if(ctx.measureText(text).width<=limit)return text
  const letters=Array.from(text)
  while(letters.length && ctx.measureText(letters.join('')+'…').width>limit)letters.pop()
  return letters.join('')+'…'
 }
 async function imprint(label,date){
  const svg=document.querySelector('#stamp-template').content.querySelector('svg').cloneNode(true)
  svg.setAttribute('width','928')
  svg.setAttribute('height','640')
  svg.style.color='#ad3924'
  svg.style.fontFamily=song
  const digits=svg.querySelector('#post-date')
  digits.style.fontFamily='"Times New Roman",serif'
  digits.textContent=date
  const arc=svg.querySelector('#post-place textPath')
  const meter=document.createElement('canvas').getContext('2d')
  const latin=/^[\x20-\x7E’·]+$/.test(label)
  const face=latin?'Georgia,serif':song
  let size=latin?13.5:16
  meter.font='600 '+size+'px '+face
  while(size>11 && meter.measureText(label).width>147){
   size-=.5
   meter.font='600 '+size+'px '+face
  }
  arc.style.fontSize=size+'px'
  arc.style.fontFamily=face
  arc.style.letterSpacing=latin?'.3px':'1px'
  arc.textContent=clipped(meter,label,148)
  const img=new Image()
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
  await img.decode()
  return img
 }
 function jpeg(canvas){
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('JPEG')),'image/jpeg',.96))
 }
 window.makePostcard=async ({photo,place,author,line,en})=>{
  const now=new Date()
  const date=[now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('.')
  const stamp=await imprint(window.postmarkPlace(place,en)||'JIUZHOU.WORLD',date)
  const surface=document.createElement('canvas')
  const w=surface.width=1800
  const edge=54, imageWidth=w-edge*2
  const imageH=Math.round(imageWidth*photo.naturalHeight/photo.naturalWidth)
  const h=surface.height=Math.min(2970,Math.max(720,imageH))+edge+318
  const g=surface.getContext('2d')
  g.imageSmoothingQuality='high'
  g.fillStyle='#faf6ea'
  g.fillRect(0,0,w,h)
  const ratio=Math.min(imageWidth/photo.naturalWidth,(h-edge-318)/photo.naturalHeight)
  const pw=photo.naturalWidth*ratio,ph=photo.naturalHeight*ratio
  g.drawImage(photo,(w-pw)/2,edge+(h-edge-318-ph)/2,pw,ph)
  g.fillStyle='#183b32'
  g.font='500 69px '+(en?'Georgia,serif':song)
  g.fillText(clipped(g,place,1150),edge+12,h-196)
  if(line){
   g.font='39px '+song
   g.fillStyle='#465c51'
   g.fillText(clipped(g,line.replace(/\s+/g,' '),1130),edge+12,h-126)
  }
  const base=h-(line?53:93)
  g.fillStyle='#89341f'
  g.font='600 36px '+song
  g.fillText('九 州 志',edge+12,base)
  g.fillStyle='#536058'
  g.font='34px Georgia,'+song
  g.fillText(clipped(g,date+(author?'    /    © '+author:''),956),edge+190,base)
  const paper=await jpeg(surface)
  // Rotate about the centre of the round seal, keeping the cancellation lines.
  const width=552,height=width*160/232
  const x=w-242,y=h-202
  g.translate(x,y)
  g.rotate(-.215)
  g.drawImage(stamp,-width*152/232,-height/2,width,height)
  const result=await jpeg(surface)
  return {paper,result,stamp:stamp.src,layout:{
   left:(x-width*152/232)/w*100+'%',top:(y-height/2)/h*100+'%',width:width/w*100+'%'
  },ratio:w/h,date}
 }
})()
