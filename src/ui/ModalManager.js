/**
 * Tracks which full-screen windows (".modal-root" elements) are open, so that:
 *  - the game can pause while any window is open,
 *  - Esc closes the top window (instead of opening Settings on top of it),
 *  - keyboard focus moves into a window when it opens, stays inside it while
 *    tabbing, and goes back where it was when it closes,
 *  - native dialogs make the background inert.
 *
 * Windows are still opened and closed by the existing UI code (by removing or
 * adding the "hidden" class); this class only watches for that.
 */

const CLOSE_BUTTON_SELECTOR = '[aria-label="Close"], .close-btn-position, [id^="btn-close"]';
const FOCUSABLE_SELECTOR = [
  'a[href]', 'button:not([disabled])', 'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])', 'textarea:not([disabled])', '[tabindex]:not([tabindex="-1"])'
].join(',');

export class ModalManager {
  /**
   * @param {object} [options]
   * @param {(id: string, isOpen: boolean) => void} [options.onChange]
   */
  constructor({ onChange } = {}) {
    this.onChange = onChange || null;
    this.roots = Array.from(document.querySelectorAll('.modal-root'));
    /** IDs of open windows, oldest first. */
    this.stack = [];
    this.returnFocus = new Map();

    for (const root of this.roots) {
      root.addEventListener('cancel', (event) => {
        event.preventDefault();
        if (this.top() === root.id) this.closeTop();
      });
    }

    this.observer = new MutationObserver(() => this.sync());
    for (const root of this.roots) {
      this.observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    }

    // Capture phase, so Esc is handled here before the game's own key handler sees it.
    document.addEventListener('keydown', (e) => this.onKeyDown(e), true);
  }

  isRootOpen(root) {
    return !root.classList.contains('hidden');
  }

  /** True while any window is open. */
  isBlocking() {
    return this.stack.length > 0;
  }

  isOpen(id) {
    return this.stack.includes(id);
  }

  /** ID of the most recently opened window that is still open, or null. */
  top() {
    return this.stack.length ? this.stack[this.stack.length - 1] : null;
  }

  sync() {
    for (const root of this.roots) {
      const open = this.isRootOpen(root);
      const known = this.stack.includes(root.id);
      if (open && !known) this.handleOpened(root);
      else if (!open && known) this.handleClosed(root);
    }
    // Lets CSS hide the minimap and touch controls, which otherwise sit on top of windows.
    document.body.classList.toggle('modal-open', this.isBlocking());
  }

  handleOpened(root) {
    this.stack.push(root.id);

    // Only hand focus back later if the player was using the keyboard; giving it
    // back to a mouse-clicked button would let Space "click" it again.
    const active = document.activeElement;
    const focusAlreadyInside = !!active && root.contains(active);
    const keyboardFocus = active && active !== document.body && !focusAlreadyInside && safeMatches(active, ':focus-visible');
    this.returnFocus.set(root.id, keyboardFocus ? active : null);

    const heading = root.querySelector('h1, h2, h3');
    if (heading && heading.textContent.trim()) {
      root.setAttribute('aria-label', heading.textContent.trim().slice(0, 80));
    }
    root.showModal();
    // Keep any explicit field focus, such as the Discovery Book search.
    if (!focusAlreadyInside) root.focus({ preventScroll: true });

    if (this.onChange) this.onChange(root.id, true);
  }

  handleClosed(root) {
    this.stack = this.stack.filter(id => id !== root.id);
    root.close();

    const previous = this.returnFocus.get(root.id);
    this.returnFocus.delete(root.id);
    const nextTop = this.top();
    if (nextTop) {
      document.getElementById(nextTop)?.focus({ preventScroll: true });
    } else if (previous && previous.isConnected) {
      previous.focus({ preventScroll: true });
    } else if (root.contains(document.activeElement)) {
      document.activeElement.blur();
    }

    if (this.onChange) this.onChange(root.id, false);
  }

  /** Close the top window the same way its own close button would. */
  closeTop() {
    const id = this.top();
    if (!id) return false;
    const root = document.getElementById(id);
    if (!root) return false;

    const closeButton = Array.from(root.querySelectorAll(CLOSE_BUTTON_SELECTOR))
      .find(btn => btn.offsetParent !== null || btn.getClientRects().length > 0);
    if (closeButton) {
      closeButton.click();
    }
    // Some windows (e.g. NPC dialogue) have no close button, and a close button's
    // handler may have done nothing; make sure the window really closes.
    if (this.isRootOpen(root)) root.classList.add('hidden');
    this.sync();
    return true;
  }

  onKeyDown(e) {
    if (!this.isBlocking()) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.closeTop();
      return;
    }

    if (e.key === 'Tab') {
      const root = document.getElementById(this.top());
      if (!root) return;
      const focusables = Array.from(root.querySelectorAll(FOCUSABLE_SELECTOR))
        .filter(el => el.getClientRects().length > 0);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (!root.contains(active) || active === root) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }
}

function safeMatches(el, selector) {
  try {
    return el.matches(selector);
  } catch {
    return false;
  }
}
