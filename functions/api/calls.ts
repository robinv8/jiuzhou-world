import { json, type Env } from '../_lib/auth'

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
    const { results } = await env.DB.prepare(
        'SELECT slug, title_zh, title_en, region_zh, region_en, summary_zh, summary_en, active, created_at FROM open_calls WHERE active = 1 ORDER BY created_at DESC',
    ).all()
    return json({ ok: true, calls: results })
}
