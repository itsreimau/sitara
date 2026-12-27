import { Request } from "@itsliaaa/starforge";

const userAgent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15";
const defaultTimeout = Number(process.env.FETCH_TIMEOUT) || 60000;

export const lunaBase = "https://api-luna.hofeda4501.serv00.net";

const baseOptions = (options = {}) => ({
    ...options,
    headers: {
        "User-Agent": userAgent,
        ...(options.headers || {})
    },
    timeout: options.timeout ?? defaultTimeout
});

function buildUrl(path, params = {}) {
    const url = new URL(lunaBase + (path.startsWith("/") ? path : `/${path}`));
    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === "") continue;
        url.searchParams.set(key, String(value));
    }
    return url;
}

export async function luna(path, params = {}, options = {}) {
    const url = buildUrl(path, params);
    const res = await Request.request(url.toString(), {
        method: options.method || "GET",
        body: options.body,
        ...baseOptions(options),
        redirect: "follow"
    });

    const type = res.headers?.["content-type"] || res.headers?.get?.("content-type") || "";

    if (/^(image|audio|video)\//.test(type)) {
        if (res.status && res.status >= 400) throw new Error(`Luna ${path} gagal (${res.status}).`);
        return Buffer.from(res.data);
    }

    let body = res.data;
    if (!body || typeof body === "string") {
        try {
            body = JSON.parse(body);
        } catch {
            throw new Error(`Luna ${path} mengembalikan respons tidak valid (${res.status}).`);
        }
    }

    if ((res.status && res.status >= 400) || body?.status === false) throw new Error(body?.message || `Luna ${path} gagal (${res.status}).`);
    return body?.result ?? body;
}

export async function fetchUrl(url, options = {}) {
    const res = await Request.request(url, {
        ...baseOptions(options),
        redirect: "follow"
    });
    if (res.status && res.status >= 400) throw new Error(`Gagal mengambil media (${res.status}).`);
    return {
        buffer: Buffer.from(res.data),
        contentType: res.headers?.["content-type"] || res.headers?.get?.("content-type") || "application/octet-stream",
        headers: res.headers
    };
}

export function listApis() {
    return {
        luna: {
            baseURL: lunaBase,
            docs: `${lunaBase}/docs/`,
            openapi: `${lunaBase}/openapi.json`
        }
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