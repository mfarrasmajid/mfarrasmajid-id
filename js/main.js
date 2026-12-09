const roles = [
  {
    name: 'Full Stack Developer', years: '08', months: '00',
    achievements: [
      [2018, 'First Web Development Role', 'Built an employee attendance and overtime app for the company.'],
      [2020, 'Refined Development Techniques', 'Used Laravel and the Metronic template to build MVC applications with synchronous and asynchronous processing, scheduled jobs, queues, and API requests.'],
      [2023, 'Built My First Mobile App', 'Built a mobile app for the company using Flutter.'],
      [2024, 'Reached the 30-App Milestone', 'Refined development practices and optimized and scaled applications that supported company business processes.'],
      [2026, 'Acted as Lead Developer', 'Mentored and trained junior developers, reviewed code, and tested changes.'],
    ],
  },
  {
    name: 'DevOps Engineer', years: '07', months: '00',
    achievements: [
      [2019, 'First Application Deployment', 'Deployed PHP applications to Linux.'],
      [2021, 'Managed Linux Environments', 'Used Bash, installed dependencies, scheduled cron jobs, mounted storage, configured firewalls, managed DNS, and set up SSL on Linux.'],
      [2023, 'Managed CI/CD Pipelines', 'Automated web application deployments with GitLab, Jenkins, and secrets management.'],
      [2025, 'Monitored Server Metrics', 'Configured Kubernetes clusters and nodes to monitor CPU, RAM, storage, and network metrics using Prometheus, Loki, and Grafana.'],
    ],
  },
  {
    name: 'Data Platform Engineer', years: '03', months: '00',
    achievements: [
      [2024, 'Built the First Company Data Warehouse', 'Set up the first company data warehouse using Apache Airflow, ClickHouse, Kafka, Debezium, DBPeer, and PostgreSQL.'],
      [2026, 'Refined Data Warehouse Engineering', 'Optimized Python code and managed pipelines with Laravel and PostgreSQL to create a reproducible pipeline for a new data warehouse.'],
    ],
  },
  {
    name: 'Kubernetes Engineer', years: '01', months: '08',
    achievements: [
      [2025, 'Learned Docker and Kubernetes', 'Took online training to learn the fundamentals of Docker, containers, and Kubernetes.'],
      [2026, 'Built My First Kubernetes Environment', 'Built a Kubernetes environment for 500 users with Rancher (RKE2), Harbor, Longhorn, HAProxy, Keycloak, MySQL/PostgreSQL, Prometheus, Promtail, Loki, Grafana, and Kong API Gateway.'],
    ],
  },
  {
    name: 'Business Analyst', years: '00', months: '08',
    achievements: [
      [2022, 'Implementing SSDLC', 'Learned and implemented the Secure Development Life Cycle for software development.'],
      [2026, 'Acted as a Business Analyst', 'Oversaw development and launch of the BIPO HRIS application for 40,000 users.'],
    ],
  },
];

const copyrightYear = document.querySelector('#copyright-year');
const currentYear = String(new Date().getFullYear());
copyrightYear.dateTime = currentYear;
copyrightYear.textContent = currentYear;

const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');

function applyTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-pressed', String(dark));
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
const previous = carousel.querySelector('.neighbor-prev');
const next = carousel.querySelector('.neighbor-next');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const previews = [-2, -1, 0, 1, 2].map(slot => {
  const element = slide.cloneNode(true);
  element.classList.add('slide-preview');
  element.removeAttribute('aria-live');
  element.removeAttribute('aria-atomic');
  element.setAttribute('aria-hidden', 'true');
  carousel.append(element);
  return { element, slot };
});
carousel.classList.add('is-ready');

let index = 0;
let offset = 0;
let animationFrame;
let slideDistance = 1;
let gesture;

function wrap(position) {
  return (position + roles.length) % roles.length;
}

function setSlide(element, item) {
  element.querySelector('.duration-years').textContent = item.years;
  element.querySelector('.duration-months').textContent = item.months;
  element.querySelector('.unit-years').textContent = item.years === '01' ? 'Year' : 'Years';
  element.querySelector('.unit-months').textContent = item.months === '01' ? 'Month' : 'Months';
  element.querySelector('.role').textContent = item.name;
}

function positionSlides(nextOffset) {
  offset = nextOffset;
  for (const { element, slot } of previews) {
    const position = slot - offset;
    const distance = Math.abs(position);
    const focus = Math.max(0, 1 - distance);
    const visibility = Math.max(0, 1 - Math.max(0, distance - 1));
    element.style.setProperty('--slide-x', `${position * slideDistance}px`);
    element.style.setProperty('--slide-scale', .36 + .64 * focus);
    element.style.setProperty('--slide-blur', `${(1 - focus) * 3}px`);
    element.style.setProperty('--slide-opacity', visibility * (.35 + .65 * focus));
  }
}

function measureCarousel() {
  slideDistance = (carousel.clientWidth + slide.offsetWidth) / 4;
  positionSlides(offset);
}

function render() {
  const item = roles[index];
  setSlide(slide, item);
  for (const { element, slot } of previews) {
    setSlide(element, roles[wrap(index + slot)]);
  }
  positionSlides(0);
  previous.setAttribute('aria-label', `Previous role, ${roles[wrap(index - 1)].name}`);
  next.setAttribute('aria-label', `Next role, ${roles[wrap(index + 1)].name}`);
  renderTimeline(item);
}

function settle(direction) {
  if (animationFrame !== undefined) return;

  function finish() {
    animationFrame = undefined;
    if (direction) {
      index = wrap(index + direction);
      render();
    } else {
      positionSlides(0);
    }
  }

  if (reducedMotion.matches || offset === direction) {
    finish();
    return;
  }

  const from = offset;
  const start = performance.now();
  const duration = direction ? 360 : 220;
  function animate(now) {
    const progress = Math.max(0, Math.min((now - start) / duration, 1));
    positionSlides(from + (direction - from) * (1 - (1 - progress) ** 3));
    if (progress === 1) {
      finish();
    } else {
      animationFrame = requestAnimationFrame(animate);
    }
  }
  animationFrame = requestAnimationFrame(animate);
}

function step(direction) {
  if (!gesture?.horizontal) settle(direction);
}

previous.addEventListener('click', () => step(-1));
next.addEventListener('click', () => step(1));

document.querySelector('.experience').addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

carousel.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0 || animationFrame !== undefined) return;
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
    carousel.classList.add('is-dragging');
  }

  if (reducedMotion.matches) return;
  positionSlides(Math.max(-1, Math.min(1, -dx / slideDistance)));
});

carousel.addEventListener('pointerup', (event) => {
  if (gesture?.id !== event.pointerId) return;
  const { horizontal, x } = gesture;
  gesture = undefined;
  carousel.classList.remove('is-dragging');
  if (horizontal) {
    const dx = event.clientX - x;
    settle(Math.abs(dx) >= 42 ? Math.sign(-dx) : 0);
  }
});

function cancelGesture(event) {
  if (gesture?.id !== event.pointerId) return;
  gesture = undefined;
  carousel.classList.remove('is-dragging');
  settle(0);
}

carousel.addEventListener('pointercancel', cancelGesture);
carousel.addEventListener('lostpointercapture', (event) => {
  if (event.target === carousel) cancelGesture(event);
});
carousel.addEventListener('pointerleave', (event) => {
  if (!gesture?.horizontal) cancelGesture(event);
});

new ResizeObserver(measureCarousel).observe(carousel);


const timeline = document.querySelector('.timeline');
const timelineEvents = timeline.querySelector('.timeline-events');
const timelineTrack = timeline.querySelector('.timeline-track');
const timelinePath = timelineTrack.querySelector('path');
const timelinePointer = timelineTrack.querySelector('.timeline-pointer');
const timelineTemplate = document.querySelector('#timeline-event');
let milestones = [];
let route = [];
let timelineFrame;

function renderTimeline(item) {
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
  const { top } = timeline.getBoundingClientRect();
  const timelineStart = top + window.scrollY;
  const readingLine = Math.max(Math.min(viewport * .72, timelineStart), viewport - scrollRemaining);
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

measureCarousel();
render();
