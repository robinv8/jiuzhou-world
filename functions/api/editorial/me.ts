import { isAuthenticated, json, type Env } from '../../_lib/auth'

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
    const authed = await isAuthenticated(request, env)
    return json({ ok: true, authenticated: authed })
}
