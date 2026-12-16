;(() => {
  const $ = selector => document.querySelector(selector)
  const note = $('#karst')
  $('#peaks').onclick = () => note.showModal()
  note.onclick = event => {
    if (event.target !== note) return
    const box = note.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) note.close()
  }

  const sheets = [$('#cover'), $('#xingping'), $('#closing')]
  const intervals = [$('#guilin'), $('#verse')]
  const china = $('#china')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const viewport = window.visualViewport
  let frame = 0

  function ease(value) {
    const t = Math.max(0, Math.min(1, value))
    return t * t * (3 - 2 * t)
  }

  function paint() {
    frame = 0
    if (reduced.matches) return
    const width = document.documentElement.clientWidth
    const top = viewport?.offsetTop ?? 0
    const height = Math.min(viewport?.height || window.innerHeight, sheets[0].getBoundingClientRect().height)
    if (!height) return
    const bottom = top + height
    const run = height * 0.43

    // Each paper strip gives both adjoining photographs the same inset.
    const [first, second] = intervals.map(strip => {
      const box = strip.getBoundingClientRect()
      return window.innerWidth * 0.055 * ease(Math.min(bottom - box.top, box.bottom - top) / run)
    })
    const mapMargin = (width - Math.min(width * 0.87, 1320)) / 2
    const end = mapMargin * ease((bottom - china.getBoundingClientRect().top) / run)
    const values = [first, Math.max(first, second), Math.max(second, end)]
    sheets.forEach((sheet, i) => {
      const inset = values[i].toFixed(2) + 'px'
      if (sheet.style.getPropertyValue('--inset') !== inset) sheet.style.setProperty('--inset', inset)
    })
  }

  function schedule() {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(paint)
  }

  function reset() {
    if (reduced.matches) {
      cancelAnimationFrame(frame)
      frame = 0
      sheets.forEach(sheet => sheet.style.removeProperty('--inset'))
    } else schedule()
  }

  const observer = new ResizeObserver(schedule)
  for (const el of [...sheets, ...intervals, china]) observer.observe(el)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
  window.addEventListener('pageshow', schedule)
  viewport?.addEventListener('resize', schedule, { passive: true })
  viewport?.addEventListener('scroll', schedule, { passive: true })
  reduced.addEventListener('change', reset)
  reset()
})()
