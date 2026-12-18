import { isAuthenticated, json, unauthorized, type Env } from '../../../_lib/auth'

const VALID_STATUS = new Set(['inbox', 'pending', 'library', 'rejected'])

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
    if (!(await isAuthenticated(request, env))) return unauthorized()

    const url = new URL(request.url)
    const status = url.searchParams.get('status') || 'inbox'
    const q = (url.searchParams.get('q') || '').trim()

    const countRows = await env.DB.prepare(
        'SELECT status, COUNT(*) AS count FROM submissions GROUP BY status',
    ).all<{ status: string; count: number }>()
    const counts: Record<string, number> = { inbox: 0, pending: 0, library: 0, rejected: 0 }
    for (const r of countRows.results) counts[r.status] = Number(r.count)

    const where: string[] = []
    const params: unknown[] = []
    if (status !== 'all' && VALID_STATUS.has(status)) {
        where.push('status = ?')
        params.push(status)
    }
    if (q) {
        where.push('(code LIKE ? OR place LIKE ? OR credit LIKE ? OR story LIKE ? OR editor_note LIKE ?)')
        const like = `%${q}%`
        params.push(like, like, like, like, like)
    }

    const sql = `SELECT id, code, status, place, lat, lng, shot_date, credit, story, contact, call_slug,
        r2_key, mime_type, file_size, original_filename, width, height, editor_note, created_at, updated_at
        FROM submissions
        ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
        ORDER BY id DESC
        LIMIT 200`

    const { results } = await env.DB.prepare(sql)
        .bind(...params)
        .all()

    return json({ ok: true, counts, submissions: results })
}
