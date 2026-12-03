/* Free fall of the background field in the potential of the pointer.

   Nothing is steered: the only force is gravity, and every node is a
   small body falling towards a soft massive point it deliberately
   misses. A body that misses comes back out on the other side and the
   closed path it traces is an ellipse (a wide, precessing one, because
   the potential is softened rather than pure 1/r); a body fast enough
   to outrun the pull swings past once and leaves on a hyperbola.
   Speeds are high only near perigee and low at apogee, which is what
   makes it read as gravity instead of as a carousel.

   The softened Newtonian potential - GM / sqrt(d^2 + eps^2) - has no
   singularity, so no repulsive core is needed and nothing has to be
   pushed away from the cursor. The force is not switched off at some
   radius either, it just falls off with distance.

   Gravity itself is conservative, so the field cannot decay or blow up
   on its own. The one thing that does change the population is the
   pointer: dragging the attractor through the swarm hands bodies
   gravitational assists, and repeated assists heat the tail of the
   velocity distribution until those bodies are simply escaping. They
   are recycled - taken back into the cold population at the edge of the
   field - so the field keeps a mix of bound ellipses and fly-bys
   instead of boiling away. */

export const FIELD = {
    gravity: 7.5e5,
    softening: 45,
    speedMin: 26,
    speedMax: 70,
    recycleSpeed: 200,
    step: 1 / 120,
    maxFrame: 1 / 20,
};

const EDGE_INWARD = [0, Math.PI, Math.PI / 2, -Math.PI / 2];

export function createNode(width, height) {
    const angle = Math.random() * Math.PI * 2;
    const speed = birthSpeed();
    return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: .6 + Math.random() * 1.9,
        color: '',
    };
}

function birthSpeed() {
    return FIELD.speedMin + Math.random() * (FIELD.speedMax - FIELD.speedMin);
}

function recycle(node, world) {
    const edge = Math.floor(Math.random() * EDGE_INWARD.length);
    if (edge === 0) node.x = 0;
    if (edge === 1) node.x = world.width;
    if (edge === 2) node.y = 0;
    if (edge === 3) node.y = world.height;
    if (edge < 2) node.y = Math.random() * world.height;
    else node.x = Math.random() * world.width;

    const angle = EDGE_INWARD[edge] + (Math.random() - .5) * 1.2;
    const speed = birthSpeed();
    node.vx = Math.cos(angle) * speed;
    node.vy = Math.sin(angle) * speed;
}

export function stepField(nodes, frameDt, world) {
    let remaining = Math.min(FIELD.maxFrame, Math.max(0, frameDt));
    while (remaining > 0) {
        const dt = Math.min(FIELD.step, remaining);
        integrate(nodes, dt, world);
        remaining -= dt;
    }
}

function integrate(nodes, dt, world) {
    const eps2 = FIELD.softening * FIELD.softening;
    for (const n of nodes) {
        if (world.on) {
            /* Softened Newtonian attraction (Plummer): GM*d/(d^2+eps^2)^1.5
               is exactly inverse-square outside the softening radius and
               harmonic inside it, which is what gravity does inside a
               diffuse body. */
            const dx = world.x - n.x;
            const dy = world.y - n.y;
            const k = FIELD.gravity / Math.pow(dx * dx + dy * dy + eps2, 1.5);
            n.vx += k * dx * dt;
            n.vy += k * dy * dt;
        }

        if (Math.hypot(n.vx, n.vy) > FIELD.recycleSpeed) recycle(n, world);

        n.x += n.vx * dt;
        n.y += n.vy * dt;

        if (n.x < -24) n.x += world.width + 48;
        if (n.x > world.width + 24) n.x -= world.width + 48;
        if (n.y < -24) n.y += world.height + 48;
        if (n.y > world.height + 24) n.y -= world.height + 48;
    }
}
