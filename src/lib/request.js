import { Request } from "@itsliaaa/starforge";

const defaultTimeout = Number(process.env.FETCH_TIMEOUT) || 60000;
const userAgent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15";

const baseOptions = (options = {}) => ({
    ...options,
    headers: {
        "User-Agent": userAgent,
        ...(options.headers || {})
    },
    timeout: options.timeout ?? defaultTimeout
});

function buildQuery(params = {}) {
    const clean = Object.entries(params).filter(([, v]) => v !== undefined && v !== null);
    const qs = new URLSearchParams(clean).toString();
    return qs ? `?${qs}` : "";
}

const apiBases = {
    andre: "https://andre-api.biz.id",
    faaa: "https://api-faa.my.id/faa",
    nexray: "https://api.nexray.eu.cc",
    omegatech: "https://api.omegatech.app",
    zellrayy: "https://zellrayy.com"
};

function createUrl(apiName, path = "", params = {}) {
    const base = apiBases[apiName];
    if (!base) throw new Error(`API base "${apiName}" tidak ditemukan.`);
    const cleanBase = base.replace(/\/$/, "");
    const cleanPath = path ? `/${path.replace(/^\//, "")}` : "";
    return cleanBase + cleanPath + buildQuery(params);
}

const makeApi = (apiName) => (path = "", params = {}, options = {}) => {
    const url = createUrl(apiName, path, params);
    return Request.request(url, baseOptions(options));
};

export const andre = makeApi("andre");
export const faaa = makeApi("faaa");
export const nexray = makeApi("nexray");
export const omegatech = makeApi("omegatech");
export const zellrayy = makeApi("zellrayy");

export const requestRaw = (url, options = {}) => Request.request(url, baseOptions(options));

export function listApis() {
    return Object.fromEntries(Object.entries(apiBases).map(([name, baseURL]) => [name, { baseURL }]));
}