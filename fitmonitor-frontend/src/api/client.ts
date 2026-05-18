export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

const TOKEN_KEY = 'fitmonitor_token';
const USER_KEY = 'fitmonitor_user';

export type ApiEnvelope<T> = {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
};

export class ApiError extends Error {
    status: number;
    payload: unknown;

    constructor(message: string, status: number, payload?: unknown) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.payload = payload;
    }
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const getStoredUser = <T>() => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
        return JSON.parse(raw) as T;
    } catch {
        localStorage.removeItem(USER_KEY);
        return null;
    }
};

export const setStoredUser = (user: unknown) => localStorage.setItem(USER_KEY, JSON.stringify(user));
export const clearStoredUser = () => localStorage.removeItem(USER_KEY);

const buildHeaders = (headers?: HeadersInit, body?: BodyInit | null) => {
    const result = new Headers(headers);

    if (!(body instanceof FormData) && !result.has('Content-Type')) {
        result.set('Content-Type', 'application/json');
    }

    const token = getToken();
    if (token && !result.has('Authorization')) {
        result.set('Authorization', `Bearer ${token}`);
    }

    return result;
};

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = path.startsWith('http') ? path : `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
    const response = await fetch(url, {
        ...options,
        headers: buildHeaders(options.headers, options.body as BodyInit | null),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok || payload?.success === false) {
        if (response.status === 401) {
            clearToken();
            clearStoredUser();
        }
        throw new ApiError(payload?.error || payload?.message || `Помилка API: ${response.status}`, response.status, payload);
    }

    return payload as T;
}

export async function apiData<T>(path: string, options: RequestInit = {}): Promise<T> {
    const payload = await apiRequest<ApiEnvelope<T>>(path, options);
    return payload.data as T;
}

export function apiPost<T>(path: string, body: unknown): Promise<T> {
    return apiRequest<T>(path, {
        method: 'POST',
        body: JSON.stringify(body),
    });
}

export function apiPatch<T>(path: string, body: unknown): Promise<T> {
    return apiRequest<T>(path, {
        method: 'PATCH',
        body: JSON.stringify(body),
    });
}

export function apiDelete<T>(path: string): Promise<T> {
    return apiRequest<T>(path, { method: 'DELETE' });
}
