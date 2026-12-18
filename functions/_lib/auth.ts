export interface Env {
    DB: D1Database
    PHOTOS: R2Bucket
    EDITORIAL_PASSWORD?: string
    TURNSTILE_SECRET?: string
}

const COOKIE_NAME = 'jz_ed_session'
const SESSION_TTL_SEC = 60 * 60 * 24 * 7 // 7 days

const encoder = new TextEncoder()

function toHex(buf: ArrayBuffer): string {
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function constantTimeEqual(a: string, b: string): boolean {
    if (a.length !== b.length) return false
    let diff = 0
    for (let i = 0; i < a.length; i++) {
        diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
    }
    return diff === 0
}

async function sha256Hex(input: string): Promise<string> {
    const hash = await crypto.subtle.digest('SHA-256', encoder.encode(input))
    return toHex(hash)
}

async function hmacHex(secret: string, message: string): Promise<string> {
    const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign'],
    )
    const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message))
    return toHex(sig)
}

export async function verifyPassword(input: string, expected?: string): Promise<boolean> {
    if (!expected || !input) return false
    const [a, b] = await Promise.all([sha256Hex(input), sha256Hex(expected)])
    return constantTimeEqual(a, b)
}

export async function createSessionCookie(secret: string, requestUrl: string): Promise<string> {
    const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC
    const payload = `ed.${exp}`
    const sig = await hmacHex(secret, payload)
    const isHttps = requestUrl.startsWith('https://')
    return [
        `${COOKIE_NAME}=${payload}.${sig}`,
        'Path=/',
        'HttpOnly',
        'SameSite=Lax',
        `Max-Age=${SESSION_TTL_SEC}`,
        ...(isHttps ? ['Secure'] : []),
    ].join('; ')
}

export function clearSessionCookie(requestUrl: string): string {
    const isHttps = requestUrl.startsWith('https://')
    return [
        `${COOKIE_NAME}=`,
        'Path=/',
        'HttpOnly',
        'SameSite=Lax',
        'Max-Age=0',
        ...(isHttps ? ['Secure'] : []),
    ].join('; ')
}

export async function isAuthenticated(request: Request, env: Env): Promise<boolean> {
    if (!env.EDITORIAL_PASSWORD) return false
    const cookieHeader = request.headers.get('cookie') || ''
    const match = cookieHeader
        .split(';')
        .map((c) => c.trim())
        .find((c) => c.startsWith(`${COOKIE_NAME}=`))
    if (!match) return false
    const value = match.slice(COOKIE_NAME.length + 1)
    const parts = value.split('.')
    if (parts.length !== 3 || parts[0] !== 'ed') return false
    const exp = Number(parts[1])
    if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false
    const expectedSig = await hmacHex(env.EDITORIAL_PASSWORD, `${parts[0]}.${parts[1]}`)
    return constantTimeEqual(parts[2], expectedSig)
}

export function json(data: unknown, status = 200, extraHeaders?: HeadersInit): Response {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            ...extraHeaders,
        },
    })
}

export function unauthorized(): Response {
    return json({ ok: false, error: 'Unauthorized' }, 401)
}
