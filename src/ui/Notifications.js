/**
 * On-screen notifications ("toasts").
 *
 * - Up to MAX_VISIBLE stack at once; a new one no longer wipes the last.
 * - Each stays up long enough to read (longer text stays longer).
 * - Repeating the same message refreshes it instead of stacking copies.
 * - Warnings stay up longer and are announced immediately to screen readers;
 *   everything else is announced politely.
 */

const MAX_VISIBLE = 3;
const ICONS = { success: '🌟', discovery: '✨', warning: '⚠️', error: '⚠️', info: 'ℹ️' };

const CATEGORY_LABELS = {
  academic: 'Academic',
  administrative: 'Administration',
  amenities: 'Amenities',
  gates: 'Gate',
  heritage: 'Heritage',
  hospitality: 'Hospitality',
  'nature-rocks': 'Nature & Rocks',
  research: 'Research',
  residential: 'Residential',
  sports: 'Sports',
  'student-life': 'Student Life'
};

function readingTime(text, type) {
  const base = Math.min(7000, Math.max(2600, 1800 + text.length * 45));
  return type === 'warning' || type === 'error' ? Math.max(base, 6000) : base;
}

export class Notifications {
  constructor(container) {
    this.container = container;
    if (container) {
      container.setAttribute('role', 'status');
      container.setAttribute('aria-live', 'polite');
    }
  }

  /**
   * @param {string} message plain text (not HTML)
   * @param {'info'|'success'|'discovery'|'warning'|'error'} [type]
   */
  show(message, type = 'info') {
    if (!this.container || !message) return null;
    const text = String(message);

    const existing = Array.from(this.container.children)
      .find(el => el.dataset.message === text && !el.classList.contains('toast-leaving'));
    if (existing) {
      this.schedule(existing, readingTime(text, type));
      return existing;
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.dataset.message = text;
    if (type === 'warning' || type === 'error') toast.setAttribute('role', 'alert');

    // Most messages already start with their own emoji; only add one if not.
    if (/^[\p{L}\p{N}]/u.test(text)) {
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = ICONS[type] || ICONS.info;
      toast.appendChild(icon);
    }
    const body = document.createElement('span');
    body.textContent = text;
    toast.appendChild(body);

    this.add(toast, readingTime(text, type));
    return toast;
  }

  /** A larger card for a newly discovered place. */
  showDiscovery(location, points, discoveredCount, totalCount) {
    if (!this.container || !location) return null;
    const name = location.name || location.shortName || 'New place';
    const category = CATEGORY_LABELS[location.category] || 'Landmark';

    const card = document.createElement('div');
    card.className = 'toast toast-discovery discovery-card';
    card.dataset.message = `discovered:${location.id}`;

    const kicker = document.createElement('span');
    kicker.className = 'discovery-card-kicker';
    kicker.textContent = '✨ New place discovered';

    const title = document.createElement('strong');
    title.className = 'discovery-card-name';
    title.textContent = name;

    const meta = document.createElement('span');
    meta.className = 'discovery-card-meta';
    const progress = totalCount ? ` · ${discoveredCount}/${totalCount} places` : '';
    meta.textContent = `${category} · +${points} pts${progress}`;

    card.append(kicker, title, meta);
    this.add(card, 4200);
    return card;
  }

  add(el, duration) {
    // Make room: drop the oldest non-warning first.
    const live = () => Array.from(this.container.children).filter(c => !c.classList.contains('toast-leaving'));
    while (live().length >= MAX_VISIBLE) {
      const items = live();
      const victim = items.find(c => !c.classList.contains('toast-warning')) || items[0];
      this.remove(victim, true);
    }
    this.container.appendChild(el);
    this.schedule(el, duration);
  }

  schedule(el, duration) {
    clearTimeout(el._toastTimer);
    el._toastTimer = setTimeout(() => this.remove(el), duration);
  }

  remove(el, immediate = false) {
    if (!el || !el.isConnected) return;
    clearTimeout(el._toastTimer);
    if (immediate) {
      el.remove();
      return;
    }
    el.classList.add('toast-leaving');
    setTimeout(() => el.remove(), 220);
  }
}
