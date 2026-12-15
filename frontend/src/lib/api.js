const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';
export class ApiError extends Error {
    status;
    details;
    constructor(status, message, details) {
        super(message);
        this.status = status;
        this.details = details;
    }
}
function getToken() {
    return localStorage.getItem('psk_token');
}
export function setToken(token) {
    if (token)
        localStorage.setItem('psk_token', token);
    else
        localStorage.removeItem('psk_token');
}
export async function api(path, opts = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...(opts.headers ?? {}),
    };
    const token = getToken();
    if (token)
        headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_URL}${path}`, {
        ...opts,
        headers,
        credentials: 'include',
        body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    if (res.status === 204)
        return undefined;
    const text = await res.text();
    let data;
    try {
        data = text ? JSON.parse(text) : undefined;
    }
    catch {
        data = text;
    }
    if (!res.ok) {
        const msg = data?.error ?? res.statusText;
        throw new ApiError(res.status, msg, data);
    }
    return data;
}
export async function apiRaw(path, opts = {}) {
    const headers = { ...(opts.headers ?? {}) };
    const token = getToken();
    if (token)
        headers.Authorization = `Bearer ${token}`;
    return fetch(`${API_URL}${path}`, {
        ...opts,
        headers,
        credentials: 'include',
        body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
}
export { API_URL };
