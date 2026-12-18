import { isAuthenticated, json, unauthorized, type Env } from '../../../_lib/auth'

const VALID_STATUS = new Set(['inbox', 'pending', 'library', 'rejected'])

export const onRequestPatch: PagesFunction<Env> = async ({ request, env, params }) => {
    if (!(await isAuthenticated(request, env))) return unauthorized()
    const code = String(params.code || '').trim()
    if (!code) return json({ ok: false, error: 'Missing code' }, 400)

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
    if (!body) return json({ ok: false, error: 'Invalid JSON' }, 400)

    const sets: string[] = []
    const values: unknown[] = []

    if (typeof body.status === 'string') {
        if (!VALID_STATUS.has(body.status)) return json({ ok: false, error: 'Invalid status' }, 400)
        sets.push('status = ?')
        values.push(body.status)
    }
    if (typeof body.place === 'string' && body.place.trim()) {
        sets.push('place = ?')
        values.push(body.place.trim().slice(0, 80))
    }
    if (typeof body.shot_date === 'string') {
        sets.push('shot_date = ?')
        values.push(body.shot_date.trim().slice(0, 32))
    }
    if (typeof body.credit === 'string') {
        sets.push('credit = ?')
        values.push(body.credit.trim().slice(0, 60))
    }
    if (typeof body.editor_note === 'string') {
        sets.push('editor_note = ?')
        values.push(body.editor_note.trim().slice(0, 500))
    }

    if (!sets.length) return json({ ok: false, error: 'No fields to update' }, 400)

    const now = new Date().toISOString()
    sets.push('updated_at = ?')
    values.push(now, code)

    const res = await env.DB.prepare(`UPDATE submissions SET ${sets.join(', ')} WHERE code = ?`)
        .bind(...values)
        .run()

    if (!res.meta.changes) return json({ ok: false, error: 'Not found' }, 404)

    const updated = await env.DB.prepare('SELECT * FROM submissions WHERE code = ?').bind(code).first()
    return json({ ok: true, submission: updated })
}

export const onRequestDelete: PagesFunction<Env> = async ({ request, env, params }) => {
    if (!(await isAuthenticated(request, env))) return unauthorized()
    const code = String(params.code || '').trim()
    if (!code) return json({ ok: false, error: 'Missing code' }, 400)

    const row = await env.DB.prepare('SELECT r2_key FROM submissions WHERE code = ?')
        .bind(code)
        .first<{ r2_key: string }>()
    if (!row) return json({ ok: false, error: 'Not found' }, 404)

    await env.PHOTOS.delete(row.r2_key).catch(() => {})
    await env.DB.prepare('DELETE FROM submissions WHERE code = ?').bind(code).run()
    return json({ ok: true, deleted: code })
}
