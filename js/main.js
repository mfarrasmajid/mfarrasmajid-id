const roles = [
  { name: 'Full Stack Developer', duration: '04', unit: 'Tahun' },
  { name: 'DevOps Engineer', duration: '03', unit: 'Tahun' },
  { name: 'Data Platform Engineer', duration: '02', unit: 'Tahun' },
  { name: 'Kubernetes Engineer', duration: '14', unit: 'Bulan' },
  { name: 'Business Analyst', duration: '18', unit: 'Bulan' },
];

const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const themeLabel = themeToggle.querySelector('.theme-label');

function applyTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeLabel.textContent = dark ? 'Mode terang' : 'Mode gelap';
}

applyTheme(root.dataset.theme === 'dark');

themeToggle.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  applyTheme(dark);
  try {
    localStorage.setItem('portfolio-theme', root.dataset.theme);
  } catch {}
});

const carousel = document.querySelector('.carousel');
const slide = carousel.querySelector('.slide');
const duration = slide.querySelector('.duration');
const unit = slide.querySelector('.unit');
const role = slide.querySelector('.role');
const previous = carousel.querySelector('.neighbor-prev');
const next = carousel.querySelector('.neighbor-next');
const indicators = [...document.querySelectorAll('.indicators button')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let index = 0;
let outgoing;
let entrance;
let gesture;

function wrap(position) {
  return (position + roles.length) % roles.length;
}

function updateNeighbor(button, position, direction) {
  const item = roles[wrap(position)];
  button.querySelector('.neighbor-count').textContent = item.duration;
  button.querySelector('.neighbor-unit').textContent = item.unit;
  button.querySelector('.neighbor-role').textContent = item.name;
  button.setAttribute('aria-label', `Peran ${direction}, ${item.name}`);
}

function render() {
  const item = roles[index];
  duration.textContent = item.duration;
  unit.textContent = `${item.unit} pengalaman`;
  role.textContent = item.name;
  updateNeighbor(previous, index - 1, 'sebelumnya');
  updateNeighbor(next, index + 1, 'berikutnya');
  indicators.forEach((button, position) => {
    if (position === index) {
      button.setAttribute('aria-current', 'true');
    } else {
      button.removeAttribute('aria-current');
    }
  });
}

function clearDrag() {
  carousel.classList.remove('is-dragging');
  slide.style.removeProperty('--drag-x');
  slide.style.removeProperty('--drag-scale');
  slide.style.removeProperty('--drag-opacity');
}

function select(position, direction) {
  const target = wrap(position);
  if (target === index) return;

  outgoing?.remove();
  entrance?.cancel();

  if (!reducedMotion.matches) {
    const style = getComputedStyle(slide);
    const departing = slide.cloneNode(true);
    departing.removeAttribute('aria-live');
    departing.removeAttribute('aria-atomic');
    departing.setAttribute('aria-hidden', 'true');
    departing.classList.add('outgoing');
    carousel.append(departing);
    outgoing = departing;
    departing.animate([
      { transform: style.transform, opacity: style.opacity, filter: 'blur(0)' },
      { transform: `translateX(${-direction * 90}px) scale(.83)`, opacity: 0, filter: 'blur(5px)' },
    ], { duration: 260, easing: 'ease-out', fill: 'forwards' }).onfinish = () => departing.remove();

    entrance = slide.animate([
      { transform: `translateX(${direction * 72}px) scale(.88)`, opacity: 0, filter: 'blur(6px)' },
      { transform: 'translateX(0) scale(1)', opacity: 1, filter: 'blur(0)' },
    ], { duration: 390, easing: 'cubic-bezier(.2,.75,.25,1)' });
  }

  clearDrag();
  index = target;
  render();
}

function step(direction) {
  select(index + direction, direction);
}

for (const button of [previous, document.querySelector('.previous')]) {
  button.addEventListener('click', () => step(-1));
}
for (const button of [next, document.querySelector('.next')]) {
  button.addEventListener('click', () => step(1));
}

indicators.forEach((button, position) => {
  button.addEventListener('click', () => {
    const forward = wrap(position - index);
    select(position, forward <= roles.length / 2 ? 1 : -1);
  });
});

document.querySelector('.experience').addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

carousel.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
});

carousel.addEventListener('pointermove', (event) => {
  if (gesture?.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;

  if (!gesture.horizontal) {
    if (Math.abs(dy) >= 10 && Math.abs(dy) > Math.abs(dx)) {
      gesture = undefined;
      return;
    }
    if (Math.abs(dx) < 10) return;
    gesture.horizontal = true;
    carousel.setPointerCapture(event.pointerId);
    entrance?.cancel();
    carousel.classList.add('is-dragging');
  }

  if (reducedMotion.matches) return;
  const progress = Math.min(Math.abs(dx) / 240, 1);
  slide.style.setProperty('--drag-x', `${Math.sign(dx) * progress * 90}px`);
  slide.style.setProperty('--drag-scale', String(1 - progress * .15));
  slide.style.setProperty('--drag-opacity', String(1 - progress * .55));
});

carousel.addEventListener('pointerup', (event) => {
  if (gesture?.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  if (gesture.horizontal && Math.abs(dx) >= 42) {
    step(dx < 0 ? 1 : -1);
  } else if (gesture.horizontal) {
    if (!reducedMotion.matches) {
      const style = getComputedStyle(slide);
      slide.animate([
        { transform: style.transform, opacity: style.opacity },
        { transform: 'translateX(0) scale(1)', opacity: 1 },
      ], { duration: 180, easing: 'ease-out' });
    }
    clearDrag();
  }
  gesture = undefined;
});

function cancelGesture(event) {
  if (gesture?.id !== event.pointerId) return;
  gesture = undefined;
  clearDrag();
}

carousel.addEventListener('pointercancel', cancelGesture);
carousel.addEventListener('lostpointercapture', (event) => {
  if (event.target === carousel) cancelGesture(event);
});
carousel.addEventListener('pointerleave', (event) => {
  if (!gesture?.horizontal) cancelGesture(event);
});

render();
