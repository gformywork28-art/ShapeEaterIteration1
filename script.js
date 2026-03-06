const shapeItems = document.querySelectorAll('.shape-item');
const dropzone = document.getElementById('mouth-dropzone');
const mouth = document.getElementById('mouth');
const character = document.getElementById('character');
const speechBubble = document.getElementById('speech-bubble');
const statusPill = document.getElementById('status-pill');

const SHAPE_OPTIONS = [
  { shape: 'circle', label: 'Circle' },
  { shape: 'square', label: 'Square' },
  { shape: 'triangle', label: 'Triangle' },
  { shape: 'diamond', label: 'Diamond' },
  { shape: 'hexagon', label: 'Hexagon' },
];

const dropEvents = ['dragenter', 'dragover'];
const clearEvents = ['dragleave', 'dragend', 'drop'];

shapeItems.forEach((item) => {
  item.addEventListener('dragstart', (event) => {
    const payload = {
      shape: item.dataset.shape,
      color: item.dataset.color,
      label: item.dataset.label,
    };

    event.dataTransfer.effectAllowed = 'copy';
    event.dataTransfer.setData('text/plain', JSON.stringify(payload));
    item.classList.add('is-dragging');
    statusPill.textContent = `Dragging ${payload.label}...`;
  });

  item.addEventListener('dragend', () => {
    item.classList.remove('is-dragging');
    character.classList.remove('is-targeted');
    if (!character.classList.contains('is-eating')) {
      statusPill.textContent = 'Waiting for a snack...';
    }
  });
});

dropEvents.forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    character.classList.add('is-targeted');
    statusPill.textContent = 'Drop it into the mouth!';
  });
});

clearEvents.forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    if (eventName !== 'dragend') {
      event.preventDefault();
    }
    if (eventName === 'dragleave' && dropzone.contains(event.relatedTarget)) {
      return;
    }
    character.classList.remove('is-targeted');
  });
});

dropzone.addEventListener('drop', (event) => {
  event.preventDefault();
  character.classList.remove('is-targeted');

  const raw = event.dataTransfer.getData('text/plain');
  if (!raw) {
    return;
  }

  const payload = JSON.parse(raw);
  feedCharacter(payload);
  window.setTimeout(randomizeShapePalette, 220);
});

function feedCharacter({ shape, color, label }) {
  const snack = document.createElement('div');
  snack.className = `eaten-shape shape--${shape}`;
  snack.style.setProperty('--shape-color', color);
  snack.setAttribute('aria-hidden', 'true');
  character.appendChild(snack);

  character.classList.add('is-eating');
  createMouthCrumbs(shape, color);
  mouth.animate(
    [
      { offset: 0, transform: 'translateX(-18%) rotate(-6deg) scale(1)' },
      { offset: 0.5, transform: 'translateX(-18%) rotate(-8deg) scale(1.08)' },
      { offset: 1, transform: 'translateX(-18%) rotate(-6deg) scale(1)' },
    ],
    { duration: 720, easing: 'ease-in-out' }
  );

  statusPill.textContent = `${label} eaten. Yum!`;

  window.setTimeout(() => {
    character.classList.remove('is-eating');
    statusPill.textContent = 'Waiting for a snack...';
  }, 1400);

  snack.addEventListener('animationend', () => {
    snack.remove();
  });
}

function createMouthCrumbs(shape, color) {
  const crumbCount = 18;

  for (let index = 0; index < crumbCount; index += 1) {
    const direction = Math.random() > 0.5 ? 1 : -1;
    const burstX = direction * (52 + Math.random() * 120);
    const burstY = -(46 + Math.random() * 92);
    const endX = burstX + direction * (24 + Math.random() * 92);
    const endY = 78 + Math.random() * 138;
    const crumb = document.createElement('div');
    crumb.className = `shape-crumb shape--${shape}`;
    crumb.style.setProperty('--shape-color', color);
    crumb.style.setProperty('--crumb-size', `${10 + Math.random() * 16}px`);
    crumb.style.setProperty('--crumb-burst-x', `${burstX}px`);
    crumb.style.setProperty('--crumb-burst-y', `${burstY}px`);
    crumb.style.setProperty('--crumb-burst-rotate', `${direction * (80 + Math.random() * 180)}deg`);
    crumb.style.setProperty('--crumb-x', `${endX}px`);
    crumb.style.setProperty('--crumb-y', `${endY}px`);
    crumb.style.setProperty('--crumb-rotate', `${direction * (220 + Math.random() * 280)}deg`);
    crumb.style.setProperty('--crumb-delay', `${40 + index * 18}ms`);
    crumb.style.setProperty('--crumb-duration', `${760 + Math.random() * 360}ms`);
    crumb.setAttribute('aria-hidden', 'true');
    character.appendChild(crumb);

    crumb.addEventListener('animationend', () => {
      crumb.remove();
    });
  }
}

function randomizeShapePalette() {
  shapeItems.forEach((item) => {
    const option = SHAPE_OPTIONS[Math.floor(Math.random() * SHAPE_OPTIONS.length)];
    const preview = item.querySelector('.shape-preview');
    const labelNode = item.querySelector('.shape-item__label');
    const color = randomShapeColor();

    item.dataset.shape = option.shape;
    item.dataset.color = color;
    item.dataset.label = option.label;

    preview.className = `shape-preview shape--${option.shape}`;
    preview.style.setProperty('--shape-color', color);
    labelNode.textContent = option.label;
  });

  updateRequestedShape();
}

function randomShapeColor() {
  const hue = Math.floor(Math.random() * 360);
  const saturation = 72 + Math.floor(Math.random() * 20);
  const lightness = 55 + Math.floor(Math.random() * 12);

  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

function updateRequestedShape() {
  const availableLabels = Array.from(shapeItems, (item) => item.dataset.label).filter(Boolean);

  if (availableLabels.length === 0) {
    speechBubble.textContent = 'Feed me something fun!';
    return;
  }

  const desiredLabel = availableLabels[Math.floor(Math.random() * availableLabels.length)];
  speechBubble.textContent = `Feed me the ${desiredLabel}!`;
}

updateRequestedShape();