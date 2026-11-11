/**
 * Backend Cold-Start Warmup Coordinator
 *
 * Render free-tier backends spin down after 15 minutes of inactivity and take
 * 40-60s to cold-boot. Combined with persistent localStorage caching (3-7d TTL),
 * returning visitors may otherwise trigger 0 requests on landing, leaving the
 * backend asleep until a mutation or uncached page stalls.
 *
 * System Design Guarantees (Zero Unnecessary Calls):
 * 1. Module-level singleton guard: strictly <= 1 /healthz call per browser load
 *    (immune to React StrictMode double-mounts and SPA navigation).
 * 2. Sliding warm window (12m < Render 15m idle): any real backend response updates
 *    `lastActive` in localStorage; reloads or new tabs within 12m send 0 /healthz calls.
 * 3. Cross-tab in-flight lock: simultaneous tabs share the wakeup state without spamming.
 * 4. Simple CORS GET (`credentials: 'omit'`, no custom request headers): avoids triggering
 *    an extra CORS preflight OPTIONS call while backend `Cache-Control: no-store` prevents
 *    stale browser caching.
 * 5. Request coalescing: concurrent initial uncached fetches await active warmup rather than
 *    failing at the default 15s Axios timeout during a 40-60s cold boot.
 */

export const SERVER_IDLE_SLEEP_MS = 12 * 60 * 1000; // 12 minutes
export const WARMUP_LOCK_TTL_MS = 75 * 1000; // 75 seconds max cold-boot lock
export const WARMUP_TIMEOUT_MS = 70 * 1000; // 70 seconds covers 40-60s cold start
export const STORAGE_LAST_ACTIVE_KEY = 'portfolio_server_last_active';
export const STORAGE_WARMING_LOCK_KEY = 'portfolio_server_warming_at';

const getApiBaseUrl = () =>
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || 'http://localhost:5000';

const isTestEnvironment = () =>
    ((typeof process !== 'undefined' && process.env?.NODE_ENV === 'test') ||
        (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test')) &&
    !globalThis.__ENABLE_WARMUP_TEST__;

let hasAttemptedInSession = false;
let activeWarmupPromise = null;
let memoryLastActiveAt = 0;
let onlineListenerAttached = false;

const safeGetStorage = (key) => {
    try {
        if (typeof window !== 'undefined' && window.localStorage) {
            return window.localStorage.getItem(key);
        }
    } catch {
        // Private browsing or blocked storage fallback
    }
    return null;
};

const safeSetStorage = (key, value) => {
    try {
        if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.setItem(key, value);
        }
    } catch {
        // Ignore storage quota / security errors
    }
};

const safeRemoveStorage = (key) => {
    try {
        if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.removeItem(key);
        }
    } catch {
        // Ignore storage errors
    }
};

/**
 * Records a live backend HTTP response timestamp to keep the warm window sliding.
 * Should only be called on real network responses (not client cache hits).
 */
export const markServerActive = (timestamp = Date.now()) => {
    memoryLastActiveAt = timestamp;
    safeSetStorage(STORAGE_LAST_ACTIVE_KEY, String(timestamp));
    safeRemoveStorage(STORAGE_WARMING_LOCK_KEY);
};

/**
 * Returns true if the backend responded within the last 12 minutes (likely awake).
 */
export const isServerLikelyWarm = (now = Date.now()) => {
    const stored = Number(safeGetStorage(STORAGE_LAST_ACTIVE_KEY) || 0);
    const lastActive = Math.max(memoryLastActiveAt, Number.isFinite(stored) ? stored : 0);
    if (!lastActive) return false;
    return now - lastActive < SERVER_IDLE_SLEEP_MS;
};

/**
 * Checks whether another tab recently initiated a /healthz wakeup within lock TTL.
 */
const isCrossTabWarming = (now = Date.now()) => {
    const warmingAt = Number(safeGetStorage(STORAGE_WARMING_LOCK_KEY) || 0);
    if (!warmingAt || !Number.isFinite(warmingAt)) return false;
    return now - warmingAt >= 0 && now - warmingAt < WARMUP_LOCK_TTL_MS;
};

export const isWarmupInProgress = () => Boolean(activeWarmupPromise);

/**
 * Awaits the active /healthz warmup call if one is currently in flight.
 * Never rejects so callers can cleanly proceed or fall back.
 */
export const waitForServerWarmup = async () => {
    if (isTestEnvironment()) return;
    if (activeWarmupPromise) {
        await activeWarmupPromise;
    }
};

/**
 * Sends at most ONE lightweight non-blocking GET /healthz wakeup ping on fresh load
 * when the backend may be asleep. Suppresses all duplicate/unnecessary pings.
 */
export const warmupBackend = ({ force = false } = {}) => {
    if (isTestEnvironment()) {
        return Promise.resolve({ status: 'skipped', reason: 'test-env' });
    }

    if (typeof window === 'undefined' || typeof fetch !== 'function') {
        return Promise.resolve({ status: 'skipped', reason: 'non-browser' });
    }

    if (!force && hasAttemptedInSession) {
        return activeWarmupPromise || Promise.resolve({ status: 'skipped', reason: 'already-attempted' });
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        if (!onlineListenerAttached) {
            onlineListenerAttached = true;
            window.addEventListener(
                'online',
                () => {
                    onlineListenerAttached = false;
                    hasAttemptedInSession = false;
                    warmupBackend();
                },
                { once: true }
            );
        }
        return Promise.resolve({ status: 'skipped', reason: 'offline' });
    }

    const now = Date.now();

    if (!force && isServerLikelyWarm(now)) {
        hasAttemptedInSession = true;
        return Promise.resolve({ status: 'skipped', reason: 'server-warm' });
    }

    if (!force && isCrossTabWarming(now)) {
        hasAttemptedInSession = true;
        return Promise.resolve({ status: 'skipped', reason: 'cross-tab-warming' });
    }

    hasAttemptedInSession = true;
    safeSetStorage(STORAGE_WARMING_LOCK_KEY, String(now));

    const startedAt = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), WARMUP_TIMEOUT_MS);

    const requestUrl = `${getApiBaseUrl().replace(/\/+$/, '')}/healthz`;

    activeWarmupPromise = (async () => {
        try {
            // Simple CORS GET (no custom headers / no credentials) avoids OPTIONS preflight
            const response = await fetch(requestUrl, {
                method: 'GET',
                mode: 'cors',
                credentials: 'omit',
                signal: controller.signal,
            });

            if (response && response.ok) {
                markServerActive();
                return { status: 'warmed', durationMs: Date.now() - startedAt };
            }

            safeRemoveStorage(STORAGE_WARMING_LOCK_KEY);
            return { status: 'failed', statusCode: response?.status || 0 };
        } catch (err) {
            safeRemoveStorage(STORAGE_WARMING_LOCK_KEY);
            return {
                status: 'failed',
                reason: err?.name === 'AbortError' ? 'timeout' : err?.message || 'network-error',
            };
        } finally {
            clearTimeout(timeoutId);
            activeWarmupPromise = null;
        }
    })();

    return activeWarmupPromise;
};

/**
 * Resets module state for deterministic unit testing.
 */
export const _resetWarmupState = () => {
    hasAttemptedInSession = false;
    activeWarmupPromise = null;
    memoryLastActiveAt = 0;
    onlineListenerAttached = false;
    safeRemoveStorage(STORAGE_LAST_ACTIVE_KEY);
    safeRemoveStorage(STORAGE_WARMING_LOCK_KEY);
};
