/* Project filtering: free-text search plus per-language chips built
   from the tiles that exist in the markup. */

export function initFilter(grid, { chipsHost, searchHost, counterHost, emptyHost }) {
    const tiles = Array.from(grid.querySelectorAll('.tile'));
    const counts = new Map();
    for (const tile of tiles) {
        const lang = tile.dataset.lang || 'Other';
        counts.set(lang, (counts.get(lang) || 0) + 1);
    }

    const chips = [];
    const all = document.createElement('button');
    all.className = 'chip';
    all.type = 'button';
    all.dataset.lang = '*';
    all.setAttribute('aria-pressed', 'true');
    all.textContent = 'all';
    const allCount = document.createElement('span');
    allCount.className = 'n';
    allCount.textContent = String(tiles.length);
    all.appendChild(allCount);
    chipsHost.appendChild(all);
    chips.push(all);

    for (const [lang, n] of [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) {
        const chip = document.createElement('button');
        chip.className = 'chip';
        chip.type = 'button';
        chip.dataset.lang = lang;
        chip.setAttribute('aria-pressed', 'false');
        chip.style.setProperty('--chip-c', getComputedStyle(tiles.find((t) => t.dataset.lang === lang)).getPropertyValue('--card-c').trim());
        const label = document.createElement('span');
        label.textContent = lang.toLowerCase();
        const badge = document.createElement('span');
        badge.className = 'n';
        badge.textContent = String(n);
        chip.append(label, badge);
        chipsHost.appendChild(chip);
        chips.push(chip);
    }

    let activeLang = '*';
    let query = '';

    function apply() {
        let shown = 0;
        for (const tile of tiles) {
            const matchesLang = activeLang === '*' || tile.dataset.lang === activeLang;
            const haystack = `${tile.dataset.repo} ${tile.dataset.lang} ${tile.textContent}`.toLowerCase();
            const matchesQuery = query === '' || query.split(/\s+/).every((word) => haystack.includes(word));
            const visible = matchesLang && matchesQuery;
            tile.dataset.hidden = visible ? '0' : '1';
            if (visible) shown += 1;
        }
        grid.dataset.empty = shown === 0 ? '1' : '0';
        emptyHost.hidden = shown !== 0;
        if (counterHost) counterHost.textContent = `${shown} / ${tiles.length} shown`;
    }

    for (const chip of chips) {
        chip.addEventListener('click', () => {
            activeLang = chip.dataset.lang;
            for (const other of chips) other.setAttribute('aria-pressed', String(other === chip));
            apply();
        });
    }

    searchHost.addEventListener('input', () => {
        query = searchHost.value.trim().toLowerCase();
        apply();
    });

    searchHost.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { searchHost.value = ''; query = ''; apply(); }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === '/' && document.activeElement !== searchHost) {
            e.preventDefault();
            searchHost.focus();
        }
    });

    apply();
}
