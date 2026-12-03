const PREFIX = 'nalbe.';

export function read(key, fallback) {
    try {
        const raw = localStorage.getItem(PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
    } catch (err) {
        return fallback;
    }
}

export function write(key, value) {
    try {
        localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (err) {
        /* storage full or blocked */
    }
}
