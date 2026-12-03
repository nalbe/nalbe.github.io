/* Hero text: character-scramble reveal for the title, typewriter
   rotation for the tagline word. */

const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ#$%&*/<>+-_{}[]|';

export function scrambleTitle(el) {
    const target = el.dataset.scramble || el.textContent.trim();
    const chars = target.split('');
    const lockAt = chars.map((_, i) => 120 + i * 70 + Math.random() * 160);
    const end = Math.max(...lockAt) + 120;
    const start = performance.now();

    function frame(now) {
        const elapsed = now - start;
        if (elapsed >= end) {
            el.textContent = target;
            return;
        }
        el.textContent = chars.map((ch, i) => (ch === ' ' || elapsed >= lockAt[i]) ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]).join('');
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

export function initRotator(el) {
    const words = (el.dataset.words || '').split('|').filter(Boolean);
    if (words.length === 0) return;
    let index = 0;
    let pos = words[0].length;
    let deleting = false;
    el.textContent = words[0];

    function tick() {
        const word = words[index];
        if (!deleting) {
            pos += 1;
            if (pos >= word.length) {
                pos = word.length;
                deleting = true;
                el.textContent = word;
                setTimeout(tick, 2100);
                return;
            }
        } else {
            pos -= 1;
            if (pos <= 0) {
                deleting = false;
                index = (index + 1) % words.length;
                el.textContent = '';
                setTimeout(tick, 260);
                return;
            }
        }
        el.textContent = word.slice(0, pos);
        setTimeout(tick, deleting ? 42 : 78);
    }
    setTimeout(tick, 2100);
}
