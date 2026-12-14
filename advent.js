const days = document.querySelectorAll('.calendar button');
for (const day of days) {
  day.addEventListener('click', event => {
    if (event.pointerType === 'mouse' && matchMedia('(hover:hover)').matches) return;
    const open = day.getAttribute('aria-pressed') === 'false';
    for (const card of days) card.setAttribute('aria-pressed', String(open && card === day));
  });
}

const scene = document.querySelector('.scene');
scene.querySelector('button').addEventListener('click', () => {
  scene.classList.add('done');
  const delay = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1550;
  setTimeout(() => {
    scene.querySelector('p').textContent = 'Счастливого Нового года, дорогой друг! Удачи, счастья и любви';
  }, delay);
});
if (location.protocol === 'file:') document.documentElement.classList.add('local');
