import axios from 'axios';
import { apiCache, CACHE_STATES, getResourceFromUrl, isPrivateEndpoint } from './apiCache';
import { clientRateLimiter } from './rateLimiter';
import { logErrorToWebhook } from './logger';
import {
    isServerLikelyWarm,
    isWarmupInProgress,
    markServerActive,
    waitForServerWarmup,
} from './serverWarmup';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000,
    withCredentials: true, // Crucial for JWT HTTP-only cookies
    headers: {
        'Content-Type': 'application/json',
    },
});

// Client-Side Rate Limiter, Warmup Gate & Request Interceptor
api.interceptors.request.use(
    async (config) => {
        // Tag request with generation at time of dispatch to prevent in-flight race conditions
        config.metadata = {
            startGeneration: apiCache.getGeneration(),
            startTime: Date.now(),
        };

        // Attach Bearer token from sessionStorage if available (supports cross-domain auth)
        if (typeof window !== 'undefined' && window.sessionStorage) {
            const token = window.sessionStorage.getItem('admin_token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }

        const method = (config.method || 'get').toUpperCase();
        const url = config.url || '';
        const bucketKey = `${method}:${url}`;

        // Custom limits: e.g., max 8 submissions per 10s for POST/PUT, 40 per 10s for GET
        const maxLimit = method === 'GET' ? 40 : 8;
        const rateCheck = clientRateLimiter.checkLimit(bucketKey, maxLimit);

        if (!rateCheck.allowed) {
            // If it's a GET request and we have cached data, resolve from cache
            if (method === 'GET') {
                const cacheKey = apiCache.generateKey(url, config.params);
                const cached = apiCache.getRaw(cacheKey);
                if (cached?.data) {
                    config.adapter = () =>
                        Promise.resolve({
                            data: cached.data,
                            status: 200,
                            statusText: 'OK (Client Rate Limited - Served from Cache)',
                            headers: { 'x-cache': 'HIT_RATE_LIMITED' },
                            config,
                            fromCache: true,
                        });
                    return config;
                }
            }

            return Promise.reject(new Error(rateCheck.message));
        }

        // Coalesce requests behind an active cold-start /healthz ping to prevent connection stampede & 15s timeouts
        if (!config.skipWarmup && isWarmupInProgress()) {
            await waitForServerWarmup();
        }

        // Allow Render cold-start headroom (65s) whenever the backend has not responded recently
        if (!isServerLikelyWarm()) {
            config.timeout = Math.max(config.timeout || 15000, 65000);
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Caching, Invalidation, Warmup Tracking & In-Flight Race Protection
api.interceptors.response.use(
    (response) => {
        if (!response.fromCache) {
            markServerActive();
        }
        const method = (response.config?.method || 'get').toUpperCase();
        const url = response.config?.url || '';
        const startGen = response.config?.metadata?.startGeneration;
        const currentGen = apiCache.getGeneration();

        // Synchronize with server cache version if header is provided
        const serverCacheVer = response.headers?.['x-cache-version'];
        if (serverCacheVer) {
            apiCache.checkVersion(serverCacheVer);
        }

        // 1. Cache successful GET requests ONLY if generation did not change while in-flight
        if (method === 'GET' && response.status >= 200 && response.status < 300) {
            if (startGen === undefined || startGen === currentGen) {
                const cacheKey = apiCache.generateKey(url, response.config.params);
                const resource = getResourceFromUrl(url);
                apiCache.set(cacheKey, response.data, resource);
            }
        }

        // 2. Invalidate cache on mutations (POST, PUT, DELETE)
        if (['POST', 'PUT', 'DELETE'].includes(method)) {
            if (url.includes('project') || url.includes('/api/projects')) {
                apiCache.clear('projects');
            }
            if (url.includes('technolog') || url.includes('/api/technologies')) {
                apiCache.clear('technologies');
            }
            if (url.includes('review') || url.includes('/api/reviews')) {
                apiCache.clear('reviews');
            }
            if (url.includes('quer') || url.includes('/api/queries')) {
                apiCache.clear('queries');
            }
            if (url.includes('resume') || url.includes('/api/resume') || url.includes('user') || url.includes('/api/user')) {
                apiCache.clear('profile');
            }
            if (url.includes('experience') || url.includes('/api/experiences')) {
                apiCache.clear('experiences');
            }
            if (url.includes('purge-cache')) {
                apiCache.purgeAll();
            }
        }

        return response;
    },
    (error) => {
        if (error.response) {
            markServerActive();
        }
        const config = error.config || {};
        const method = (config.method || 'get').toUpperCase();
        const url = config.url || '';

        // Check if fallback cache is available for GET requests (offline, 429, 500, timeout)
        if (method === 'GET' && url) {
            const cacheKey = apiCache.generateKey(url, config.params);
            const cached = apiCache.getRaw(cacheKey);
            if (cached?.data) {
                return Promise.resolve({
                    data: cached.data,
                    status: 200,
                    statusText: 'OK (Offline / Error Fallback Cache)',
                    headers: { 'x-cache': 'HIT_FALLBACK' },
                    config,
                    fromCache: true,
                });
            }
        }

        const errorMsg = error.response?.data?.message || error.message || 'An error occurred';
        const statusCode = error.response?.status || 0;

        // Clear expired session token if unauthorized
        if (statusCode === 401 && typeof window !== 'undefined' && window.sessionStorage) {
            window.sessionStorage.removeItem('admin_token');
            apiCache.clearMemory();
        }

        // Log critical network / server errors to webhook in fire-and-forget mode
        if (statusCode >= 500 || statusCode === 0) {
            try {
                logErrorToWebhook({
                    severity: 'ERROR',
                    component: `apiClient:${method}:${url}`,
                    stack: error.stack || 'N/A',
                    statusCode,
                    message: errorMsg,
                });
            } catch {
                // Safeguard against logging issues
            }
        }

        const enhancedError = new Error(errorMsg);
        enhancedError.response = error.response;
        enhancedError.status = statusCode;
        enhancedError.statusCode = statusCode;
        enhancedError.code = error.code;
        enhancedError.isAxiosError = error.isAxiosError;
        enhancedError.config = error.config;
        return Promise.reject(enhancedError);
    }
);

/**
 * Cache-First + Stale-While-Revalidate GET Handler with In-Flight Deduplication.
 *
 * Flow for public resources:
 * - FRESH -> Return cached payload immediately. 0 network requests.
 * - STALE -> Return cached payload immediately + trigger background revalidation.
 * - EXPIRED/EMPTY/INVALID -> Trigger deduplicated network request with fallback on failure.
 */
const deduplicatedGet = async (url, params) => {
    const resource = getResourceFromUrl(url);
    const isPrivate = isPrivateEndpoint(url);
    const cacheKey = apiCache.generateKey(url, params);

    // If resource is public and cacheable, use Cache-First / SWR
    if (resource && !isPrivate) {
        const entry = apiCache.getEntry(cacheKey);

        // 1. FRESH: Return immediately without network request
        if (entry.status === CACHE_STATES.FRESH) {
            return {
                data: entry.data,
                status: 200,
                statusText: 'OK (Cache-First FRESH)',
                headers: { 'x-cache': 'HIT_FRESH' },
                config: { url, params },
                fromCache: true,
            };
        }

        // 2. STALE: Return stale data immediately + trigger background revalidation
        if (entry.status === CACHE_STATES.STALE) {
            // Trigger exactly one background revalidation request
            apiCache.deduplicate(cacheKey + ':revalidate', async () => {
                try {
                    const res = await api.get(url, { params });
                    // On successful revalidation, update cache and notify active components
                    apiCache.set(cacheKey, res.data, resource);
                    apiCache.notifyInvalidation(resource, { type: 'revalidate' });
                    return res;
                } catch (err) {
                    console.warn(`Background revalidation failed for ${url}:`, err.message);
                }
            });

            return {
                data: entry.data,
                status: 200,
                statusText: 'OK (Cache-First STALE - Revalidating)',
                headers: { 'x-cache': 'HIT_STALE' },
                config: { url, params },
                fromCache: true,
            };
        }
    }

    // 3. EXPIRED, EMPTY, INVALID, or Private: Execute deduplicated network request
    return apiCache.deduplicate(cacheKey, async () => {
        try {
            return await api.get(url, { params });
        } catch (err) {
            // If network request failed, check for any emergency fallback data
            const fallback = apiCache.getRaw(cacheKey);
            if (fallback?.data) {
                return {
                    data: fallback.data,
                    status: 200,
                    statusText: 'OK (Emergency Cache Fallback)',
                    headers: { 'x-cache': 'HIT_FALLBACK' },
                    config: { url, params },
                    fromCache: true,
                };
            }
            throw err;
        }
    });
};

// Admin Management & System APIs
export const adminApi = {
    purgeCache: () => api.post('/api/admin/purge-cache'),
    getCacheStatus: () => api.get('/api/admin/cache-status'),
};

// User Profile & Social Links API
export const userApi = {
    getProfile: () => deduplicatedGet('/api/user/profile'),
    updateProfile: (data) => api.put('/api/user/profile', data),
};

// Auth API
export const authApi = {
    login: (credentials) => api.post('/api/auth/login', credentials),
    getMe: () => deduplicatedGet('/api/auth/me'),
    logout: async () => {
        try {
            await api.post('/api/auth/logout');
        } finally {
            apiCache.clearMemory();
            if (typeof window !== 'undefined' && window.sessionStorage) {
                window.sessionStorage.removeItem('admin_token');
            }
        }
    },
};

// Projects API
export const projectsApi = {
    getFeatured: (params) => deduplicatedGet('/api/projects/featured', params),
    getAll: (params) => deduplicatedGet('/api/projects', params),
    create: (data) => api.post('/api/projects', data),
    update: (id, data) => api.put(`/api/projects/${id}`, data),
    delete: (id) => api.delete(`/api/projects/${id}`),
    uploadImage: (formData) =>
        api.post('/api/projects/upload-image', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    verifyUrl: (url) => api.post('/api/projects/verify-url', { url }),
};

// Technologies API
export const technologiesApi = {
    getAll: () => deduplicatedGet('/api/technologies'),
    create: (data) => api.post('/api/technologies', data),
    update: (id, data) => api.put(`/api/technologies/${id}`, data),
    delete: (id) => api.delete(`/api/technologies/${id}`),
    uploadIcon: (formData) =>
        api.post('/api/technologies/upload-icon', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
};

// Reviews API
export const reviewsApi = {
    getApproved: () => deduplicatedGet('/api/reviews'),
    getAll: () => deduplicatedGet('/api/reviews/all'),
    create: (data) => api.post('/api/reviews', data),
    update: (id, data) => api.put(`/api/reviews/${id}`, data),
    delete: (id) => api.delete(`/api/reviews/${id}`),
};

// Contact Queries API
export const queriesApi = {
    submit: (data) => api.post('/api/queries', data),
    getAll: (params) => deduplicatedGet('/api/queries', params),
    update: (id, data) => api.put(`/api/queries/${id}`, data),
    delete: (id) => api.delete(`/api/queries/${id}`),
    retryEmail: (id) => api.post(`/api/queries/${id}/retry-email`),
};

// Resume API (Backward Compatible)
export const resumeApi = {
    getActive: () => deduplicatedGet('/api/user/profile'),
    update: (data) => api.put('/api/user/profile', { resumeURL: data.downloadUrl || data.resumeURL }),
};

// Experiences API
export const experiencesApi = {
    getAll: () => deduplicatedGet('/api/experiences'),
    create: (data) => api.post('/api/experiences', data),
    update: (id, data) => api.put(`/api/experiences/${id}`, data),
    delete: (id) => api.delete(`/api/experiences/${id}`),
};

export { apiCache, CACHE_POLICY, CACHE_STATES } from './apiCache';
export { clientRateLimiter } from './rateLimiter';
export default api;
