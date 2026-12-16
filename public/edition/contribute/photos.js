// The two language editions have distinct canonical URLs.
;(() => {
 const english = location.pathname.startsWith('/en/')
 const target = english ? location.pathname.slice(3) : '/en' + location.pathname
 for (const b of document.querySelectorAll('.language')) {
  b.setAttribute('aria-label', english ? '切换至中文' : 'Switch to English')
  b.onclick = () => location.assign(target + (b.closest('footer') ? '#languages' : location.hash))
 }
 if (location.hash === '#share-photos') location.replace((english ? '/en' : '') + '/contribute/')
})()
