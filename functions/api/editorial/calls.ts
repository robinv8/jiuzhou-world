import { isAuthenticated, json, unauthorized, type Env } from '../../_lib/auth'

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
    if (!(await isAuthenticated(request, env))) return unauthorized()
    const { results } = await env.DB.prepare('SELECT * FROM open_calls ORDER BY created_at DESC').all()
    return json({ ok: true, calls: results })
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
    if (!(await isAuthenticated(request, env))) return unauthorized()
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
    if (!body) return json({ ok: false, error: 'Invalid JSON' }, 400)

    const slug = String(body.slug || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-')
        .replace(/-+/g, '-')
        .slice(0, 40)
    const titleZh = String(body.title_zh || '').trim().slice(0, 60)
    const titleEn = String(body.title_en || titleZh).trim().slice(0, 80)
    const regionZh = String(body.region_zh || '').trim().slice(0, 60)
    const regionEn = String(body.region_en || '').trim().slice(0, 80)
    const summaryZh = String(body.summary_zh || '').trim().slice(0, 260)
    const summaryEn = String(body.summary_en || '').trim().slice(0, 320)

    if (!slug || !titleZh) return json({ ok: false, error: '需要填写标识与中文标题' }, 400)

    const now = new Date().toISOString()
    await env.DB.prepare(
        `INSERT INTO open_calls (slug, title_zh, title_en, region_zh, region_en, summary_zh, summary_en, active, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`,
    )
        .bind(slug, titleZh, titleEn, regionZh, regionEn, summaryZh, summaryEn, now)
        .run()

    return json({ ok: true, slug }, 201)
}

export const onRequestPatch: PagesFunction<Env> = async ({ request, env }) => {
    if (!(await isAuthenticated(request, env))) return unauthorized()
    const body = (await request.json().catch(() => null)) as { slug?: string; active?: number | boolean } | null
    if (!body?.slug) return json({ ok: false, error: 'Missing slug' }, 400)
    const active = body.active ? 1 : 0
    await env.DB.prepare('UPDATE open_calls SET active = ? WHERE slug = ?').bind(active, body.slug).run()
    return json({ ok: true })
}
