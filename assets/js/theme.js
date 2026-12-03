import { read, write } from './prefs.js';

const KEY = 'theme';
const DEFAULT = 'arc';

export function currentTheme() {
    const stored = read(KEY, null);
    const root = document.documentElement.dataset.theme;
    return stored || root || DEFAULT;
}

export function applyTheme(name, buttons) {
    document.documentElement.dataset.theme = name;
    write(KEY, name);
    for (const btn of buttons) {
        btn.setAttribute('aria-pressed', String(btn.dataset.themeName === name));
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
        meta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
    }
    document.dispatchEvent(new CustomEvent('themechange', { detail: { name } }));
}

export function initTheme() {
    const buttons = Array.from(document.querySelectorAll('.theme-btn'));
    if (buttons.length === 0) return;
    applyTheme(currentTheme(), buttons);
    for (const btn of buttons) {
        btn.addEventListener('click', () => applyTheme(btn.dataset.themeName, buttons));
    }
}
