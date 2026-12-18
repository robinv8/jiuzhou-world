import { json, type Env } from '../_lib/auth'

const MIN_BYTES = 10 * 1024 // 10 KB
const MAX_BYTES = 20 * 1024 * 1024 // 20 MB
const MAX_PER_IP_HOUR = 5
const MAX_PER_IP_DAY = 15
const MAX_GLOBAL_DAY = 200
const EXPECTED_TURNSTILE_ACTION = 'contribute'
const ALLOWED_TURNSTILE_HOSTNAMES = new Set([
    'jiuzhou.world',
    'www.jiuzhou.world',
    'jiuzhou-world.pages.dev',
])

async function verifyTurnstile(token: string, clientIp: string, secret?: string): Promise<boolean> {
    if (!secret || !token || token.length > 2048) return false
    try {
        const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            signal: AbortSignal.timeout(10_000),
            body: new URLSearchParams({
                secret,
                response: token,
                ...(clientIp && clientIp !== 'unknown' ? { remoteip: clientIp } : {}),
            }),
        })
        if (!res.ok) return false
        const result = (await res.json()) as {
            success?: boolean
            action?: string
            hostname?: string
        }
        return (
            result.success === true &&
            result.action === EXPECTED_TURNSTILE_ACTION &&
            typeof result.hostname === 'string' &&
            ALLOWED_TURNSTILE_HOSTNAMES.has(result.hostname)
        )
    } catch {
        return false
    }
}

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

async function sha256Hex(data: ArrayBuffer | Uint8Array | string): Promise<string> {
    const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data
    const hash = await crypto.subtle.digest('SHA-256', bytes)
    return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Verify actual binary file header to block renamed non-image files. */
function detectImageExt(bytes: Uint8Array): { ext: string; mime: string } | null {
    if (bytes.length < 12) return null
    // JPEG: FF D8 FF
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
        return { ext: 'jpg', mime: 'image/jpeg' }
    }
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47 &&
        bytes[4] === 0x0d &&
        bytes[5] === 0x0a &&
        bytes[6] === 0x1a &&
        bytes[7] === 0x0a
    ) {
        return { ext: 'png', mime: 'image/png' }
    }
    // WebP: RIFF....WEBP
    if (
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
    ) {
        return { ext: 'webp', mime: 'image/webp' }
    }
    // ISO BMFF (AVIF / HEIC / HEIF): ....ftyp
    if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
        const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11])
        if (brand === 'avif' || brand === 'avis') return { ext: 'avif', mime: 'image/avif' }
        if (['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1'].includes(brand)) {
            return { ext: 'heic', mime: 'image/heic' }
        }
    }
    return null
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
    try {
        const form = await request.formData()

        // 1. Honeypot trap (real users never fill this hidden field)
        const trap = cleanText(form.get('website'), 100)
        if (trap) {
            return json({ ok: false, error: '提交未通过校验 / Invalid submission.' }, 400)
        }

        // 1.5 Cloudflare Turnstile human verification (fail closed when secret is configured)
        const clientIp = request.headers.get('cf-connecting-ip') || 'unknown'
        const turnstileToken = cleanText(form.get('cf-turnstile-response'), 2048)
        if (env.TURNSTILE_SECRET) {
            const passed = await verifyTurnstile(turnstileToken, clientIp, env.TURNSTILE_SECRET)
            if (!passed) {
                return json(
                    {
                        ok: false,
                        error: '安全校验未通过，请刷新页面后重试 / Verification failed, please refresh and try again.',
                    },
                    403,
                )
            }
        }

        // 2. Validate file presence & size bounds
        const file = form.get('photo')
        if (!(file instanceof File) || file.size === 0) {
            return json({ ok: false, error: '请选择要投稿的照片 / Please choose a photo.' }, 400)
        }
        if (file.size < MIN_BYTES) {
            return json(
                { ok: false, error: '照片体积过小（需大于 10 KB），请上传实拍原图 / Photo is too small (min 10 KB).' },
                400,
            )
        }
        if (file.size > MAX_BYTES) {
            return json({ ok: false, error: '照片请控制在 20 MB 以内 / Please keep photos under 20 MB.' }, 413)
        }

        const place = cleanText(form.get('place'), 80)
        if (!place) {
            return json({ ok: false, error: '请填写拍摄地点 / Please enter the location.' }, 400)
        }

        const rights = cleanText(form.get('rights'), 10)
        if (rights !== '1' && rights !== 'true' && rights !== 'on') {
            return json({ ok: false, error: '请先确认本人实拍与非商业展示授权 / Please confirm rights.' }, 400)
        }

        // 3. Binary magic-byte image verification (ignores spoofed MIME types)
        const bytes = await file.arrayBuffer()
        const detected = detectImageExt(new Uint8Array(bytes.slice(0, 16)))
        if (!detected || !EXT_BY_MIME[detected.mime]) {
            return json(
                { ok: false, error: '文件不是有效的 JPG / PNG / WebP / AVIF / HEIC 照片 / Invalid image file.' },
                400,
            )
        }

        // 4. Privacy-preserving IP rate limiting + global daily circuit breaker
        const salt = env.EDITORIAL_PASSWORD || 'jiuzhou-salt'
        const ipHash = (await sha256Hex(`${clientIp}:${salt}`)).slice(0, 32)
        const nowMs = Date.now()
        const now = new Date(nowMs).toISOString()
        const oneHourAgo = new Date(nowMs - 60 * 60 * 1000).toISOString()
        const oneDayAgo = new Date(nowMs - 24 * 60 * 60 * 1000).toISOString()

        const [ipHourRow, ipDayRow, globalDayRow] = await Promise.all([
            env.DB.prepare('SELECT COUNT(*) AS c FROM submissions WHERE ip_hash = ? AND created_at >= ?')
                .bind(ipHash, oneHourAgo)
                .first<{ c: number }>(),
            env.DB.prepare('SELECT COUNT(*) AS c FROM submissions WHERE ip_hash = ? AND created_at >= ?')
                .bind(ipHash, oneDayAgo)
                .first<{ c: number }>(),
            env.DB.prepare('SELECT COUNT(*) AS c FROM submissions WHERE created_at >= ?')
                .bind(oneDayAgo)
                .first<{ c: number }>(),
        ])

        if ((ipHourRow?.c ?? 0) >= MAX_PER_IP_HOUR || (ipDayRow?.c ?? 0) >= MAX_PER_IP_DAY) {
            return json(
                {
                    ok: false,
                    error: '投稿频率过高，请稍后再试（每小时最多 5 张，每日最多 15 张） / Rate limit reached. Please try again later.',
                },
                429,
            )
        }
        if ((globalDayRow?.c ?? 0) >= MAX_GLOBAL_DAY) {
            return json(
                {
                    ok: false,
                    error: '今日收稿已达上限，请明天再试 / Daily submission limit reached. Please try again tomorrow.',
                },
                429,
            )
        }

        // 5. Duplicate photo check by SHA-256
        const contentSha256 = await sha256Hex(bytes)
        const dup = await env.DB.prepare('SELECT code FROM submissions WHERE content_sha256 = ? LIMIT 1')
            .bind(contentSha256)
            .first<{ code: string }>()
        if (dup) {
            return json(
                {
                    ok: false,
                    error: `这张照片已经寄过啦（编号 ${dup.code}），无需重复提交 / This photo was already submitted (${dup.code}).`,
                },
                409,
            )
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

        const year = now.slice(0, 4)
        const row = await env.DB.prepare('SELECT COALESCE(MAX(id), 0) AS max_id FROM submissions').first<{
            max_id: number
        }>()
        const nextNum = (row?.max_id ?? 0) + 1
        let code = `JZ-${year}-${String(nextNum).padStart(4, '0')}`
        let r2Key = `submissions/${code}.${detected.ext}`

        let inserted = false
        for (let attempt = 0; attempt < 5; attempt++) {
            code = `JZ-${year}-${String(nextNum + attempt).padStart(4, '0')}`
            r2Key = `submissions/${code}.${detected.ext}`
            try {
                await env.PHOTOS.put(r2Key, bytes, {
                    httpMetadata: { contentType: detected.mime },
                    customMetadata: { code, place },
                })
                await env.DB.prepare(
                    `INSERT INTO submissions (
                        code, status, place, lat, lng, shot_date, credit, story, contact, call_slug,
                        rights_agreed, r2_key, mime_type, file_size, original_filename, width, height,
                        editor_note, ip_hash, content_sha256, created_at, updated_at
                    ) VALUES (?, 'inbox', ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?)`,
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
                        detected.mime,
                        file.size,
                        file.name.slice(0, 160),
                        width,
                        height,
                        ipHash,
                        contentSha256,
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
