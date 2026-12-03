/* Easter egg: type "led" (or the konami code) anywhere on the page to
   engage the AW2033-style RGB chase: hue-cycling canvas, headline and
   ticker. Toggles back off with the same input. */

import { showToast } from './toast.js';

const LED_SEQ = ['l', 'e', 'd'];
const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];

function toggleLed(on) {
    const active = on ?? !document.documentElement.classList.contains('led-mode');
    document.documentElement.classList.toggle('led-mode', active);
    return active;
}

export function initLedEasterEgg() {
    let typed = [];
    let konami = [];
    document.addEventListener('keydown', (e) => {
        if (e.target instanceof HTMLElement && /^(input|textarea|select)$/i.test(e.target.tagName)) return;
        const key = e.key.toLowerCase();

        typed = typed.concat(key);
        if (typed.length > LED_SEQ.length) typed = typed.slice(-LED_SEQ.length);
        const matched = typed.length === LED_SEQ.length && LED_SEQ.every((k, i) => typed[i] === k);
        if (matched) {
            typed = [];
            showToast(document.documentElement.classList.contains('led-mode')
                ? 'aw2033 pattern engine: off'
                : 'aw2033 pattern engine: on - rgb chase engaged');
            toggleLed();
            return;
        }

        konami = konami.concat(key);
        konami = konami.slice(-KONAMI.length);
        if (KONAMI.every((k, i) => konami[i] === k)) {
            konami = [];
            toggleLed(true);
            showToast('konami accepted - led mode on');
        }
    });
}
