(() => {
    const $ = (s) => document.querySelector(s)
    const gate = $('#ed-gate')
    const app = $('#ed-app')
    const loginForm = $('#ed-login-form')
    const loginErr = $('#ed-login-err')
    const passInput = $('#ed-password')
    const heading = $('#ed-heading')
    const searchBar = $('#ed-search-bar')
    const searchInput = $('#ed-search')
    const content = $('#ed-content')
    const dialog = $('#ed-dialog')
    const toast = $('#ed-toast')

    const TAB_TITLES = {
        inbox: '收件箱',
        pending: '待核实',
        library: '影像库',
        rejected: '未采用',
        calls: '征集管理',
    }

    let currentTab = 'inbox'
    let submissions = []
    let toastTimer = null

    function showToast(msg) {
        toast.textContent = msg
        toast.hidden = false
        clearTimeout(toastTimer)
        toastTimer = setTimeout(() => {
            toast.hidden = true
        }, 2600)
    }

    function esc(s) {
        return String(s ?? '')
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
    }

    function formatSize(bytes) {
        if (!bytes) return ''
        if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB'
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
    }

    function buildAiCitation(item) {
        const coords = item.lat != null && item.lng != null ? ` (${item.lat}, ${item.lng})` : ''
        const date = item.shot_date || '待核'
        const credit = item.credit || '匿名'
        const lines = [
            `[九州志影像引用 · ${item.code}]`,
            `- 固定编号：${item.code}`,
            `- 资源位置：r2://jiuzhou-submissions/${item.r2_key}（原图接口 /api/editorial/photo/${item.code}）`,
            `- 拍摄地点：${item.place}${coords}`,
            `- 拍摄时间：${date}`,
            `- 摄影署名：${credit}`,
            `- 出处与许可：读者实拍投稿 · 版权归作者 · 九州志非商业展示授权`,
        ]
        if (item.story) lines.push(`- 照片故事：${item.story}`)
        if (item.editor_note) lines.push(`- 编辑备注：${item.editor_note}`)
        return lines.join('\n')
    }

    async function loadSubmissions() {
        const q = encodeURIComponent(searchInput.value.trim())
        const res = await fetch(`/api/editorial/submissions?status=${currentTab}&q=${q}`)
        if (res.status === 401) {
            showGate()
            return
        }
        const data = await res.json()
        if (!data.ok) {
            showToast(data.error || '加载失败')
            return
        }
        for (const [k, v] of Object.entries(data.counts || {})) {
            const el = document.querySelector(`[data-count="${k}"]`)
            if (el) el.textContent = String(v)
        }
        submissions = data.submissions || []
        if (!submissions.length) {
            content.innerHTML = `<div class="ed-empty">当前「${TAB_TITLES[currentTab]}」暂无来稿。</div>`
            return
        }
        content.innerHTML = `<div class="ed-grid">${submissions
            .map(
                (item) => `<article class="ed-card" data-code="${esc(item.code)}">
                <div class="ed-thumb">
                    <img src="/api/editorial/photo/${encodeURIComponent(item.code)}" loading="lazy" alt="${esc(item.place)}" />
                </div>
                <div class="ed-card-meta">
                    <div class="ed-card-top">
                        <span class="ed-code">${esc(item.code)}</span>
                        <span>${esc(item.shot_date || '年份待核')}</span>
                    </div>
                    <strong>${esc(item.place)}</strong>
                    <div class="ed-card-top">
                        <span>${esc(item.credit || '匿名')}</span>
                        <span>${esc((item.created_at || '').slice(0, 10))}</span>
                    </div>
                    ${item.story ? `<p>${esc(item.story)}</p>` : ''}
                </div>
            </article>`,
            )
            .join('')}</div>`

        for (const card of content.querySelectorAll('.ed-card')) {
            card.onclick = () => {
                const found = submissions.find((s) => s.code === card.dataset.code)
                if (found) openReview(found)
            }
        }
    }

    function openReview(item) {
        const coords = item.lat != null && item.lng != null ? `${item.lat}, ${item.lng}` : '无'
        const dims = item.width && item.height ? `${item.width} × ${item.height}` : '未知'
        dialog.innerHTML = `<div class="ed-modal-grid">
            <div class="ed-modal-photo">
                <img src="/api/editorial/photo/${encodeURIComponent(item.code)}" alt="${esc(item.place)}" />
            </div>
            <div class="ed-modal-side">
                <div class="ed-modal-head">
                    <span class="ed-code" style="font-size:16px;">${esc(item.code)}</span>
                    <button type="button" id="m-close" aria-label="关闭">×</button>
                </div>
                <div class="ed-status-row" id="m-statuses">
                    ${['inbox', 'pending', 'library', 'rejected']
                        .map(
                            (st) =>
                                `<button type="button" data-st="${st}" class="${item.status === st ? 'is-active' : ''}">${TAB_TITLES[st]}</button>`,
                        )
                        .join('')}
                </div>
                <div class="ed-field">
                    <label>拍摄地点</label>
                    <input class="ed-input" id="m-place" value="${esc(item.place)}" />
                </div>
                <div class="ed-field">
                    <label>拍摄时间（留空即待核）</label>
                    <input class="ed-input" id="m-date" value="${esc(item.shot_date)}" placeholder="如 2025-10" />
                </div>
                <div class="ed-field">
                    <label>摄影署名</label>
                    <input class="ed-input" id="m-credit" value="${esc(item.credit)}" placeholder="留空则匿名" />
                </div>
                <div class="ed-field">
                    <label>编辑备注</label>
                    <textarea class="ed-textarea" id="m-note" rows="2">${esc(item.editor_note)}</textarea>
                </div>
                <div style="font-size:13px;color:var(--dim);line-height:1.75;border-top:1px solid var(--rule);padding-top:10px;">
                    ${item.story ? `<div><strong>故事：</strong>${esc(item.story)}</div>` : ''}
                    <div><strong>坐标：</strong>${esc(coords)} · <strong>尺寸：</strong>${esc(dims)} · <strong>大小：</strong>${esc(formatSize(item.file_size))}</div>
                    ${item.contact ? `<div><strong>联系邮箱：</strong>${esc(item.contact)}</div>` : ''}
                    ${item.call_slug ? `<div><strong>征集主题：</strong>${esc(item.call_slug)}</div>` : ''}
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px;">
                    <button type="button" class="ed-btn" id="m-save">保存修改</button>
                    <button type="button" class="ed-btn ed-btn-red" id="m-cite">复制 AI 引用</button>
                    <a class="ed-btn ed-btn-ghost" href="/api/editorial/photo/${encodeURIComponent(item.code)}?download=1">下载原图</a>
                    <button type="button" class="ed-btn ed-btn-ghost" id="m-delete" style="color:var(--red);margin-left:auto;">彻底删除</button>
                </div>
            </div>
        </div>`

        let nextStatus = item.status
        dialog.querySelector('#m-close').onclick = () => dialog.close()
        for (const btn of dialog.querySelectorAll('#m-statuses button')) {
            btn.onclick = () => {
                nextStatus = btn.dataset.st
                for (const b of dialog.querySelectorAll('#m-statuses button')) {
                    b.classList.toggle('is-active', b.dataset.st === nextStatus)
                }
            }
        }
        dialog.querySelector('#m-cite').onclick = async () => {
            const current = {
                ...item,
                place: dialog.querySelector('#m-place').value.trim() || item.place,
                shot_date: dialog.querySelector('#m-date').value.trim(),
                credit: dialog.querySelector('#m-credit').value.trim(),
                editor_note: dialog.querySelector('#m-note').value.trim(),
            }
            await navigator.clipboard.writeText(buildAiCitation(current))
            showToast(`已复制 ${item.code} 的 AI 引用`)
        }
        dialog.querySelector('#m-save').onclick = async () => {
            const payload = {
                status: nextStatus,
                place: dialog.querySelector('#m-place').value.trim(),
                shot_date: dialog.querySelector('#m-date').value.trim(),
                credit: dialog.querySelector('#m-credit').value.trim(),
                editor_note: dialog.querySelector('#m-note').value.trim(),
            }
            const res = await fetch(`/api/editorial/submissions/${encodeURIComponent(item.code)}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok || !data.ok) {
                showToast(data.error || '保存失败')
                return
            }
            dialog.close()
            showToast(`已更新 ${item.code}`)
            loadSubmissions()
        }
        dialog.querySelector('#m-delete').onclick = async () => {
            if (!confirm(`确定彻底删除 ${item.code} 吗？将同时删除数据库记录与 R2 原图，无法恢复。`)) return
            const res = await fetch(`/api/editorial/submissions/${encodeURIComponent(item.code)}`, {
                method: 'DELETE',
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok || !data.ok) {
                showToast(data.error || '删除失败')
                return
            }
            dialog.close()
            showToast(`已彻底删除 ${item.code}`)
            loadSubmissions()
        }
        dialog.showModal()
    }

    async function loadCalls() {
        const res = await fetch('/api/editorial/calls')
        if (res.status === 401) {
            showGate()
            return
        }
        const data = await res.json()
        const calls = data.calls || []
        content.innerHTML = `<div class="ed-calls-grid">
            <div>
                ${calls
                    .map(
                        (c) => `<div class="ed-call-item">
                        <div>
                            <small style="color:var(--red);">${esc(c.region_zh || c.slug)} · ${c.active ? '征集中' : '已暂停'}</small>
                            <h3>${esc(c.title_zh)}</h3>
                            <p>${esc(c.summary_zh)}</p>
                        </div>
                        <button type="button" class="ed-btn ed-btn-ghost" data-toggle-slug="${esc(c.slug)}" data-active="${c.active ? '0' : '1'}">
                            ${c.active ? '暂停' : '启用'}
                        </button>
                    </div>`,
                    )
                    .join('')}
            </div>
            <form id="call-form" class="ed-form-box">
                <h3>新增征集主题</h3>
                <input class="ed-input" name="slug" placeholder="英文标识，如 dunhuang" required />
                <input class="ed-input" name="title_zh" placeholder="中文标题，如 今天的敦煌" required />
                <input class="ed-input" name="title_en" placeholder="英文标题（选填）" />
                <input class="ed-input" name="region_zh" placeholder="中文地域，如 甘肃 · 敦煌" />
                <textarea class="ed-textarea" name="summary_zh" rows="3" placeholder="征集说明"></textarea>
                <button type="submit" class="ed-btn">发布征集</button>
            </form>
        </div>`

        for (const btn of content.querySelectorAll('[data-toggle-slug]')) {
            btn.onclick = async () => {
                await fetch('/api/editorial/calls', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ slug: btn.dataset.toggleSlug, active: btn.dataset.active === '1' }),
                })
                showToast('已更新征集状态')
                loadCalls()
            }
        }
        $('#call-form').onsubmit = async (e) => {
            e.preventDefault()
            const fd = new FormData(e.target)
            const body = Object.fromEntries(fd.entries())
            const res = await fetch('/api/editorial/calls', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            })
            const out = await res.json().catch(() => ({}))
            if (!res.ok || !out.ok) {
                showToast(out.error || '创建失败')
                return
            }
            showToast('已新增征集主题')
            loadCalls()
        }
    }

    function switchTab(tab) {
        currentTab = tab
        heading.textContent = TAB_TITLES[tab]
        searchBar.hidden = tab === 'calls'
        for (const btn of document.querySelectorAll('#ed-nav button')) {
            btn.setAttribute('aria-current', btn.dataset.tab === tab ? 'page' : 'false')
        }
        if (tab === 'calls') loadCalls()
        else loadSubmissions()
    }

    function showGate() {
        app.hidden = true
        gate.hidden = false
        passInput.focus()
    }

    function showApp() {
        gate.hidden = true
        app.hidden = false
        switchTab(currentTab)
    }

    for (const btn of document.querySelectorAll('#ed-nav button')) {
        btn.onclick = () => switchTab(btn.dataset.tab)
    }
    $('#ed-refresh').onclick = () => (currentTab === 'calls' ? loadCalls() : loadSubmissions())
    let searchTimer = null
    searchInput.oninput = () => {
        clearTimeout(searchTimer)
        searchTimer = setTimeout(loadSubmissions, 250)
    }

    loginForm.onsubmit = async (e) => {
        e.preventDefault()
        loginErr.textContent = ''
        const res = await fetch('/api/editorial/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: passInput.value }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok || !data.ok) {
            loginErr.textContent = data.error || '登录失败'
            return
        }
        passInput.value = ''
        showApp()
    }

    $('#ed-logout').onclick = async () => {
        await fetch('/api/editorial/logout', { method: 'POST' })
        showGate()
    }

    fetch('/api/editorial/me')
        .then((r) => r.json())
        .then((data) => {
            if (data?.authenticated) showApp()
            else showGate()
        })
        .catch(() => showGate())
})()
