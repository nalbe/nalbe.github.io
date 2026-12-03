/* Pointer layer: soft spotlight that trails the cursor. */

export function initSpotlight(spot) {
    let raf = 0;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;

    function move(e) {
        tx = e.clientX;
        ty = e.clientY;
        spot.dataset.on = '1';
        if (!raf) raf = requestAnimationFrame(follow);
    }

    function follow() {
        x += (tx - x) * 0.12;
        y += (ty - y) * 0.12;
        spot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        raf = Math.abs(tx - x) > .4 || Math.abs(ty - y) > .4 ? requestAnimationFrame(follow) : 0;
    }

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerleave', () => { spot.dataset.on = '0'; });
}
