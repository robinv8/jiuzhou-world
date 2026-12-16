(() => {
    const atlas = document.getElementById('atlas')
    const regions = [
        [7, '广西', 'Guangxi', '漓江穿过桂北峰林，江水在相公山下拐出一道大弯。', 'The Li River sweeps around Xianggong Mountain, winding between the limestone peaks of northern Guangxi.'],
        [8, '云南', 'Yunnan', '从德钦飞来寺向西望，晨光先落在卡瓦格博峰的雪脊上。', 'Looking west from Feilai Temple in Deqin, the first light catches the snowy ridges of Kawagarbo.'],
        [6, '甘肃', 'Gansu', '敦煌城南，风在鸣沙山的沙脊两侧刻出明暗分明的坡面。', 'South of Dunhuang, wind shapes the ridges of the Mingsha dunes into slopes of light and shade.'],
        [5, '安徽', 'Anhui', '清晨从黄山始信峰向北望，层层花岗岩山峰从云雾中露出。', 'At dawn, granite peaks emerge through the mist north of Shixin Peak in the Huangshan Mountains.'],
        [4, '浙江', 'Zhejiang', '从浙西的湖岛与江湾，走到杭嘉湖平原上的茶园和水乡。', 'From the islands and river bends of western Zhejiang, travel east to tea fields and canal towns.'],
    ]
    let english = false
    let selected = regions[0]
    let index = 0
    const photos = () => window.journeyPhotos.filter(p => p.region.startsWith(selected[1]))
    const tr = (zh, en) => english ? en : zh
    const name = p => tr(p.place, p.placeEn)
    const area = p => tr(p.region, p.regionEn)
    const find = selector => atlas.querySelector(selector)
    const dialog = document.createElement('dialog')
    dialog.id = 'atlasDialog'
    dialog.innerHTML = `
        <button type="button" class="at-close" autofocus>×</button>
        <img alt="">
        <div class="at-caption"><strong></strong><span></span>
            <a target="_blank" rel="noopener"></a>
            <a target="_blank" rel="noopener"></a>
        </div>`
    document.body.append(dialog)
    atlas.innerHTML = `
        <div class="at-head">
            <h2></h2>
            <div class="at-tabs" role="group"></div>
        </div>
        <div class="at-spread">

            <div class="at-plate">
                <button type="button" class="at-photo" aria-haspopup="dialog">
                    <img alt="" loading="lazy">
                    <span aria-hidden="true">↗</span>
                </button>
                <div class="at-title" aria-live="polite" aria-atomic="true">
                    <h3></h3><span></span>
                </div>
                <p class="at-story"></p>
                <div class="at-spots" role="group"></div>
                <div class="at-credit"></div>
            </div>
        </div>`
    function renderPhoto() {
        const p = photos()[index]
        const img = find('.at-photo img')
        if (img.getAttribute('src') !== p.file) img.src = p.file
        img.alt = name(p)
        find('.at-photo').setAttribute('aria-label', tr('查看完整照片 · ', 'View full photograph · ') + name(p))
        find('.at-title h3').textContent = name(p)
        find('.at-title span').textContent = area(p)
        find('.at-credit').textContent = [p.year, p.author, p.license].join('  ·  ')
        find('.at-spots').querySelectorAll('button').forEach((button, i) => button.setAttribute('aria-pressed', i === index))
    }
    function renderRegion() {
        const key = String(selected[0])
        find('.at-tabs').querySelectorAll('button').forEach(el => el.setAttribute('aria-pressed', el.dataset.region === key))
        find('.at-story').textContent = selected[english ? 4 : 3]
        const list = photos()
        const spots = find('.at-spots')
        spots.hidden = list.length === 1
        spots.replaceChildren(...list.map((p, i) => {
            const b = document.createElement('button')
            b.type = 'button'
            b.textContent = name(p)
            b.onclick = () => { index = i; renderPhoto() }
            return b
        }))
        renderPhoto()
    }
    function choose(key) {
        const region = regions.find(r => r[0] === Number(key))
        if (!region || region === selected) return
        selected = region
        index = 0
        renderRegion()
    }
    regions.forEach(([key]) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.dataset.region = key
        button.onclick = () => choose(key)
        find('.at-tabs').append(button)
    })
    for (const group of atlas.querySelectorAll('[role="group"]')) {
        group.onkeydown = event => {
            if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return
            event.preventDefault()
            const buttons = Array.from(group.children)
            const next = buttons[(buttons.indexOf(event.target) + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length]
            next.focus()
            next.click()
        }
    }
    function fillDialog() {
        const p = photos()[index]
        const img = dialog.querySelector('img')
        img.src = p.file
        img.alt = name(p)
        dialog.setAttribute('aria-label', name(p))
        dialog.querySelector('.at-close').setAttribute('aria-label', tr('关闭', 'Close'))
        dialog.querySelector('strong').textContent = name(p) + ' · ' + area(p)
        dialog.querySelector('span').textContent = p.author + ' · ' + p.year
        const [license, source] = dialog.querySelectorAll('a')
        license.textContent = p.license
        license.href = p.licenseUrl
        source.textContent = tr('原作出处 ↗', 'View source ↗')
        source.href = p.source
    }
    find('.at-photo').onclick = () => {
        fillDialog()
        dialog.showModal()
    }
    dialog.querySelector('.at-close').onclick = () => dialog.close()
    dialog.onclick = e => { if (e.target === dialog) dialog.close() }
    dialog.onclose = () => find('.at-photo').focus({preventScroll: true})
    window.setAtlasLanguage = en => {
        english = Boolean(en)
        atlas.lang = dialog.lang = tr('zh-CN', 'en')
        find('.at-head h2').textContent = tr('山河舆图', 'Landscapes of China')
        find('.at-tabs').setAttribute('aria-label', tr('选择省区', 'Select a region'))
        find('.at-spots').setAttribute('aria-label', tr('选择地点', 'Select a place'))
        const label = key => regions.find(r => r[0] === Number(key))[english ? 2 : 1]
        find('.at-tabs').querySelectorAll('button').forEach(b => b.textContent = label(b.dataset.region))
        renderRegion()
        if (dialog.open) fillDialog()
    }
    window.setAtlasLanguage(false)
})()
