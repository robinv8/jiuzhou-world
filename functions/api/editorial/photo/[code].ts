import { isAuthenticated, unauthorized, type Env } from '../../../_lib/auth'

export const onRequestGet: PagesFunction<Env> = async ({ request, env, params }) => {
    if (!(await isAuthenticated(request, env))) return unauthorized()
    const code = String(params.code || '').trim()
    if (!code) return new Response('Bad request', { status: 400 })

    const row = await env.DB.prepare('SELECT r2_key, mime_type, original_filename FROM submissions WHERE code = ?')
        .bind(code)
        .first<{ r2_key: string; mime_type: string; original_filename: string }>()
    if (!row) return new Response('Not found', { status: 404 })

    const obj = await env.PHOTOS.get(row.r2_key)
    if (!obj) return new Response('Object missing', { status: 404 })

    const url = new URL(request.url)
    const headers = new Headers()
    headers.set('Content-Type', row.mime_type || 'application/octet-stream')
    headers.set('Cache-Control', 'private, max-age=3600')
    if (url.searchParams.get('download') === '1') {
        const ext = row.r2_key.split('.').pop() || 'jpg'
        headers.set('Content-Disposition', `attachment; filename="${code}.${ext}"`)
    }
    return new Response(obj.body, { headers })
}
