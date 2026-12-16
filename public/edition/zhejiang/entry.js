;(() => {
 const link = document.querySelector('#china .go-province')
 const shelf = link.cloneNode()
 document.querySelector('#atlasShelf #atlas').before(shelf)
 function refresh(){
   const en = document.documentElement.lang === 'en'
   for(const a of [link,shelf]){
    a.textContent=en?'Explore Zhejiang →':'走进浙江　→'
    a.href=(en?'/en':'')+'/zhejiang/'
   }
 }
 new MutationObserver(refresh).observe(document.documentElement,{attributeFilter:['lang']})
 if(location.pathname.startsWith('/en/'))document.querySelector('.language').click()
 refresh()
})()
