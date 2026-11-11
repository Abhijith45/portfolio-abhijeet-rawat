/**
 * Evaluates frontend API errors across all potential failure modes.
 *
 * Failure Modes Handled:
 * 1. OFFLINE: Client device has no active internet connection (navigator.onLine === false).
 * 2. SERVER_UNREACHABLE: Client is online, but backend server is stopped/down (ERR_NETWORK, ECONNREFUSED, no response).
 * 3. COLD_START_TIMEOUT: Cloud instance spinning up from sleep or request timed out (>15s, 504 Gateway Timeout, 503 Service Unavailable).
 * 4. SERVER_ERROR: 500 Internal Server Error (server crashed or database query exception).
 * 5. RATE_LIMITED: 429 Too Many Requests (client rate limit hit).
 * 6. DATA_FORMAT: 200 OK returned, but payload structure is corrupted (not an array or success: false).
 * 7. UNKNOWN: Generic unclassified exceptions.
 */
export const evaluateApiError = (err) => {
    // 1. Client device is truly offline
    const isClientOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    if (isClientOffline) {
        return {
            type: 'OFFLINE',
            statusCode: 'OFFLINE',
            badge: 'STATUS: CLIENT_OFFLINE',
            title: 'No Internet Connection',
            message: 'You are currently offline. Please check your Wi-Fi or mobile network to load the project repository.',
            color: '#f59e0b',
            bgColor: 'rgba(245, 158, 11, 0.04)',
            borderColor: 'rgba(245, 158, 11, 0.25)',
            buttonText: 'Check & Retry',
            icon: 'offline',
        };
    }

    const status = err?.response?.status || err?.status || err?.statusCode || 0;
    const code = err?.code || '';
    const rawMessage = (err?.message || '').toLowerCase();

    // 2. Cold start / Timeout / Gateway timeout / Service unavailable
    const isTimeout =
        code === 'ECONNABORTED' ||
        rawMessage.includes('timeout') ||
        rawMessage.includes('timed out');
    const isColdStartGateway = status === 504 || status === 503;

    if (isTimeout || isColdStartGateway) {
        return {
            type: 'COLD_START_TIMEOUT',
            statusCode: status || 'TIMEOUT',
            badge: 'STATUS: BACKEND_SPINNING_UP',
            title: 'Backend Service Waking Up',
            message:
                'The cloud backend is hosted on an on-demand instance and is spinning up from idle state. Cold boots typically take 20–30 seconds. Please wait a moment and retry.',
            color: '#38bdf8',
            bgColor: 'rgba(56, 189, 248, 0.04)',
            borderColor: 'rgba(56, 189, 248, 0.25)',
            buttonText: 'Wake Up & Retry',
            icon: 'hourglass',
        };
    }

    // 3. Data Format Discrepancy (Server responded, but payload is malformed or invalid schema)
    if (err?.isDataFormatError || rawMessage.includes('data format') || rawMessage.includes('malformed')) {
        return {
            type: 'DATA_FORMAT_ERROR',
            statusCode: 'INVALID_PAYLOAD',
            badge: 'STATUS: PAYLOAD_DISCREPANCY',
            title: 'Data Format Discrepancy',
            message:
                'The server responded, but returned an invalid project payload structure. The archive could not be parsed.',
            color: '#f97316',
            bgColor: 'rgba(249, 115, 22, 0.04)',
            borderColor: 'rgba(249, 115, 22, 0.25)',
            buttonText: 'Reload Data',
            icon: 'warning',
        };
    }

    // 4. Backend server unreachable (Connection refused, ERR_NETWORK, server down)
    // Device is ONLINE, but server didn't respond at all
    const isNetworkError =
        !err?.response &&
        (code === 'ERR_NETWORK' ||
            code === 'ECONNREFUSED' ||
            rawMessage.includes('network error') ||
            rawMessage.includes('failed to fetch') ||
            status === 0);

    if (isNetworkError) {
        const isLocalDev =
            (typeof window !== 'undefined' &&
                (window.location.hostname === 'localhost' ||
                    window.location.hostname === '127.0.0.1')) ||
            import.meta.env.DEV;

        return {
            type: 'SERVER_UNREACHABLE',
            statusCode: 'UNREACHABLE',
            badge: 'STATUS: API_OFFLINE',
            title: 'Backend Service Unreachable',
            message: isLocalDev
                ? 'Your internet connection is active, but the local backend server is not running or unreachable on port 5000. Please start the backend service (npm run dev inside /server) and retry.'
                : 'Your internet connection is active, but the project API service is currently unreachable or offline. Our system is monitoring this — please retry shortly.',
            color: '#ff4444',
            bgColor: 'rgba(255, 68, 68, 0.04)',
            borderColor: 'rgba(255, 68, 68, 0.25)',
            buttonText: 'Retry Connection',
            icon: 'server_down',
        };
    }

    // 5. Rate Limited (429)
    if (status === 429 || rawMessage.includes('rate limit') || rawMessage.includes('too many requests')) {
        return {
            type: 'RATE_LIMITED',
            statusCode: 429,
            badge: 'STATUS: 429_RATE_LIMITED',
            title: 'Request Rate Limit Exceeded',
            message:
                'Too many requests were sent in a short period. Please pause a moment before requesting more project records.',
            color: '#eab308',
            bgColor: 'rgba(234, 179, 8, 0.04)',
            borderColor: 'rgba(234, 179, 8, 0.25)',
            buttonText: 'Try Again',
            icon: 'speed',
        };
    }

    // 6. Server Internal Error (500)
    if (status >= 500 && status < 503) {
        return {
            type: 'SERVER_ERROR',
            statusCode: status,
            badge: `STATUS: HTTP_${status}_SERVER_ERROR`,
            title: 'Internal Server Error',
            message:
                'The project repository encountered an unexpected error while querying records. The issue has been logged. Please try again shortly.',
            color: '#ff4444',
            bgColor: 'rgba(255, 68, 68, 0.04)',
            borderColor: 'rgba(255, 68, 68, 0.25)',
            buttonText: 'Retry Request',
            icon: 'error',
        };
    }

    // 7. Generic Fallback
    return {
        type: 'UNKNOWN_ERROR',
        statusCode: status || 'ERROR',
        badge: 'STATUS: CLIENT_EXCEPTION',
        title: 'Unable to Load Projects',
        message:
            err?.message ||
            'An unexpected error occurred while loading projects. Please check and retry.',
        color: '#ff4444',
        bgColor: 'rgba(255, 68, 68, 0.04)',
        borderColor: 'rgba(255, 68, 68, 0.25)',
        buttonText: 'Retry Connection',
        icon: 'error',
    };
};
