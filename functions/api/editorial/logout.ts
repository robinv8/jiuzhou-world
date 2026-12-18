import { clearSessionCookie, json, type Env } from '../../_lib/auth'

export const onRequestPost: PagesFunction<Env> = async ({ request }) => {
    return json({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie(request.url) })
}
