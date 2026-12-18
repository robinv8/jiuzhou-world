import { json, type Env } from '../_lib/auth'

const MAX_BYTES = 20 * 1024 * 1024 // 20 MB
const EXT_BY_MIME: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/avif': 'avif',
    'image/heic': 'heic',
    'image/heif': 'heif',
}

function cleanText(value: FormDataEntryValue | null, maxLen: number): string {
    if (typeof value !== 'string') return ''
    return value.trim().slice(0, maxLen)
}

function cleanNumber(value: FormDataEntryValue | null, min: number, max: number): number | null {
    if (typeof value !== 'string' || !value.trim()) return null
    const n = Number(value)
    if (!Number.isFinite(n) || n < min || n > max) return null
    return Math.round(n * 1e6) / 1e6
}

function cleanInt(value: FormDataEntryValue | null, max: number): number | null {
    if (typeof value !== 'string' || !value.trim()) return null
    const n = Math.round(Number(value))
    if (!Number.isFinite(n) || n <= 0 || n > max) return null
    return n
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
    try {
        const form = await request.formData()
        const file = form.get('photo')
        if (!(file instanceof File) || file.size === 0) {
            return json({ ok: false, error: '请选择要投稿的照片 / Please choose a photo.' }, 400)
        }
        if (file.size > MAX_BYTES) {
            return json({ ok: false, error: '照片请控制在 20 MB 以内 / Please keep photos under 20 MB.' }, 413)
        }

        const mime = (file.type || '').toLowerCase()
        const ext = EXT_BY_MIME[mime]
        if (!ext) {
            return json(
                { ok: false, error: '仅支持 JPG / PNG / WebP / AVIF / HEIC 实拍照片 / Unsupported image format.' },
                400,
            )
        }

        const place = cleanText(form.get('place'), 80)
        if (!place) {
            return json({ ok: false, error: '请填写拍摄地点 / Please enter the location.' }, 400)
        }

        const rights = cleanText(form.get('rights'), 10)
        if (rights !== '1' && rights !== 'true' && rights !== 'on') {
            return json({ ok: false, error: '请先确认本人实拍与非商业展示授权 / Please confirm rights.' }, 400)
        }

        const credit = cleanText(form.get('credit'), 60)
        const shotDate = cleanText(form.get('shot_date'), 32)
        const story = cleanText(form.get('story'), 500)
        const contact = cleanText(form.get('contact'), 100)
        const callSlug = cleanText(form.get('call_slug'), 40)
        const lat = cleanNumber(form.get('lat'), -90, 90)
        const lng = cleanNumber(form.get('lng'), -180, 180)
        const width = cleanInt(form.get('width'), 30000)
        const height = cleanInt(form.get('height'), 30000)

        const now = new Date().toISOString()
        const year = now.slice(0, 4)

        const row = await env.DB.prepare('SELECT COALESCE(MAX(id), 0) AS max_id FROM submissions').first<{
            max_id: number
        }>()
        let nextNum = (row?.max_id ?? 0) + 1
        let code = `JZ-${year}-${String(nextNum).padStart(4, '0')}`
        let r2Key = `submissions/${code}.${ext}`

        const bytes = await file.arrayBuffer()
        let inserted = false
        for (let attempt = 0; attempt < 5; attempt++) {
            code = `JZ-${year}-${String(nextNum + attempt).padStart(4, '0')}`
            r2Key = `submissions/${code}.${ext}`
            try {
                await env.PHOTOS.put(r2Key, bytes, {
                    httpMetadata: { contentType: mime },
                    customMetadata: { code, place },
                })
                await env.DB.prepare(
                    `INSERT INTO submissions (
                        code, status, place, lat, lng, shot_date, credit, story, contact, call_slug,
                        rights_agreed, r2_key, mime_type, file_size, original_filename, width, height,
                        editor_note, created_at, updated_at
                    ) VALUES (?, 'inbox', ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, '', ?, ?)`,
                )
                    .bind(
                        code,
                        place,
                        lat,
                        lng,
                        shotDate,
                        credit,
                        story,
                        contact,
                        callSlug,
                        r2Key,
                        mime,
                        file.size,
                        file.name.slice(0, 160),
                        width,
                        height,
                        now,
                        now,
                    )
                    .run()
                inserted = true
                break
            } catch (err) {
                const msg = err instanceof Error ? err.message : String(err)
                if (!/UNIQUE/i.test(msg) || attempt === 4) {
                    await env.PHOTOS.delete(r2Key).catch(() => {})
                    throw err
                }
            }
        }

        if (!inserted) {
            return json({ ok: false, error: '编号生成冲突，请重试 / Please retry.' }, 500)
        }

        return json({ ok: true, code, place, created_at: now }, 201)
    } catch (err) {
        console.error('[contribute] error:', err)
        return json({ ok: false, error: '收稿服务暂时繁忙，请稍后再试 / Upload failed, please try again.' }, 500)
    }
}
