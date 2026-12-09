const roles = [
  {
    name: 'Full Stack Developer', duration: '04', unit: 'Tahun',
    achievements: [
      [2022, 'Aplikasi operasional internal', 'Membuat formulir digital dan dasbor untuk menggantikan rekap manual.'],
      [2023, 'Integrasi frontend dan API', 'Menghubungkan antarmuka dengan layanan backend serta menambahkan validasi data.'],
      [2025, 'Rilis fitur mandiri', 'Menyiapkan pengujian dan dokumentasi agar tim dapat merilis fitur dengan lebih percaya diri.'],
    ],
  },
  {
    name: 'DevOps Engineer', duration: '03', unit: 'Tahun',
    achievements: [
      [2023, 'Pipeline CI/CD pertama', 'Mengotomatisasi pengujian dan pengiriman aplikasi ke lingkungan staging.'],
      [2024, 'Pemantauan layanan', 'Menyusun dasbor metrik dan notifikasi untuk mendeteksi gangguan lebih awal.'],
      [2025, 'Prosedur rollback', 'Mendokumentasikan dan menguji langkah pemulihan setelah rilis bermasalah.'],
    ],
  },
  {
    name: 'Data Platform Engineer', duration: '02', unit: 'Tahun',
    achievements: [
      [2024, 'Ingesti data terjadwal', 'Menyatukan beberapa sumber data operasional dalam satu pipeline terjadwal.'],
      [2025, 'Pemeriksaan kualitas data', 'Menambahkan pemeriksaan duplikasi dan kelengkapan sebelum data masuk ke laporan.'],
      [2026, 'Dataset untuk analitik', 'Menyiapkan dataset terkurasi dengan definisi kolom yang dapat dipakai bersama.'],
    ],
  },
  {
    name: 'Kubernetes Engineer', duration: '14', unit: 'Bulan',
    achievements: [
      [2025, 'Migrasi layanan ke Kubernetes', 'Memindahkan layanan ke cluster dan menyiapkan pemeriksaan kesehatan aplikasi.'],
      [2025, 'Konfigurasi lintas lingkungan', 'Merapikan konfigurasi agar perubahan staging dan produksi lebih mudah ditinjau.'],
      [2026, 'Pengaturan kapasitas', 'Menyesuaikan permintaan sumber daya dan autoscaling berdasarkan beban layanan.'],
    ],
  },
  {
    name: 'Business Analyst', duration: '18', unit: 'Bulan',
    achievements: [
      [2024, 'Pemetaan proses bisnis', 'Mewawancarai pengguna dan mendokumentasikan alur kerja serta hambatannya.'],
      [2025, 'Prioritas kebutuhan produk', 'Menyusun kebutuhan dan kriteria penerimaan bersama tim bisnis dan teknis.'],
      [2025, 'Validasi bersama pengguna', 'Memfasilitasi uji penerimaan pengguna dan merangkum hasilnya untuk tim pengembang.'],
    ],
  },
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
  renderTimeline(item);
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

const timeline = document.querySelector('.timeline');
const timelineRole = document.querySelector('.achievements-role');
const timelineEvents = timeline.querySelector('.timeline-events');
const timelineTrack = timeline.querySelector('.timeline-track');
const timelinePath = timelineTrack.querySelector('path');
const timelinePointer = timelineTrack.querySelector('.timeline-pointer');
const timelineTemplate = document.querySelector('#timeline-event');
let milestones = [];
let route = [];
let timelineFrame;

function renderTimeline(item) {
  timelineRole.textContent = item.name;
  const events = item.achievements.map(([year, title, description]) => {
    const event = timelineTemplate.content.firstElementChild.cloneNode(true);
    const time = event.querySelector('time');
    time.dateTime = String(year);
    time.textContent = year;
    event.querySelector('h3').textContent = title;
    event.querySelector('p').textContent = description;
    return event;
  });
  timelineEvents.replaceChildren(...events);
  milestones = events.map(event => ({ event, node: event.querySelector('.timeline-node') }));
  layoutTimeline();
}

function layoutTimeline() {
  const { width, height } = timeline.getBoundingClientRect();
  const center = width / 2;
  const bend = Math.min(width * .058, 54);
  route = [{ x: center, y: 0 }];
  milestones.forEach((milestone, index) => {
    const { event, node } = milestone;
    milestone.x = center + (index % 2 === 0 ? -bend : bend);
    milestone.y = event.offsetTop + event.offsetHeight / 2;
    node.style.left = `${milestone.x}px`;
    node.style.top = `${milestone.y}px`;
    route.push(milestone);
  });
  route.push({ x: center, y: height });

  timelineTrack.setAttribute('viewBox', `0 0 ${width} ${height}`);
  let path = `M ${center} 0`;
  for (let position = 1; position < route.length; position++) {
    const start = route[position - 1];
    const end = route[position];
    const third = (end.y - start.y) / 3;
    path += ` C ${start.x} ${start.y + third}, ${end.x} ${end.y - third}, ${end.x} ${end.y}`;
  }
  timelinePath.setAttribute('d', path);
  requestTimelineUpdate();
}

function updateTimelinePointer() {
  timelineFrame = undefined;
  const viewport = document.documentElement.clientHeight;
  const scrollRemaining = document.documentElement.scrollHeight - viewport - window.scrollY;
  const readingLine = Math.max(viewport * .72, viewport - scrollRemaining);
  const { top } = timeline.getBoundingClientRect();
  const y = Math.min(Math.max(readingLine - top, 0), route.at(-1).y);
  const endIndex = route.findIndex((point, position) => position > 0 && point.y >= y);
  const end = route[endIndex];
  const start = route[endIndex - 1];
  // Equal vertical intervals between control points make the curve linear in y.
  const progress = (y - start.y) / (end.y - start.y || 1);
  const x = start.x + (end.x - start.x) * progress ** 2 * (3 - 2 * progress);

  timelinePointer.setAttribute('cx', x);
  timelinePointer.setAttribute('cy', y);
  timelinePointer.classList.toggle('is-visible', readingLine >= top);
  for (const { event, y: milestoneY } of milestones) {
    event.classList.toggle('is-reached', y >= milestoneY);
    event.classList.toggle('is-near', Math.abs(y - milestoneY) <= 22);
  }
}

function requestTimelineUpdate() {
  timelineFrame ??= requestAnimationFrame(updateTimelinePointer);
}

new ResizeObserver(layoutTimeline).observe(timelineEvents);
window.addEventListener('scroll', requestTimelineUpdate, { passive: true });
document.fonts.ready.then(layoutTimeline);

render();
