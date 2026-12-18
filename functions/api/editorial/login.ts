import { createSessionCookie, json, verifyPassword, type Env } from '../../_lib/auth'

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
    if (!env.EDITORIAL_PASSWORD) {
        return json({ ok: false, error: '未配置编辑部口令' }, 500)
    }
    const body = (await request.json().catch(() => null)) as { password?: string } | null
    const password = typeof body?.password === 'string' ? body.password : ''
    const valid = await verifyPassword(password, env.EDITORIAL_PASSWORD)
    if (!valid) {
        return json({ ok: false, error: '口令不正确' }, 401)
    }
    const cookie = await createSessionCookie(env.EDITORIAL_PASSWORD, request.url)
    return json({ ok: true }, 200, { 'Set-Cookie': cookie })
}
