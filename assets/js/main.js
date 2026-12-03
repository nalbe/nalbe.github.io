import { initTheme } from './theme.js';
import { initField } from './bg-field.js';
import { initSpotlight } from './pointer.js';
import { scrambleTitle, initRotator } from './hero.js';
import { initReveal, initTilt, applyStats, fillGrid, countFor } from './tiles.js';
import { initFilter } from './filter.js';
import { loadRepoStats } from './github.js';
import { renderStats, hideStats } from './stats.js';
import { initLedEasterEgg } from './led-mode.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const grid = document.querySelector('.grid');
const strip = document.querySelector('.stat-strip');

initTheme();
initLedEasterEgg();

if (!reduced) {
    initField(document.querySelector('.fx-bg'));
    initSpotlight(document.querySelector('.fx-spot'));
    const title = document.querySelector('[data-scramble]');
    if (title) scrambleTitle(title);
    const rotator = document.querySelector('.rotator');
    if (rotator) initRotator(rotator);
}

/* The grid is topped up with every repository that has no hand-written
   tile before the filter, the tilt and the reveal are wired up, so the
   language chips, the "n / m shown" counter and the hero repo count all
   describe the same set. */
try {
    const data = await loadRepoStats();
    if (grid) {
        fillGrid(grid, data.repos);
        applyStats(grid, data.byName);
    }
    for (const el of document.querySelectorAll('[data-count]')) {
        el.textContent = String(countFor(el.dataset.count, data.repos));
    }
    renderStats(strip, data.summary);
} catch (err) {
    hideStats(strip, err.message);
}

if (grid) {
    initFilter(grid, {
        chipsHost: document.querySelector('.chips'),
        searchHost: document.querySelector('.search'),
        counterHost: document.querySelector('.count'),
        emptyHost: document.querySelector('.empty'),
    });
    if (!reduced) initTilt(grid);
}

if (!reduced) initReveal(document);
