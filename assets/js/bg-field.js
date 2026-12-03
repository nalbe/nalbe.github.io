/* Animated constellation field behind the page. The motion lives in
   field-physics.js; this module only owns the canvas, the palette and
   the pointer plumbing. */

import { FIELD, createNode, stepField } from './field-physics.js';

const MAX_DPR = 2;
const LINK_DIST = 132;
const POINTER_LINK_DIST = 190;
const LED_TIME_SCALE = 1.5;

function rgba(color, alpha) {
    let hex = color.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map((ch) => ch + ch).join('');
    const int = parseInt(hex.slice(0, 6), 16);
    return `rgba(${(int >> 16) & 255}, ${(int >> 8) & 255}, ${int & 255}, ${alpha})`;
}

function palette() {
    const css = getComputedStyle(document.documentElement);
    const pick = (name) => css.getPropertyValue(name).trim() || '#ffffff';
    return {
        c1: pick('--c1'),
        c2: pick('--c2'),
        c5: pick('--c5'),
        paper: document.documentElement.dataset.theme === 'paper',
    };
}

function nodeCount() {
    const area = window.innerWidth * window.innerHeight;
    return Math.max(30, Math.min(120, Math.round(area / 17000)));
}

export function initField(canvas) {
    const ctx = canvas.getContext('2d', { alpha: true });
    const pointer = { x: -1e4, y: -1e4, on: false };
    let colors = palette();
    let view = { width: 0, height: 0, dpr: 1 };
    let nodes = [];
    let frame = 0;
    let running = true;
    let lastTime = 0;

    function world() {
        return { x: pointer.x, y: pointer.y, on: pointer.on, width: view.width, height: view.height };
    }

    function paintNodeColor(node) {
        const mix = [colors.c1, colors.c2, colors.c5];
        node.color = mix[Math.floor(Math.random() * mix.length)];
    }

    function rebuild() {
        view.dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
        view.width = window.innerWidth;
        view.height = window.innerHeight;
        canvas.width = Math.round(view.width * view.dpr);
        canvas.height = Math.round(view.height * view.dpr);
        canvas.style.width = view.width + 'px';
        canvas.style.height = view.height + 'px';
        ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
        nodes = Array.from({ length: nodeCount() }, () => {
            const node = createNode(view.width, view.height);
            paintNodeColor(node);
            return node;
        });
    }

    function draw() {
        const led = document.documentElement.classList.contains('led-mode');
        ctx.clearRect(0, 0, view.width, view.height);
        ctx.globalCompositeOperation = colors.paper ? 'source-over' : 'lighter';

        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];

            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const d = Math.hypot(dx, dy);
                if (d > LINK_DIST) continue;
                const alpha = (1 - d / LINK_DIST) * (colors.paper ? .18 : .32);
                ctx.strokeStyle = led ? `hsla(${(frame * 3 + i * 9) % 360}, 90%, 62%, ${alpha})` : rgba(a.color, alpha);
                ctx.lineWidth = led ? 1.1 : .7;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            }

            if (pointer.on) {
                const dp = Math.hypot(pointer.x - a.x, pointer.y - a.y);
                if (dp < POINTER_LINK_DIST) {
                    const alpha = (1 - dp / POINTER_LINK_DIST) * (colors.paper ? .28 : .5);
                    ctx.strokeStyle = rgba(colors.c2, alpha);
                    ctx.lineWidth = .9;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(pointer.x, pointer.y);
                    ctx.stroke();
                }
            }

            ctx.fillStyle = led ? `hsl(${(frame * 3 + i * 14) % 360}, 92%, 64%)` : a.color;
            ctx.globalAlpha = colors.paper ? .5 : .8;
            ctx.beginPath();
            ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }

        frame += 1;
    }

    function loop(now) {
        if (!running) return;
        const dt = lastTime ? (now - lastTime) / 1000 : FIELD.step;
        lastTime = now;
        const led = document.documentElement.classList.contains('led-mode');
        stepField(nodes, dt * (led ? LED_TIME_SCALE : 1), world());
        draw();
        requestAnimationFrame(loop);
    }

    window.addEventListener('resize', rebuild);
    document.addEventListener('themechange', () => {
        colors = palette();
        for (const node of nodes) paintNodeColor(node);
    });
    window.addEventListener('pointermove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.on = true;
    }, { passive: true });
    window.addEventListener('pointerleave', () => { pointer.on = false; });
    window.addEventListener('pointerup', (e) => {
        if (e.pointerType !== 'mouse') pointer.on = false;
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
        running = !document.hidden;
        if (running) {
            lastTime = 0;
            requestAnimationFrame(loop);
        }
    });

    rebuild();
    requestAnimationFrame(loop);
}
