/* Hero stat strip: count-up animation over the live GitHub numbers. */

import { ago } from './format.js';

function countUp(el, to, duration) {
    const start = performance.now();
    function frame(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(to * eased));
        if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

export function renderStats(strip, summary) {
    if (!strip) return;
    const cells = new Map();
    for (const li of strip.querySelectorAll('[data-stat]')) cells.set(li.dataset.stat, li);

    const numbers = { repos: summary.repos, languages: summary.languages, topics: summary.topics };
    for (const [key, value] of Object.entries(numbers)) {
        const el = cells.get(key);
        if (!el) continue;
        el.dataset.ready = '1';
        countUp(el, value, 900);
    }
    const active = cells.get('active');
    if (active) active.textContent = ago(summary.updatedAt);
    strip.dataset.off = '0';
}

export function hideStats(strip, reason) {
    if (!strip) return;
    strip.dataset.off = '1';
    console.warn('stats unavailable:', reason);
}
