export function ago(iso) {
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
    const seconds = (Date.now() - new Date(iso).getTime()) / 1000;
    for (const [unit, size] of units) {
        if (seconds >= size) return rtf.format(-Math.round(seconds / size), unit);
    }
    return rtf.format(-Math.round(seconds), 'second');
}
