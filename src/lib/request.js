const userAgent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15";

const defaultTimeout = Number(process.env.FETCH_TIMEOUT) || 60000;

export const lunaBase = "https://api-luna.hofeda4501.serv00.net";

const baseHeaders = (headers = {}) => ({
    "User-Agent": userAgent,
    ...headers
});

function buildUrl(path, params = {}) {
    const url = new URL(lunaBase + (path.startsWith("/") ? path : `/${path}`));
    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === "") continue;
        url.searchParams.set(key, String(value));
    }
    return url;
}

export class LunaError extends Error {
    constructor(message, {
        status = 0,
        code = "LUNA_ERROR",
        detail = null,
        path = ""
    } = {}) {
        super(message);
        this.name = "LunaError";
        this.status = status;
        this.code = code;
        this.detail = detail;
        this.path = path;
    }
}

async function unwrap(response, path) {
    const type = response.headers.get("content-type") || "";

    if (!type.includes("json")) {
        const buffer = Buffer.from(await response.arrayBuffer());
        if (!response.ok)
            throw new LunaError(`Luna ${path} gagal (${response.status}).`, {
                status: response.status,
                path
            });
        if (!buffer.length)
            throw new LunaError(`Luna ${path} mengirim respon kosong.`, {
                status: response.status,
                path
            });
        return buffer;
    }

    let body;
    try {
        body = await response.json();
    } catch {
        throw new LunaError(`Luna ${path} mengirim JSON yang tidak valid.`, {
            status: response.status,
            path
        });
    }

    const success = body?.status !== false && response.ok;
    if (!success) {
        const message = typeof body?.error === "string" ? body.error : body?.error?.message || body?.message;
        throw new LunaError(message || `Luna ${path} gagal (${response.status}).`, {
            status: response.status,
            detail: body?.detail ?? null,
            path
        });
    }

    return body.data ?? body.result ?? body;
}

export async function luna(path, params = {}, {
    method = "GET",
    body,
    headers,
    timeout = defaultTimeout,
    raw = false
} = {}) {
    const url = buildUrl(path, raw ? {} : params);

    let response;
    try {
        response = await fetch(url, {
            method,
            body,
            headers: baseHeaders(headers),
            redirect: "follow",
            signal: AbortSignal.timeout(timeout)
        });
    } catch (error) {
        const reason = error?.name === "TimeoutError" ? "timeout" : error?.message || "jaringan bermasalah";
        throw new LunaError(`Luna ${path} tidak dapat dihubungi (${reason}).`, {
            path
        });
    }

    return unwrap(response, path);
}

export async function fetchUrl(url, {
    timeout = defaultTimeout,
    headers,
    redirect = "follow"
} = {}) {
    let response;
    try {
        response = await fetch(url, {
            headers: baseHeaders(headers),
            redirect,
            signal: AbortSignal.timeout(timeout)
        });
    } catch (error) {
        throw new LunaError(`Gagal mengambil media (${error?.message || "jaringan"}).`, {
            path: url
        });
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    if (!response.ok)
        throw new LunaError(`Gagal mengambil media (${response.status}).`, {
            status: response.status,
            path: url
        });

    return {
        buffer,
        contentType: response.headers.get("content-type") || "application/octet-stream",
        headers: Object.fromEntries(response.headers.entries())
    };
}

export const requestRaw = async (url, options = {}) => {
    const res = await fetchUrl(url, options);
    return {
        status: 200,
        headers: res.headers,
        data: res.buffer
    };
};

const isUrl = (value) => typeof value === "string" && /^https?:\/\//i.test(value);

export function pickMedia(payload, {
    type = null,
    quality = null
} = {}) {
    const media = Array.isArray(payload?.media) ? payload.media.filter(entry => isUrl(entry?.url)) : [];
    if (!media.length) return null;

    const ofType = type ? media.filter(entry => entry.type === type) : media;
    const pool = ofType.length ? ofType : media;
    if (quality) {
        const match = pool.find(entry => new RegExp(quality, "i").test(entry.quality || ""));
        if (match) return match;
    }
    return pool[0];
}

export const pickUrl = (payload, options) => pickMedia(payload, options)?.url || null;

export const pickItems = (payload) => (Array.isArray(payload?.items) ? payload.items : []);

export function listApis() {
    return {
        luna: {
            baseURL: lunaBase,
            docs: `${lunaBase}/docs`,
            openapi: `${lunaBase}/openapi.json`,
            health: `${lunaBase}/health`
        }
    };
}