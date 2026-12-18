(() => {
    const isEn = document.body.dataset.lang === 'en'
    const $ = (s) => document.querySelector(s)

    const fileInput = $('#photo-input')
    const dropZone = $('#drop-zone')
    const stepInvite = $('#step-invite')
    const stepCompose = $('#step-compose')
    const stepDone = $('#step-done')
    const inviteError = $('#invite-error')
    const formError = $('#form-error')

    const previewImg = $('#preview-img')
    const previewInfo = $('#preview-info')
    const form = $('#submit-form')
    const placeInput = $('#f-place')
    const creditInput = $('#f-credit')
    const dateInput = $('#f-date')
    const storyInput = $('#f-story')
    const contactInput = $('#f-contact')
    const rightsInput = $('#f-rights')
    const gpsStatus = $('#gps-status')
    const clearGpsBtn = $('#btn-clear-gps')
    const submitBtn = $('#btn-submit')

    const postcardImg = $('#postcard-img')
    const doneCode = $('#done-code')
    const downloadLink = $('#btn-download')

    const PRESET_PLACES = {
        hangzhou: isEn ? 'Hangzhou, Zhejiang' : '浙江杭州',
        linan: isEn ? 'Lin’an, Hangzhou' : '浙江杭州临安',
        qingshan: isEn ? 'Qingshan Lake, Lin’an' : '浙江临安青山湖',
        zhejiang: isEn ? 'Zhejiang' : '浙江',
        guilin: isEn ? 'Guilin, Guangxi' : '广西桂林',
        tianmu: isEn ? 'Mount Tianmu, Lin’an, Hangzhou' : '浙江临安天目山',
    }

    let selectedFile = null
    let previewUrl = ''
    let naturalWidth = 0
    let naturalHeight = 0
    let gpsLat = null
    let gpsLng = null
    let activeCallSlug = ''

    const params = new URLSearchParams(location.search)
    const fromParam = (params.get('from') || '').toLowerCase()
    if (PRESET_PLACES[fromParam]) {
        placeInput.value = PRESET_PLACES[fromParam]
        if (fromParam === 'tianmu') activeCallSlug = 'tianmu'
    }

    function showStep(step) {
        stepInvite.hidden = step !== 'invite'
        stepCompose.hidden = step !== 'compose'
        stepDone.hidden = step !== 'done'
        window.scrollTo({ top: 0, behavior: 'smooth' })
        if (step === 'compose') $('#compose-heading').focus({ preventScroll: true })
        if (step === 'done') $('#done-heading').focus({ preventScroll: true })
    }

    function formatSize(bytes) {
        if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB'
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
    }

    function handleFile(file) {
        inviteError.textContent = ''
        formError.textContent = ''
        if (!file) return
        if (!file.type || !file.type.startsWith('image/')) {
            inviteError.textContent = isEn
                ? 'Please choose an image file (JPG, PNG, WebP, AVIF, or HEIC).'
                : '请选择图片文件（JPG / PNG / WebP / AVIF / HEIC）。'
            return
        }
        if (file.size > 20 * 1024 * 1024) {
            inviteError.textContent = isEn
                ? 'Please keep photos under 20 MB.'
                : '照片请控制在 20 MB 以内。'
            return
        }
        if (previewUrl) URL.revokeObjectURL(previewUrl)
        selectedFile = file
        previewUrl = URL.createObjectURL(file)
        gpsLat = null
        gpsLng = null
        gpsStatus.textContent = ''
        clearGpsBtn.hidden = true

        previewImg.onload = () => {
            naturalWidth = previewImg.naturalWidth || 0
            naturalHeight = previewImg.naturalHeight || 0
            const dims = naturalWidth && naturalHeight ? ` · ${naturalWidth} × ${naturalHeight}` : ''
            previewInfo.textContent = `${file.name} (${formatSize(file.size)}${dims})`
        }
        previewImg.src = previewUrl
        previewInfo.textContent = `${file.name} (${formatSize(file.size)})`
        showStep('compose')
    }

    $('#btn-choose').onclick = () => fileInput.click()
    $('#btn-change').onclick = () => fileInput.click()
    $('#btn-cancel').onclick = () => showStep('invite')
    $('#btn-another').onclick = () => {
        form.reset()
        selectedFile = null
        activeCallSlug = ''
        showStep('invite')
    }

    fileInput.onchange = () => {
        if (fileInput.files && fileInput.files[0]) handleFile(fileInput.files[0])
        fileInput.value = ''
    }

    // Bind open-call buttons (including dynamically loaded ones)
    function bindCallButtons(root = document) {
        for (const btn of root.querySelectorAll('[data-call-slug]')) {
            btn.onclick = () => {
                activeCallSlug = btn.dataset.callSlug || ''
                if (btn.dataset.callPlace) placeInput.value = btn.dataset.callPlace
                fileInput.click()
            }
        }
    }
    bindCallButtons()

    // Drag & drop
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
        if (file) handleFile(file)
    })

    // Minimal local JPEG EXIF GPS reader (runs ONLY when user clicks the button)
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

    $('#btn-gps').onclick = async () => {
        if (!selectedFile) return
        try {
            const coords = await readJpegGps(selectedFile)
            if (!coords) {
                gpsStatus.textContent = isEn
                    ? 'No GPS data found in this file.'
                    : '这张照片里没有读取到 GPS 定位信息。'
                return
            }
            gpsLat = coords.lat
            gpsLng = coords.lng
            gpsStatus.textContent = `${coords.lat}, ${coords.lng}`
            clearGpsBtn.hidden = false
        } catch {
            gpsStatus.textContent = isEn ? 'Could not read GPS.' : '无法读取照片定位。'
        }
    }

    clearGpsBtn.onclick = () => {
        gpsLat = null
        gpsLng = null
        gpsStatus.textContent = ''
        clearGpsBtn.hidden = true
    }

    // Generate keepsake postcard canvas
    function renderPostcard({ code, place, credit }) {
        const canvas = document.createElement('canvas')
        const W = 1400
        const H = 980
        canvas.width = W
        canvas.height = H
        const ctx = canvas.getContext('2d')

        // Paper background
        ctx.fillStyle = '#f7f5ee'
        ctx.fillRect(0, 0, W, H)

        // Subtle outer border
        ctx.strokeStyle = 'rgba(32, 53, 46, 0.2)'
        ctx.lineWidth = 2
        ctx.strokeRect(26, 26, W - 52, H - 52)

        // Photo area (cover crop)
        const pad = 64
        const imgW = W - pad * 2
        const imgH = 680
        if (previewImg.naturalWidth && previewImg.naturalHeight) {
            const srcRatio = previewImg.naturalWidth / previewImg.naturalHeight
            const dstRatio = imgW / imgH
            let sx = 0,
                sy = 0,
                sw = previewImg.naturalWidth,
                sh = previewImg.naturalHeight
            if (srcRatio > dstRatio) {
                sw = previewImg.naturalHeight * dstRatio
                sx = (previewImg.naturalWidth - sw) / 2
            } else {
                sh = previewImg.naturalWidth / dstRatio
                sy = (previewImg.naturalHeight - sh) / 2
            }
            ctx.drawImage(previewImg, sx, sy, sw, sh, pad, pad, imgW, imgH)
        }

        // Caption & metadata footer
        const baseY = pad + imgH + 62
        ctx.fillStyle = '#20352e'
        ctx.font = '500 34px "Songti SC", STSong, Georgia, serif'
        ctx.fillText(place, pad, baseY)

        const today = new Date().toISOString().slice(0, 10)
        ctx.fillStyle = '#45574c'
        ctx.font = '20px Georgia, "Songti SC", serif'
        const metaLine = [credit || (isEn ? 'Reader submission' : '读者来稿'), today, code].join('  ·  ')
        ctx.fillText(metaLine, pad, baseY + 42)

        // Square cinnabar seal
        const sealX = W - pad - 68
        const sealY = baseY - 30
        ctx.fillStyle = '#aa3927'
        ctx.fillRect(sealX, sealY, 68, 68)
        ctx.strokeStyle = 'rgba(255, 242, 219, 0.72)'
        ctx.lineWidth = 2
        ctx.strokeRect(sealX + 5, sealY + 5, 58, 58)
        ctx.fillStyle = '#fff3df'
        ctx.font = '500 34px "Songti SC", STSong, serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('九', sealX + 34, sealY + 36)

        // Postmark circle next to seal
        const cx = sealX - 88
        const cy = sealY + 34
        ctx.strokeStyle = 'rgba(170, 57, 39, 0.78)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(cx, cy, 46, 0, Math.PI * 2)
        ctx.stroke()
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(cx, cy, 38, 0, Math.PI * 2)
        ctx.stroke()
        ctx.fillStyle = '#aa3927'
        ctx.font = '600 12px "Songti SC", Georgia, serif'
        ctx.fillText('九州志 · 收稿', cx, cy - 11)
        ctx.font = '12px Georgia, serif'
        ctx.fillText(today, cx, cy + 12)

        const dataUrl = canvas.toDataURL('image/jpeg', 0.92)
        postcardImg.src = dataUrl
        downloadLink.href = dataUrl
        downloadLink.download = `jiuzhou-${code}.jpg`
    }

    form.onsubmit = async (e) => {
        e.preventDefault()
        formError.textContent = ''
        if (!selectedFile) {
            formError.textContent = isEn ? 'Please choose a photo first.' : '请先选择照片。'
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
                ? 'Please confirm that this is your own photograph and agree to non-commercial display.'
                : '请先勾选确认本人实拍与非商业展示授权。'
            rightsInput.focus()
            return
        }

        submitBtn.disabled = true
        const origLabel = submitBtn.textContent
        submitBtn.textContent = isEn ? 'Uploading…' : '正在寄出…'

        try {
            const fd = new FormData()
            fd.append('photo', selectedFile)
            fd.append('place', place)
            fd.append('rights', '1')
            fd.append('credit', creditInput.value.trim())
            fd.append('shot_date', dateInput.value.trim())
            fd.append('story', storyInput.value.trim())
            fd.append('contact', contactInput.value.trim())
            if (activeCallSlug) fd.append('call_slug', activeCallSlug)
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

            doneCode.textContent = data.code
            renderPostcard({ code: data.code, place, credit: creditInput.value.trim() })
            showStep('done')
        } catch (err) {
            formError.textContent = err instanceof Error ? err.message : String(err)
        } finally {
            submitBtn.disabled = false
            submitBtn.textContent = origLabel
        }
    }

    // Load additional open calls from D1 (/api/calls)
    fetch('/api/calls')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
            if (!data?.calls?.length) return
            const extras = data.calls.filter((c) => c.slug !== 'tianmu')
            const box = $('#extra-calls')
            if (!extras.length || !box) return
            box.innerHTML = extras
                .map((c) => {
                    const region = isEn ? c.region_en || c.region_zh : c.region_zh
                    const title = isEn ? c.title_en || c.title_zh : c.title_zh
                    const summary = isEn ? c.summary_en || c.summary_zh : c.summary_zh
                    const btnText = isEn ? 'Share a photo →' : '投稿这一主题 →'
                    const esc = (s) =>
                        String(s || '')
                            .replaceAll('&', '&amp;')
                            .replaceAll('<', '&lt;')
                            .replaceAll('>', '&gt;')
                            .replaceAll('"', '&quot;')
                    return `<article class="ct-call-card">
                        <small>${esc(region)}</small>
                        <h4>${esc(title)}</h4>
                        <p>${esc(summary)}</p>
                        <button type="button" class="ct-btn-ghost" data-call-slug="${esc(c.slug)}" data-call-place="${esc(region || title)}">${btnText}</button>
                    </article>`
                })
                .join('')
            bindCallButtons(box)
        })
        .catch(() => {})
})()
