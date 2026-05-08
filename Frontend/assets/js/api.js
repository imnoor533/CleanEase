// CleanEase shared API helpers.
(function () {
    const configuredApiOrigin = localStorage.getItem('cleanEaseApiOrigin');
    const currentOrigin = window.location.origin;
    const isServedByFlask = currentOrigin.includes(':5000');
    const apiOrigin = configuredApiOrigin || (isServedByFlask ? currentOrigin : 'http://localhost:5000');

    window.CLEANEASE_API_BASE_URL = `${apiOrigin}/api`;

    window.getCleanEaseToken = function getCleanEaseToken() {
        return localStorage.getItem('accessToken') || localStorage.getItem('access_token');
    };

    window.storeCleanEaseSession = function storeCleanEaseSession(result) {
        if (!result) {
            return;
        }

        if (result.access_token) {
            localStorage.setItem('accessToken', result.access_token);
            localStorage.setItem('access_token', result.access_token);
        }

        if (result.refresh_token) {
            localStorage.setItem('refreshToken', result.refresh_token);
            localStorage.setItem('refresh_token', result.refresh_token);
        }

        if (result.user) {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('user', JSON.stringify(result.user));
            localStorage.setItem('userEmail', result.user.email || '');
            localStorage.setItem('userRole', result.user.role || '');
            localStorage.setItem('userId', result.user.id || '');
        }
    };

    window.clearCleanEaseSession = function clearCleanEaseSession() {
        [
            'accessToken',
            'access_token',
            'refreshToken',
            'refresh_token',
            'isLoggedIn',
            'user',
            'userEmail',
            'userRole',
            'userId'
        ].forEach((key) => localStorage.removeItem(key));
    };

    window.cleanEaseFetch = async function cleanEaseFetch(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        };
        const token = window.getCleanEaseToken();

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(`${window.CLEANEASE_API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });
        const text = await response.text();
        const data = text ? JSON.parse(text) : {};

        if (!response.ok) {
            throw new Error(data.error || data.message || 'API request failed');
        }

        return data;
    };
})();
