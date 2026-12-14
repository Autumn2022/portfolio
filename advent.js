const days = document.querySelectorAll('.calendar button');
for (const day of days) {
  day.addEventListener('click', event => {
    if (event.pointerType === 'mouse' && matchMedia('(hover:hover)').matches) return;
    const open = day.getAttribute('aria-pressed') === 'false';
    for (const card of days) card.setAttribute('aria-pressed', String(open && card === day));
  });
}

const scene = document.querySelector('.scene');

// Bulb centres and cord attachment points in the 1920 × 640 garland artwork.
const bulbs = [
  [56, 264, 77, 206], [175, 329, 195, 270], [312, 368, 329, 308],
  [452, 404, 465, 340], [594, 423, 603, 360], [742, 437, 743, 371],
  [895, 435, 890, 369], [1038, 423, 1030, 358], [1179, 400, 1167, 338],
  [1323, 373, 1307, 311], [1463, 333, 1445, 273], [1596, 288, 1575, 230],
  [1723, 237, 1701, 182], [1852, 169, 1820, 117]
];

function animateGarland(garland, side) {
  const wire = garland.querySelector('img');
  const holes = [];
  // Keep the wire fixed. Each moving layer samples only its own 120 × 120 patch.
  bulbs.forEach(([x, y, pinX, pinY], i) => {
    const bulb = document.createElement('span');
    const phase = i + side * 7;
    const style = bulb.style;
    style.left = (x - 60) / 1920 * 100 + '%';
    style.top = (y - 60) / 640 * 100 + '%';
    style.backgroundImage = 'url("' + wire.src + '")';
    style.backgroundPosition = (x - 60) / 1800 * 100 + '% ' + (y - 60) / 520 * 100 + '%';
    style.transformOrigin = (60 + pinX - x) / 120 * 100 + '% ' + (60 + pinY - y) / 120 * 100 + '%';
    style.setProperty('--phase', -phase * 0.41 + 's');
    style.setProperty('--period', 2.6 + (phase % 4) * 0.23 + 's');
    holes.push(`radial-gradient(ellipse 2.4% 8% at ${x / 19.2}% ${y / 6.4}%, transparent 78%, black 100%)`);
    garland.append(bulb);
  });
  wire.style.setProperty('--holes', holes.join(','));
}

if (CSS.supports('mask-composite', 'intersect')) {
  scene.querySelectorAll('.garland').forEach(animateGarland);
}

scene.querySelector('button').addEventListener('click', () => {
  scene.classList.add('done');
  const delay = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1550;
  setTimeout(() => {
    scene.querySelector('.message').classList.add('complete');
  }, delay);
});
if (location.protocol === 'file:') document.documentElement.classList.add('local');
