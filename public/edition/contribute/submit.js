(() => {
    const isEn = document.body.dataset.lang === 'en'
    const $ = (s) => document.querySelector(s)

    const fileInput = $('#photo')
    const dropZone = $('#drop')
    const dropMount = $('#drop-mount')
    const photoFigure = $('#photo-figure')
    const previewImg = $('#preview')
    const photoCredit = $('#photo-credit')
    const composeSec = $('#compose')
    const keepsakeSec = $('#keepsake')

    const form = $('#draft')
    const placeInput = $('#where')
    const creditInput = $('#f-credit')
    const dateInput = $('#f-date')
    const storyInput = $('#f-story')
    const contactInput = $('#f-contact')
    const rightsInput = $('#f-rights')
    const gpsMessage = $('#gps-message')
    const removePinBtn = $('#remove-pin')
    const submitBtn = $('#btn-submit')
    const formError = $('#form-error')

    const postcardBox = $('#postcard')
    const artImg = $('#art')
    const sealImg = $('#seal')
    const doneCode = $('#done-code')
    const downloadLink = $('#download')

    const PRESET_PLACES = {
        hangzhou: isEn ? 'Hangzhou, Zhejiang' : '浙江 · 杭州',
        linan: isEn ? 'Lin’an, Hangzhou' : '浙江 · 杭州 · 临安',
        qingshan: isEn ? 'Qingshan Lake, Lin’an' : '浙江 · 临安 · 青山湖',
        zhejiang: isEn ? 'Zhejiang' : '浙江',
        guilin: isEn ? 'Guilin, Guangxi' : '广西 · 桂林',
        tianmu: isEn ? 'Mount Tianmu, Lin’an' : '浙江 · 临安 · 天目山',
    }

    let selectedFile = null
    let previewUrl = ''
    let cardUrls = []
    let naturalWidth = 0
    let naturalHeight = 0
    let gpsLat = null
    let gpsLng = null

    const params = new URLSearchParams(location.search)
    const fromParam = (params.get('from') || '').toLowerCase()
    if (PRESET_PLACES[fromParam]) {
        placeInput.value = PRESET_PLACES[fromParam]
    }

    function formatSize(bytes) {
        if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB'
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
    }

    function clearCardUrls() {
        for (const u of cardUrls) URL.revokeObjectURL(u)
        cardUrls = []
    }

    function resetPhoto() {
        if (previewUrl) URL.revokeObjectURL(previewUrl)
        selectedFile = null
        previewUrl = ''
        naturalWidth = 0
        naturalHeight = 0
        gpsLat = null
        gpsLng = null
        gpsMessage.textContent = ''
        removePinBtn.hidden = true
        photoFigure.hidden = true
        dropMount.hidden = false
    }

    function handleFile(file) {
        formError.textContent = ''
        if (!file) return
        if (!file.type || !file.type.startsWith('image/')) {
            formError.textContent = isEn
                ? 'Please choose an image file (JPG, PNG, WebP, AVIF, or HEIC).'
                : '请选择图片文件（JPG / PNG / WebP / AVIF / HEIC）。'
            return
        }
        if (file.size > 20 * 1024 * 1024) {
            formError.textContent = isEn
                ? 'Please keep photos under 20 MB.'
                : '照片请控制在 20 MB 以内。'
            return
        }
        if (previewUrl) URL.revokeObjectURL(previewUrl)
        selectedFile = file
        previewUrl = URL.createObjectURL(file)
        gpsLat = null
        gpsLng = null
        gpsMessage.textContent = ''
        removePinBtn.hidden = true

        previewImg.onload = () => {
            naturalWidth = previewImg.naturalWidth || 0
            naturalHeight = previewImg.naturalHeight || 0
            const dims = naturalWidth && naturalHeight ? ` · ${naturalWidth} × ${naturalHeight}` : ''
            photoCredit.textContent = `${file.name} (${formatSize(file.size)}${dims})`
        }
        previewImg.src = previewUrl
        photoCredit.textContent = `${file.name} (${formatSize(file.size)})`
        dropMount.hidden = true
        photoFigure.hidden = false
    }

    dropMount.onclick = () => fileInput.click()
    $('#choose-another').onclick = () => fileInput.click()
    $('#again').onclick = () => {
        clearCardUrls()
        form.reset()
        resetPhoto()
        document.body.dataset.step = 'compose'
        keepsakeSec.hidden = true
        composeSec.hidden = false
        window.turnstile?.reset()
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    fileInput.onchange = () => {
        if (fileInput.files && fileInput.files[0]) handleFile(fileInput.files[0])
        fileInput.value = ''
    }

    let dragDepth = 0
    window.addEventListener('dragenter', (e) => {
        if (!e.dataTransfer?.types?.includes('Files')) return
        e.preventDefault()
        dragDepth++
        dropZone.hidden = false
    })
    window.addEventListener('dragover', (e) => {
        if (!e.dataTransfer?.types?.includes('Files')) return
        e.preventDefault()
    })
    window.addEventListener('dragleave', () => {
        dragDepth = Math.max(0, dragDepth - 1)
        if (dragDepth === 0) dropZone.hidden = true
    })
    window.addEventListener('drop', (e) => {
        e.preventDefault()
        dragDepth = 0
        dropZone.hidden = true
        const file = e.dataTransfer?.files?.[0]
        if (file) {
            if (document.body.dataset.step === 'done') {
                document.body.dataset.step = 'compose'
                keepsakeSec.hidden = true
                composeSec.hidden = false
            }
            handleFile(file)
        }
    })

    // Local JPEG EXIF GPS reader (only runs when user clicks "读取照片定位")
    async function readJpegGps(file) {
        const buf = await file.slice(0, 256 * 1024).arrayBuffer()
        const view = new DataView(buf)
        if (view.byteLength < 12 || view.getUint16(0) !== 0xffd8) return null
        let offset = 2
        while (offset + 4 < view.byteLength) {
            const marker = view.getUint16(offset)
            offset += 2
            if (marker === 0xffe1) {
                const len = view.getUint16(offset)
                const start = offset + 2
                if (
                    start + 6 < view.byteLength &&
                    view.getUint32(start) === 0x45786966 &&
                    view.getUint16(start + 4) === 0
                ) {
                    const tiff = start + 6
                    const le = view.getUint16(tiff) === 0x4949
                    const ifd0 = tiff + view.getUint32(tiff + 4, le)
                    const entries = view.getUint16(ifd0, le)
                    let gpsIfd = 0
                    for (let i = 0; i < entries; i++) {
                        const e = ifd0 + 2 + i * 12
                        if (view.getUint16(e, le) === 0x8825) {
                            gpsIfd = tiff + view.getUint32(e + 8, le)
                            break
                        }
                    }
                    if (!gpsIfd) return null
                    const gCount = view.getUint16(gpsIfd, le)
                    let latRef = 'N',
                        lngRef = 'E',
                        latArr = null,
                        lngArr = null
                    const readRat3 = (off) => {
                        const res = []
                        for (let k = 0; k < 3; k++) {
                            const num = view.getUint32(off + k * 8, le)
                            const den = view.getUint32(off + k * 8 + 4, le)
                            res.push(den ? num / den : 0)
                        }
                        return res[0] + res[1] / 60 + res[2] / 3600
                    }
                    for (let i = 0; i < gCount; i++) {
                        const e = gpsIfd + 2 + i * 12
                        const tag = view.getUint16(e, le)
                        if (tag === 1) latRef = String.fromCharCode(view.getUint8(e + 8))
                        if (tag === 3) lngRef = String.fromCharCode(view.getUint8(e + 8))
                        if (tag === 2) latArr = readRat3(tiff + view.getUint32(e + 8, le))
                        if (tag === 4) lngArr = readRat3(tiff + view.getUint32(e + 8, le))
                    }
                    if (latArr !== null && lngArr !== null) {
                        return {
                            lat: Math.round((latRef === 'S' ? -latArr : latArr) * 1e5) / 1e5,
                            lng: Math.round((lngRef === 'W' ? -lngArr : lngArr) * 1e5) / 1e5,
                        }
                    }
                }
                offset += len
            } else if ((marker & 0xff00) !== 0xff00) {
                break
            } else {
                offset += view.getUint16(offset)
            }
        }
        return null
    }

    $('#read-gps').onclick = async () => {
        if (!selectedFile) {
            gpsMessage.textContent = isEn ? 'Choose a photo first.' : '请先在左侧选择照片。'
            return
        }
        try {
            const coords = await readJpegGps(selectedFile)
            if (!coords) {
                gpsMessage.textContent = isEn
                    ? 'No GPS data in this file.'
                    : '照片中未读取到定位信息。'
                return
            }
            gpsLat = coords.lat
            gpsLng = coords.lng
            gpsMessage.textContent = `${coords.lat}, ${coords.lng}`
            removePinBtn.hidden = false
        } catch {
            gpsMessage.textContent = isEn ? 'Could not read GPS.' : '无法读取照片定位。'
        }
    }

    removePinBtn.onclick = () => {
        gpsLat = null
        gpsLng = null
        gpsMessage.textContent = ''
        removePinBtn.hidden = true
    }

    form.onsubmit = async (e) => {
        e.preventDefault()
        formError.textContent = ''
        if (!selectedFile) {
            formError.textContent = isEn ? 'Please choose a photo first.' : '请先在左侧选择要投稿的照片。'
            dropMount.focus()
            return
        }
        const place = placeInput.value.trim()
        if (!place) {
            formError.textContent = isEn ? 'Please enter the location.' : '请填写拍摄地点。'
            placeInput.focus()
            return
        }
        if (!rightsInput.checked) {
            formError.textContent = isEn
                ? 'Please confirm this is your own photograph and agree to non-commercial display.'
                : '请先勾选确认本人实拍与非商业展示授权。'
            rightsInput.focus()
            return
        }

        const labelSpan = submitBtn.querySelector('span')
        const origText = labelSpan.textContent
        submitBtn.disabled = true
        labelSpan.textContent = isEn ? 'Sending…' : '正在寄出…'

        try {
            const fd = new FormData()
            fd.append('website', ($('#f-trap')?.value || '').trim())
            const tsToken = form.querySelector('input[name="cf-turnstile-response"]')?.value || ''
            fd.append('cf-turnstile-response', tsToken)
            fd.append('photo', selectedFile)
            fd.append('place', place)
            fd.append('rights', '1')
            fd.append('credit', creditInput.value.trim())
            fd.append('shot_date', dateInput.value.trim())
            fd.append('story', storyInput.value.trim())
            fd.append('contact', contactInput.value.trim())
            if (gpsLat !== null && gpsLng !== null) {
                fd.append('lat', String(gpsLat))
                fd.append('lng', String(gpsLng))
            }
            if (naturalWidth) fd.append('width', String(naturalWidth))
            if (naturalHeight) fd.append('height', String(naturalHeight))

            const res = await fetch('/api/contribute', { method: 'POST', body: fd })
            const data = await res.json().catch(() => ({}))
            if (!res.ok || !data.ok) {
                throw new Error(data.error || (isEn ? 'Upload failed.' : '上传失败，请稍后重试。'))
            }

            // Render Codex keepsake postcard + animated SVG postmark
            clearCardUrls()
            const card = await window.makePostcard({
                photo: previewImg,
                place,
                author: creditInput.value.trim(),
                line: storyInput.value.trim(),
                en: isEn,
            })
            const paperUrl = URL.createObjectURL(card.paper)
            const resultUrl = URL.createObjectURL(card.result)
            cardUrls = [paperUrl, resultUrl]

            postcardBox.style.setProperty('--ratio', String(card.ratio))
            artImg.src = paperUrl
            sealImg.src = card.stamp
            Object.assign(sealImg.style, card.layout)
            downloadLink.href = resultUrl
            downloadLink.download = `jiuzhou-${data.code}.jpg`
            doneCode.textContent = (isEn ? 'ID · ' : '来稿编号 · ') + data.code

            document.body.dataset.step = 'done'
            composeSec.hidden = true
            keepsakeSec.hidden = false
            window.scrollTo({ top: 0, behavior: 'smooth' })
            $('#done-title').focus({ preventScroll: true })
        } catch (err) {
            formError.textContent = err instanceof Error ? err.message : String(err)
            window.turnstile?.reset()
        } finally {
            submitBtn.disabled = false
            labelSpan.textContent = origText
        }
    }
})()
