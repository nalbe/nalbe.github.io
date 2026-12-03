import { initTheme } from './theme.js';
import { initField } from './bg-field.js';
import { initSpotlight } from './pointer.js';
import { scrambleTitle, initRotator } from './hero.js';
import { initReveal, initTilt, applyStats } from './tiles.js';
import { initFilter } from './filter.js';
import { loadRepoStats } from './github.js';
import { renderStats, hideStats } from './stats.js';
import { initLedEasterEgg } from './led-mode.js';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

initTheme();
initLedEasterEgg();

const grid = document.querySelector('.grid');
if (grid) {
    initFilter(grid, {
        chipsHost: document.querySelector('.chips'),
        searchHost: document.querySelector('.search'),
        counterHost: document.querySelector('.count'),
        emptyHost: document.querySelector('.empty'),
    });
    if (!reduced) {
        initTilt(grid);
    }
}

if (!reduced) {
    initReveal(document);
    initField(document.querySelector('.fx-bg'));
    initSpotlight(document.querySelector('.fx-spot'));
    const title = document.querySelector('[data-scramble]');
    if (title) scrambleTitle(title);
    const rotator = document.querySelector('.rotator');
    if (rotator) initRotator(rotator);
}

const strip = document.querySelector('.stat-strip');
loadRepoStats()
    .then((data) => {
        if (grid) applyStats(grid, data.byName);
        renderStats(strip, data.summary);
    })
    .catch((err) => hideStats(strip, err.message));
