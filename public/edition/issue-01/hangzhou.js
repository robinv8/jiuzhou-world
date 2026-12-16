;(() => {
    const section = document.getElementById('hangzhou')
    const stories = [
        {
            label: ['人文历史', 'History'],
            title: ['西湖边的两座雷峰塔', 'The two pagodas of West Lake'],
            intro: ['相隔九十年的两张照片里，西湖南岸的塔影换了模样。', 'Two photographs, ninety years apart, trace a changing silhouette on the southern shore of West Lake.'],
            cover: 1,
            photos: [
                {
                    file: '/edition/images/hz-1919-leifeng.webp',
                    caption: ['旧雷峰塔', 'The original Leifeng Pagoda'],
                    year: '1919', author: 'Sidney D. Gamble', license: 'CC0',
                    source: 'Leifeng_Pagoda_taken_before_1924_01',
                    text: ['甘博走近雷峰塔时，塔身的砖缝里已经长出了树。照片里，枝条从拱门旁伸出来，一直探到塔顶。五年后，1924 年，旧塔倒塌了。',
                        'When Sidney D. Gamble photographed Leifeng Pagoda in 1919, trees had taken root in the brickwork. Branches reached out beside the arched openings and above the broken crown. Five years later, in 1924, the tower collapsed.'],
                },
                {
                    file: '/edition/images/zj-westlake-leifeng.webp',
                    caption: ['夕照中的雷峰塔', 'Leifeng Pagoda at sunset'],
                    year: '2009', author: 'Jakub Hałun', license: 'CC BY-SA 3.0',
                    source: '20090524_Hangzhou_West_Lake_7569',
                    text: ['再把目光移到湖上。2009 年的傍晚，一艘小船驶过树影，金色天光把重建后层层挑起的塔檐勾了出来。今天在西湖边看「雷峰夕照」，看到的便是这座新塔。',
                        'In 2009, a boat crosses the reflection of the trees. Beyond it, evening light picks out the upturned eaves of the rebuilt pagoda. This is the tower that visitors now see in the celebrated view known as “Leifeng in the Evening Glow.”'],
                },
            ],
        },
        {
            label: ['地方食味', 'Food'],
            title: ['梅家坞的茶，盘中的虾', 'Tea in the hills, shrimp on the plate'],
            cover: 0,
            photos: [
                {
                    file: '/edition/images/hz-longjing-tea.webp',
                    caption: ['梅家坞龙井茶园 · 11 月', 'Longjing tea fields in Meijiawu · November'],
                    year: '2018', author: 'Peter K Burian', license: 'CC BY-SA 4.0',
                    source: 'Longjing_Tea_field,_Dragon_Well_area,_Meijiawu_China',
                    text: ['翻过西湖西南的山，梅家坞的茶树沿坡一行行铺开。清明前后，龙井抽出嫩芽。杭州人把春茶泡进杯子里，也把它带进了厨房。',
                        'In Meijiawu, southwest of West Lake, rows of tea bushes follow the slopes. Around Qingming in early April, tender Longjing shoots appear. In Hangzhou some of this spring tea finds its way into the kitchen.'],
                },
                {
                    file: '/edition/images/hz-food-shrimp.webp',
                    caption: ['杭帮菜龙井虾仁', 'Shrimp stir-fried with Longjing tea'],
                    year: '2024', author: 'Zheng Zhou', license: 'CC BY-SA 4.0',
                    source: 'Shrimp_Stir-fried_with_Dragon_Well_Tea',
                    text: ['剥好的河虾仁和嫩茶叶一同快炒，茶叶舒展，点在白净的虾仁之间。这道杭帮菜叫龙井虾仁。虾肉的清甜里，留着一点茶香。',
                        'Peeled river shrimp and young tea leaves meet briefly in a hot wok. The leaves uncurl among the pale shrimp, lending a delicate fragrance to their natural sweetness. The dish takes its name from the tea, Longjing, or Dragon Well.'],
                },
            ],
        },
        {
            label: ['城市生活', 'City life'],
            title: ['从杭州街头到东站', 'From a Hangzhou street to the station'],
            cover: 0,
            photos: [
                {
                    file: '/edition/images/hz-1984-street.webp',
                    caption: ['杭州街市', 'A street market in Hangzhou'],
                    year: '1984', author: 'BabelStone', license: 'CC BY-SA 4.0',
                    source: 'Hangzhou_street_scene_1984',
                    text: ['1984 年的杭州街头，阳光透过树叶落在路面上。人群里有一件鲜红的上衣，右边的草帽旁是一捆扎好的行李。',
                        'Sunlight filters through the trees onto a Hangzhou street in 1984. Look for the red shirt in the crowd and the bundle tied with cord beside a straw hat on the right.'],
                },
                {
                    file: '/edition/images/hz-town-east-station.webp',
                    caption: ['杭州东站候车大厅', 'The concourse at Hangzhou East'],
                    year: '2018', author: 'Staeiou', license: 'CC BY-SA 4.0',
                    source: 'Hangzhou_East_railway_station_interior',
                    text: ['三十四年后，镜头来到杭州东站。抬头是成列的灯光，低头看，候车厅里一排排座椅一直延伸到远处的显示屏。',
                        'Thirty-four years later, the scene shifts to Hangzhou East. Lines of lights run overhead and rows of seats stretch towards the screens at the far end of the waiting hall.'],
                },
            ],
        },
    ]

    const reader = document.createElement('dialog')
    reader.id = 'hz-reader'
    reader.setAttribute('aria-labelledby', 'hz-reader-title')
    reader.innerHTML = `
        <div class="hz-bar">
            <span></span>
            <button type="button" autofocus><span></span><svg width="19" height="19" viewBox="0 0 20 20" stroke="currentColor" aria-hidden="true"><path d="M3 3l14 14M3 17L17 3"/></svg></button>
        </div>
        <article></article>`
    document.body.append(reader)
    section.innerHTML = `
        <div class="hz-content">
            <div class="hz-kicker"></div>
            <h2 id="hz-heading"></h2>
            <div class="hz-grid"></div>
        </div>`
    section.setAttribute('aria-labelledby', 'hz-heading')

    let language = 0
    let active = null
    const phrase = pair => pair[language]
    const arrow = '<svg width="26" height="16" viewBox="0 0 26 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M1 8H24M17 1L24 8L17 15"/></svg>'
    const previews = stories.map(story => {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'hz-story'
        button.setAttribute('aria-haspopup', 'dialog')
        button.innerHTML = `
            <span class="hz-cover"><img alt="" loading="lazy"></span>
            <span class="hz-label"></span>
            <span class="hz-story-title"><span></span>${arrow}</span>
            ${story.intro ? '<span class="hz-intro"></span>' : ''}`
        button.querySelector('img').src = window.issueImage(story.photos[story.cover].file)
        button.onclick = () => {
            active = story
            fillReader()
            reader.showModal()
            reader.scrollTop = 0
        }
        section.querySelector('.hz-grid').append(button)
        return button
    })

    const licenseLink = {
        'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/',
        'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
        'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
    }
    function fillReader() {
        reader.querySelector('.hz-bar > span').textContent = phrase(['杭州', 'Hangzhou']) + '　/　' + phrase(active.label)
        reader.querySelector('button span').textContent = phrase(['关闭', 'Close'])
        const article = reader.querySelector('article')
        article.innerHTML = `<h2 id="hz-reader-title">${phrase(active.title)}</h2>`
        active.photos.forEach(photo => {
            const part = document.createElement('div')
            part.className = 'hz-part'
            const source = 'https://commons.wikimedia.org/wiki/File:' + photo.source + '.' + 'jpg'
            part.innerHTML = `
                <figure>
                    <img alt="${phrase(photo.caption)}">
                    <figcaption>
                        <span>${phrase(photo.caption)}</span>
                        <span><a href="${source}" target="_blank" rel="noopener">${photo.author} ↗</a> ·
                            <a href="${licenseLink[photo.license]}" target="_blank" rel="noopener">${photo.license}</a></span>
                    </figcaption>
                </figure>
                <div><time>${photo.year}</time><p>${phrase(photo.text)}</p></div>`
            part.querySelector('img').src = window.issueImage(photo.file)
            article.append(part)
        })
    }
    reader.querySelector('button').onclick = () => reader.close()
    reader.addEventListener('click', event => { if (event.target === reader) reader.close() })
    reader.addEventListener('close', () => {
        previews[stories.indexOf(active)]?.focus({ preventScroll: true })
        active = null
        reader.querySelector('article').replaceChildren()
    })
    window.setHangzhouLanguage = english => {
        language = english ? 1 : 0
        section.lang = reader.lang = phrase(['zh-CN', 'en'])
        section.querySelector('.hz-kicker').innerHTML = '<i>03</i>' + phrase(['地方志　／　浙江', 'Local stories　/　Zhejiang'])
        section.querySelector('h2').textContent = phrase(['杭州，湖山之外', 'Hangzhou beyond the lake'])
        previews.forEach((button, i) => {
            const story = stories[i]
            button.querySelector('.hz-label').textContent = phrase(story.label)
            button.querySelector('.hz-story-title span').textContent = phrase(story.title)
            if (story.intro) button.querySelector('.hz-intro').textContent = phrase(story.intro)
            button.setAttribute('aria-label', phrase(['阅读全文，', 'Read story, ']) + phrase(story.title))
        })
        if (reader.open) fillReader()
    }
    window.setHangzhouLanguage(false)
})()
