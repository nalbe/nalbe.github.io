/* Project cards: staggered scroll reveal, pointer tilt + spotlight,
   and live GitHub metadata (stars, last push) written into the meta row. */

import { ago } from './format.js';

export function initReveal(root) {
    const items = Array.from(root.querySelectorAll('.reveal, .tile'));
    const io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('in');
            io.unobserve(entry.target);
        }
    }, { rootMargin: '240px 0px 140px 0px', threshold: 0 });
    items.forEach((el, i) => {
        el.style.setProperty('--d', String(i % 4));
        io.observe(el);
    });
}

export function initTilt(grid) {
    if (matchMedia('(hover: none)').matches) return;
    for (const tile of grid.querySelectorAll('.tile')) {
        tile.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'touch') return;
            const box = tile.getBoundingClientRect();
            const px = (e.clientX - box.left) / box.width;
            const py = (e.clientY - box.top) / box.height;
            tile.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
            tile.style.setProperty('--my', (py * 100).toFixed(1) + '%');
            tile.style.transform = `perspective(760px) rotateY(${((px - .5) * 7).toFixed(2)}deg) rotateX(${((.5 - py) * 7).toFixed(2)}deg) translateY(-4px)`;
        });
        tile.addEventListener('pointerleave', () => { tile.style.transform = ''; });
    }
}

export function applyStats(grid, byName) {
    for (const tile of grid.querySelectorAll('.tile')) {
        const stat = byName.get(tile.dataset.repo);
        if (!stat) continue;
        const starEl = tile.querySelector('.stars');
        if (stat.stars > 0) {
            starEl.hidden = false;
            starEl.querySelector('b').textContent = String(stat.stars);
        }
        const pushEl = tile.querySelector('.push');
        pushEl.hidden = false;
        pushEl.textContent = 'pushed ' + ago(stat.pushedAt);
    }
}
