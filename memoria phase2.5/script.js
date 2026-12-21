
'use strict';

/* MÉMORIA — PHASE 2
   Configuration du plateau + retournement des cartes
   et association des paires.
*/

const THEMES = {
  cosmos: {
    title: 'Constellations',
    subtitle: 'Univers cosmique',
    emblem: '🪐',
    cards: [
      ['🪐','Saturne','#cf9bf7'],['🌙','Lune','#ffe6a2'],
      ['☀️','Soleil','#ffbe60'],['🌍','Terre','#65c5ff'],
      ['☄️','Comète','#ff918c'],['⭐','Étoile','#f4d978'],
      ['🚀','Fusée','#ef9cff'],['🛸','OVNI','#69ffda'],
      ['🌌','Galaxie','#a794ff'],['🔭','Télescope','#a2ddf6'],
      ['🛰️','Satellite','#8ebaff'],['👩‍🚀','Astronaute','#e1d6ff']
    ]
  },

  forest: {
    title: 'Forêt enchantée',
    subtitle: 'Univers magique',
    emblem: '🍄',
    cards: [
      ['🍄','Champignon','#ed8e81'],['🦋','Papillon','#8cbbff'],
      ['🦉','Hibou','#e7c594'],['🍀','Trèfle','#86dc8a'],
      ['🦊','Renard','#ffb66d'],['🌸','Fleur','#fbaae7'],
      ['🔮','Cristal','#b3a4ff'],['🦌','Cerf','#edc087'],
      ['🍓','Fraise','#ff8a98'],['🐿️','Écureuil','#ec9e68'],
      ['🌿','Fougère','#a9e799'],['🧚','Fée','#f9d1ff']
    ]
  },

  ocean: {
    title: 'Abysses',
    subtitle: 'Univers sous-marin',
    emblem: '🪼',
    cards: [
      ['🪼','Méduse','#c9b1ff'],['🐠','Poisson','#ffcb79'],
      ['🐙','Pieuvre','#ff9ec1'],['🐚','Coquillage','#fbdcae'],
      ['🐬','Dauphin','#83dfff'],['🦀','Crabe','#ff8a78'],
      ['🐢','Tortue','#8ce5ab'],['💎','Diamant','#a6e8ff'],
      ['🦈','Requin','#abc5ec'],['🪸','Corail','#fc9ba3'],
      ['🐡','Fugu','#e9dd99'],['🐋','Baleine','#94c4ff']
    ]
  }
};

const LEVELS = {
  easy: {
    label: 'Facile',
    pairs: 6,
    cols: 4,
    preview: 30
  },
  normal: {
    label: 'Difficile',
    pairs: 8,
    cols: 4,
    preview: 22
  },
  hard: {
    label: 'Très difficile',
    pairs: 12,
    cols: 6,
    preview: 16
  }
};

const $ = id => document.getElementById(id);

const board = $('board');

let theme = 'cosmos';
let difficulty = 'easy';
let deck = [];

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let matchedPairs = 0;

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }

  return items;
}

function updateWorld() {
  const world = THEMES[theme];
  const level = LEVELS[difficulty];

  document.body.dataset.theme = theme;

  $('worldTitle').textContent = world.title;
  $('worldSubtitle').textContent = world.subtitle;
  $('worldEmblem').textContent = world.emblem;
  $('menuEmblem').textContent = world.emblem;

  $('menuSummary').textContent =
    world.title + ' · ' + level.label;

  $('menuInfo').textContent =
    level.pairs + ' paires · ' +
    level.preview + ' secondes d’observation';

  $('sessionWorld').textContent = world.title;
  $('sessionLevel').textContent = level.label;
  $('sessionCards').textContent = level.pairs * 2;
  $('sessionDuration').textContent = level.preview + ' s';

  $('total').textContent = '/' + level.pairs;

  document.querySelectorAll('[data-world]').forEach(button => {
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.world === theme)
    );
  });

  document.querySelectorAll('[data-level]').forEach(button => {
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.level === difficulty)
    );
  });
}

function createCard(card, index) {
  const button = document.createElement('button');

  button.className = 'memory';
  button.type = 'button';
  button.disabled = false;

  button.dataset.index = index;

  button.style.setProperty('--index', index);
  button.style.setProperty('--ink', card.item[2]);

  button.setAttribute(
    'aria-label',
    'Carte ' + (index + 1) + ' face cachée'
  );

  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-disabled', 'false');

  button.innerHTML = `
    <span class="card-inner">

      <span class="face back" aria-hidden="true">
        <span class="corner tl">✧</span>
        <span class="emblem"><b>✦</b></span>
        <span class="corner br">✧</span>
      </span>

      <span class="face front" aria-hidden="true">
        <span class="thing">${card.item[0]}</span>
        <span class="name">${card.item[1]}</span>
        <span class="match-badge">✓</span>
      </span>

    </span>
  `;

  card.el = button;

  button.addEventListener('click', () => {
    flipCard(card, button);
  });

  return button;
}

function configureBoard() {
  const level = LEVELS[difficulty];

  const selectedCards = shuffle([
    ...THEMES[theme].cards
  ]).slice(0, level.pairs);

  deck = shuffle(
    selectedCards.flatMap((item, id) => [
      { id, item, matched: false },
      { id, item, matched: false }
    ])
  );

  board.innerHTML = '';

  board.style.setProperty('--cols', level.cols);
  board.dataset.difficulty = difficulty;

  firstCard = null;
  secondCard = null;
  lockBoard = false;
  matchedPairs = 0;

  deck.forEach((card, index) => {
    board.appendChild(createCard(card, index));
  });

  $('moves').textContent = '0';
  $('pairs').textContent = '0';
  $('score').textContent = '0';
  $('timer').textContent = '00:00';

  $('combo').textContent = 'Série : 0';

  $('progressBar').style.width = '0%';

  $('progress').hidden = false;
  $('previewProgress').hidden = true;

  $('phaseLabel').textContent = 'Paires à retrouver';
  $('phaseValue').textContent = '0/' + level.pairs;

  $('instruction').textContent =
    'Retourne deux cartes et retrouve les symboles identiques.';

  $('status').className = 'status good';
  $('message').textContent = 'À toi de jouer !';

  $('progress').setAttribute(
    'aria-valuemax',
    level.pairs
  );

  $('progress').setAttribute('aria-valuenow', '0');
}

function flipCard(card, button) {

  // Empêche de cliquer pendant la vérification.
  if (lockBoard) return;

  // Empêche de retourner une paire déjà trouvée.
  if (card.matched) return;

  // Empêche de cliquer deux fois sur la même carte.
  if (button.classList.contains('revealed')) return;

  // Retourne la carte.
  button.classList.add('revealed');

  button.setAttribute('aria-pressed', 'true');

  button.setAttribute(
    'aria-label',
    'Carte révélée : ' + card.item[1]
  );

  // Première carte sélectionnée.
  if (!firstCard) {

    firstCard = {
      card,
      button
    };

    $('message').textContent =
      'Choisis une deuxième carte.';

    $('status').className = 'status good';

    return;
  }

  // Deuxième carte sélectionnée.
  secondCard = {
    card,
    button
  };

  lockBoard = true;

  checkMatch();
}

function checkMatch() {

  const isMatch =
    firstCard.card.id === secondCard.card.id;

  if (isMatch) {

    // Les cartes correspondent.
    firstCard.card.matched = true;
    secondCard.card.matched = true;

    firstCard.button.classList.add('matched');
    secondCard.button.classList.add('matched');

    firstCard.button.disabled = true;
    secondCard.button.disabled = true;

    firstCard.button.setAttribute(
      'aria-label',
      'Paire trouvée : ' + firstCard.card.item[1]
    );

    secondCard.button.setAttribute(
      'aria-label',
      'Paire trouvée : ' + secondCard.card.item[1]
    );

    matchedPairs++;

    $('pairs').textContent = String(matchedPairs);

    const totalPairs = LEVELS[difficulty].pairs;

    $('phaseValue').textContent =
      matchedPairs + '/' + totalPairs;

    const percentage =
      (matchedPairs / totalPairs) * 100;

    $('progressBar').style.width =
      percentage + '%';

    $('progress').setAttribute(
      'aria-valuenow',
      String(matchedPairs)
    );

    $('instruction').textContent =
      'Bravo ! Cette paire reste visible.';

    $('message').textContent =
      'Paire trouvée !';

    $('status').className = 'status good';

    resetTurn();

    // Vérifie si toutes les paires sont trouvées.
    if (matchedPairs === totalPairs) {

      $('message').textContent =
        'Toutes les paires sont trouvées !';

      $('instruction').textContent =
        'Félicitations, tu as terminé le plateau.';

      $('status').className = 'status good';
    }

  } else {

    // Les cartes ne correspondent pas.
    $('message').textContent =
      'Ce n’est pas une paire. Réessaie !';

    $('instruction').textContent =
      'Les deux cartes vont se retourner.';

    $('status').className = 'status';

    firstCard.button.classList.add('wrong');
    secondCard.button.classList.add('wrong');

    // Attend avant de cacher les cartes.
    window.setTimeout(() => {

      [firstCard, secondCard].forEach(entry => {

        entry.button.classList.remove(
          'revealed',
          'wrong'
        );

        entry.button.setAttribute(
          'aria-pressed',
          'false'
        );

        entry.button.setAttribute(
          'aria-label',
          'Carte face cachée'
        );

      });

      $('message').textContent =
        'À toi de jouer !';

      $('instruction').textContent =
        'Retourne deux cartes et retrouve les symboles identiques.';

      $('status').className = 'status good';

      resetTurn();

    }, 950);
  }
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function startPhaseTwo() {

  $('menuScreen').hidden = true;
  $('gameScreen').hidden = false;

  $('homeButton').hidden = false;
  $('quickRestart').hidden = false;

  updateWorld();
  configureBoard();

  $('gameTitle').focus();

  window.scrollTo({
    top: 0,
    behavior: 'instant'
  });
}

function showMenu() {

  $('menuScreen').hidden = false;
  $('gameScreen').hidden = true;

  $('homeButton').hidden = true;
  $('quickRestart').hidden = true;

  updateWorld();

  window.scrollTo({
    top: 0,
    behavior: 'instant'
  });
}

document.querySelectorAll('[data-world]').forEach(button => {

  button.addEventListener('click', () => {

    theme = button.dataset.world;

    updateWorld();
  });

});

document.querySelectorAll('[data-level]').forEach(button => {

  button.addEventListener('click', () => {

    difficulty = button.dataset.level;

    updateWorld();
  });

});

$('startGame').addEventListener(
  'click',
  startPhaseTwo
);

$('restart').addEventListener(
  'click',
  configureBoard
);

$('quickRestart').addEventListener(
  'click',
  configureBoard
);

$('backMenu').addEventListener(
  'click',
  showMenu
);

$('homeButton').addEventListener(
  'click',
  showMenu
);

// Décor animé : particules.
const canvas = $('sky');
const context = canvas.getContext('2d');

let width = 0;
let height = 0;
let particles = [];
let animationFrame = 0;
let lastFrame = 0;

function resizeScene() {

  width = innerWidth;
  height = innerHeight;

  const ratio = Math.min(
    devicePixelRatio || 1,
    2
  );

  canvas.width = width * ratio;
  canvas.height = height * ratio;

  context.setTransform(
    ratio,
    0,
    0,
    ratio,
    0,
    0
  );

  particles = Array.from(
    {
      length: Math.min(
        120,
        Math.round(width * height / 9500) + 25
      )
    },
    () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: .5 + Math.random() * 1.7,
      phase: Math.random() * 6.28,
      speed: .15 + Math.random() * .4
    })
  );
}

function drawScene(time) {

  const delta = Math.min(
    (time - lastFrame || 16) / 16.67,
    2
  );

  lastFrame = time;

  context.clearRect(
    0,
    0,
    width,
    height
  );

  const mode = document.body.dataset.theme;

  particles.forEach(particle => {

    particle.y -=
      particle.speed *
      delta *
      (
        mode === 'ocean'
          ? 1.1
          : mode === 'forest'
            ? .55
            : .15
      );

    particle.x +=
      Math.sin(time * .0008 + particle.phase) *
      delta *
      (mode === 'forest' ? .45 : .09);

    if (particle.y < -10) {

      particle.y = height + 10;
      particle.x = Math.random() * width;
    }

    const alpha =
      .22 +
      .34 *
      (
        .5 +
        .5 * Math.sin(time * .0017 + particle.phase)
      );

    context.beginPath();

    if (mode === 'ocean') {

      context.strokeStyle =
        `rgba(124,225,255,${alpha * .65})`;

      context.lineWidth = .7;

      context.arc(
        particle.x,
        particle.y,
        particle.r * 2.25,
        0,
        Math.PI * 2
      );

      context.stroke();

    } else {

      context.fillStyle =
        mode === 'forest'
          ? `rgba(213,255,161,${alpha})`
          : `rgba(219,210,255,${alpha})`;

      context.shadowBlur =
        mode === 'forest'
          ? 10
          : particle.r > 1.6
            ? 7
            : 0;

      context.shadowColor =
        mode === 'forest'
          ? '#b4ff82'
          : '#a78cff';

      context.arc(
        particle.x,
        particle.y,
        particle.r,
        0,
        Math.PI * 2
      );

      context.fill();

      context.shadowBlur = 0;
    }

  });

  if (
    !window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
  ) {

    animationFrame =
      requestAnimationFrame(drawScene);
  }
}

resizeScene();

animationFrame =
  requestAnimationFrame(drawScene);

addEventListener('resize', () => {

  resizeScene();

  if (
    window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
  ) {

    drawScene(performance.now());
  }

});

$('help').addEventListener('click', () => {
  $('rules').showModal();
});

$('closeRules').addEventListener('click', () => {
  $('rules').close();
});

$('sound').addEventListener('click', () => {

  const button = $('sound');

  const enabled =
    button.getAttribute('aria-pressed') !== 'true';

  button.setAttribute(
    'aria-pressed',
    String(enabled)
  );

  $('soundIcon').textContent =
    enabled ? '♫' : '♪';

  $('soundLabel').textContent =
    enabled ? 'Son : on' : 'Son : off';
});

updateWorld();
showMenu();
