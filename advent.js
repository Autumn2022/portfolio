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

const questions = [
  {
    title: 'Как зовут оленя Санты\nс красным носом?',
    options: ['Комета', 'Рудольф', 'Купидон', 'Блиц'],
    answer: 'Рудольф',
    fact: 'В туманную ночь яркий нос\nРудольфа осветил путь саням Санты.',
    illustration: 'assets/advent/deer.webp'
  },
  {
    title: 'В костюме какого животного появился Росс, когда пытался устроить праздник для сына Бена?',
    clue: 'Сцена из сериала «Друзья». На диване сидят Супермен, Санта и Моника.',
    options: ['Санта-Клаус', 'Праздничный броненосец', 'Супермен', 'Розовый заяц'],
    answer: 'Праздничный броненосец',
    fact: 'Росс Геллер нарядился в костюм праздничного броненосца, чтобы познакомить своего сына Бена с еврейскими традициями Хануки.'
  },
  {
    title: 'В каком американском городе живёт семья Кевина в первом фильме «Один дома»?',
    clue: 'Кадр из фильма «Один дома».',
    options: ['Чикаго', 'Нью-Йорк', 'Лос-Анджелес', 'Бостон'],
    answer: 'Чикаго',
    fact: 'Семья Кевина Маккаллистера живёт в Чикаго — в северном пригороде этого города.'
  },
  {
    title: 'Из какого фильма кадр?',
    clue: 'Герой Николаса Кейджа в деловом пальто разговаривает с мужчиной в шапке на заснеженной улице.',
    options: ['Реальная любовь', 'Рождественская история', 'Семьянин', 'Отпуск по обмену'],
    answer: 'Семьянин',
    fact: 'Это рождественский фильм 2000 года с Николасом Кейджем в главной роли.',
    alt: 'Постер фильма «Семьянин».'
  },
  {
    title: 'Угадай мультик по эмодзи',
    emoji: '🥜 👑 🐭',
    options: ['Щелкунчик', 'Спящая красавица', 'Лебединое озеро', 'Золушка'],
    answer: 'Щелкунчик',
    fact: 'Это «Щелкунчик и мышиный король».'
  },
  {
    title: 'Как зовут пса Гринча?',
    options: ['Марли', 'Балто', 'Плуто', 'Макс'],
    answer: 'Макс',
    fact: 'Собаку Гринча зовут Макс. Он — верный друг главного героя.'
  },
  {
    title: 'Сколько потенциальных отцов появилось у Насти в фильме «Сирота казанская»?',
    clue: 'Настя и её жених из фильма «Сирота казанская».',
    options: ['2', '3', '4', 'Ни одного'],
    answer: '3',
    fact: 'В фильме «Сирота казанская» у Насти три потенциальных отца. Их роли сыграли Валентин Гафт, Лев Дуров и Олег Табаков.'
  }
];

const quiz = document.querySelector('.quiz');
const cards = document.querySelectorAll('.calendar button');
const title = quiz.querySelector('#quiz-title');
const clue = quiz.querySelector('.quiz-clue');
const question = quiz.querySelector('.quiz-question');
const options = quiz.querySelector('.quiz-options');
const feedback = quiz.querySelector('.quiz-feedback');
const result = quiz.querySelector('.quiz-result');
const restart = quiz.querySelector('.quiz-restart');
const successTitle = result.querySelector('#quiz-success');
const illustration = result.querySelector('img');
const gift = quiz.querySelector('.quiz-gift');
const giftTitle = gift.querySelector('#gift-title');
let checkTimer;
let thawFrame;
let giftPending = false;

function completedQuiz() {
  return Array.from(cards).every(card => card.classList.contains('frosted'));
}

const art = gift.querySelector('.gift-frame');
const ice = gift.querySelector('.gift-ice');
function prepareIce() {
  const ctx = ice.getContext('2d');
  if (!ctx) return;

  // Use the sides of the original frame for the background and the melting layer.
  ctx.drawImage(art, 49, 24, 104, 336, 0, 0, 200, 344);
  const blend = ctx.createLinearGradient(120, 0, 200, 0);
  blend.addColorStop(0, 'transparent');
  blend.addColorStop(1, 'black');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = blend;
  ctx.fillRect(120, 0, 80, 344);
  ctx.globalCompositeOperation = 'destination-over';
  ctx.drawImage(art, 351, 64, 104, 296, 120, 0, 200, 344);
}
if (art.naturalWidth) prepareIce();
else art.addEventListener('load', prepareIce, { once: true });

function thawGift() {
  if (!art.naturalWidth || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const screen = gift.querySelector('.gift-frost').getContext('2d');
  if (!screen) return;
  // Distance from the centre of the gift, with uneven edges like melting frost.
  const mask = screen.createImageData(ice.width, ice.height);
  const distance = new Float32Array(ice.width * ice.height);
  for (let y = 0; y < ice.height; y++) {
    for (let x = 0; x < ice.width; x++) {
      const ripple = 4 * Math.sin(y / 15 + Math.sin(x / 11)) + 3 * Math.cos(x / 9 - y / 23)
        + 1.8 * Math.sin(x / 4 + y / 5) + 1.3 * Math.cos(y / 2 - x / 3);
      distance[y * ice.width + x] = Math.hypot(x - 160, (y - 192) * .86) + ripple;
    }
  }
  const start = performance.now() + 160;
  screen.globalCompositeOperation = 'source-in';
  function melt(now) {
    const t = Math.max(0, (now - start) / 1640);
    if (t >= 1) {
      gift.classList.remove('thawing');
      return;
    }
    const radius = 196 * t * (.8 + .2 * t) - 12;
    for (let i = 0; i < distance.length; i++) {
      const edge = Math.min(1, Math.max(0, (distance[i] - radius + 12) / 24));
      mask.data[i * 4 + 3] = 255 * edge * edge * (3 - 2 * edge);
    }
    screen.putImageData(mask, 0, 0);
    screen.drawImage(ice, 0, 0);
    thawFrame = requestAnimationFrame(melt);
  }
  melt(start);
  gift.classList.add('thawing');
}

function showGift() {
  giftPending = false;
  quiz.dataset.state = 'gift';
  question.hidden = true;
  gift.hidden = false;
  quiz.setAttribute('aria-labelledby', giftTitle.id);
  if (!quiz.open) quiz.showModal();
  quiz.scrollTop = 0;
  giftTitle.focus({ preventScroll: true });
  thawGift();
}

function showQuizResult() {
  quiz.dataset.state = 'success';
  question.hidden = true;
  result.hidden = false;
  restart.hidden = !completedQuiz();
  quiz.setAttribute('aria-labelledby', successTitle.id);
  if (!quiz.open) quiz.showModal();
  quiz.scrollTop = 0;
  successTitle.focus({ preventScroll: true });
}

function chooseOption(button, correct) {
  if (checkTimer) return;
  options.querySelector('.wrong')?.classList.remove('wrong');
  feedback.textContent = '';
  if (!correct) {
    button.classList.add('wrong');
    feedback.textContent = button.textContent + ' — неверно. Попробуй другой вариант.';
    return;
  }

  button.classList.add('correct');
  const card = cards[quiz.dataset.day - 1];
  card.classList.add('frosted');
  card.setAttribute('aria-description', 'На этот вопрос уже дан верный ответ');
  // Only a new correct answer can trigger the gift.
  giftPending = completedQuiz();
  checkTimer = setTimeout(() => {
    checkTimer = null;
    if (!quiz.open) return;
    if (giftPending) showGift();
    else showQuizResult();
  }, giftPending ? 440 : 800);
}

function openQuiz(index) {
  // The user may have closed the last question while the check mark was visible.
  if (giftPending) return showGift();
  const item = questions[index];
  const day = index + 1;
  quiz.dataset.day = day;
  illustration.src = item.illustration || 'assets/advent/quiz/a' + day + '.webp';
  illustration.alt = item.alt || '';
  result.querySelector('#quiz-fact').textContent = item.fact;
  if (cards[index].classList.contains('frosted')) {
    showQuizResult();
    return;
  }

  quiz.dataset.state = 'question';
  question.hidden = false;
  result.hidden = true;
  feedback.textContent = '';
  quiz.setAttribute('aria-labelledby', title.id);
  title.textContent = item.title;
  if (item.emoji) {
    const emoji = document.createElement('span');
    emoji.textContent = item.emoji;
    title.append(emoji);
  }
  clue.hidden = !item.clue;
  if (item.clue) {
    const picture = clue.querySelector('img');
    picture.src = 'assets/advent/quiz/q' + day + '.webp';
    picture.alt = item.clue;
  }
  options.replaceChildren(...item.options.map(option => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = option;
    button.addEventListener('click', () => chooseOption(button, option === item.answer));
    return button;
  }));
  quiz.showModal();
  quiz.scrollTop = 0;
}

cards.forEach((card, index) => {
  card.addEventListener('click', () => openQuiz(index));
});
restart.addEventListener('click', () => {
  cards.forEach(card => {
    card.classList.remove('frosted');
    card.removeAttribute('aria-description');
  });
  quiz.close();
});
quiz.addEventListener('click', event => {
  if (event.target === quiz || event.target.matches('.quiz-close, .quiz-return')) quiz.close();
});
quiz.addEventListener('close', () => {
  clearTimeout(checkTimer);
  checkTimer = null;
  cancelAnimationFrame(thawFrame);
  gift.classList.remove('thawing');
  gift.hidden = true;
});
