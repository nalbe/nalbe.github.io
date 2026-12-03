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

/* Which repositories a grid adopts is written on the grid itself:
   data-fill is a comma separated list of name prefixes, where '*' means
   any name and a leading '-' rejects one. Exclusions beat '*'.

     index.html:    data-fill="*,-shark8-,-android-"   desktop and embedded work
     android.html:  data-fill="shark8-,android-"       the Android side

   The two lists are meant to partition the account: a repository that
   belongs to neither is left out of the site instead of showing up
   somewhere its name does not belong, and countFor() lets each page
   state how many repositories the other page carries. */

export function fillGrid(grid, repos) {
    const spec = parseFill(grid.dataset.fill);
    if (!spec) return 0;

    const tpl = grid.querySelector('template');
    if (!tpl) throw new Error('grid[data-fill] has no <template> tile skeleton');

    const listed = new Set(Array.from(grid.querySelectorAll('.tile[data-repo]')).map((t) => t.dataset.repo));
    let added = 0;
    for (const repo of repos) {
        if (listed.has(repo.name) || !adopts(spec, repo.name)) continue;
        grid.appendChild(buildTile(tpl, repo));
        listed.add(repo.name);
        added += 1;
    }
    return added;
}

export function countFor(spec, repos) {
    const parsed = parseFill(spec);
    if (!parsed) return 0;
    return repos.filter((repo) => adopts(parsed, repo.name)).length;
}

function parseFill(spec) {
    const tokens = (spec || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (tokens.length === 0) return null;
    return {
        any: tokens.includes('*'),
        include: tokens.filter((t) => t !== '*' && !t.startsWith('-')),
        exclude: tokens.filter((t) => t.startsWith('-')).map((t) => t.slice(1)),
    };
}

function adopts(spec, name) {
    if (spec.exclude.some((prefix) => name.startsWith(prefix))) return false;
    return spec.any || spec.include.some((prefix) => name.startsWith(prefix));
}

function buildTile(tpl, repo) {
    const tile = tpl.content.firstElementChild.cloneNode(true);
    const lang = repo.language || 'Other';
    tile.dataset.repo = repo.name;
    tile.dataset.lang = lang;
    tile.href = repo.url;
    tile.querySelector('.tile-name').textContent = repo.name;
    tile.querySelector('.tile-lang').textContent = lang;

    const desc = tile.querySelector('.tile-desc');
    if (repo.description) desc.textContent = repo.description;
    else desc.remove();

    return tile;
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
