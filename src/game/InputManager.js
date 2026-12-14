/**
 * Unified Input Manager for Desktop (Keyboard/Mouse) and Mobile/Tablet (Virtual Touch Joystick & Action Buttons)
 */
export class InputManager {
  constructor() {
    this.keys = {};
    this.interactPressed = false;
    this.jumpPressed = false;
    this.mapPressed = false;
    this.bookPressed = false;
    this.questPressed = false;
    this.pausePressed = false;
    this.profilePressed = false;
    this.clubsPressed = false;
    this.socialPressed = false;
    this.emotePressed = false;
    this.sprint = false;

    // Virtual Touch Joystick State
    this.touchActive = false;
    this.touchVector = { x: 0, y: 0 };
    this.joystickCenter = { x: 0, y: 0 };
    this.joystickRadius = 45;

    this.initKeyboard();
  }

  initKeyboard() {
    window.addEventListener('keydown', (e) => {
      // Don't intercept typing if user is in an input field
      if (['input', 'textarea'].includes(document.activeElement?.tagName?.toLowerCase())) {
        return;
      }

      this.keys[e.key.toLowerCase()] = true;
      this.keys[e.code] = true;

      if (e.key === 'e' || e.key === 'E') {
        this.interactPressed = true;
      }
      // Enter also interacts (and advances dialogue), unless a button or link has
      // keyboard focus, in which case Enter belongs to that control.
      if (e.key === 'Enter' && !isInteractiveElement(document.activeElement)) {
        this.interactPressed = true;
      }
      if (e.code === 'Space') {
        this.jumpPressed = true;
        this.interactPressed = true;
      }
      // H and P both open the phone. The ID card has its own HUD button.
      if (e.key === 'h' || e.key === 'H' || e.key === 'p' || e.key === 'P') {
        this.phonePressed = true;
      }
      if (e.key === 'c' || e.key === 'C') {
        this.clubsPressed = true;
      }
      if (e.key === 'f' || e.key === 'F') {
        this.socialPressed = true;
      }
      if (e.key === 'y' || e.key === 'Y') {
        this.emotePressed = true;
      }
      if (e.key === 'm' || e.key === 'M') {
        this.mapPressed = true;
      }
      if (e.key === 'j' || e.key === 'J' || e.key === 'b' || e.key === 'B') {
        this.bookPressed = true;
      }
      if (e.key === 'q' || e.key === 'Q') {
        this.questPressed = true;
      }
      if (e.key === 'u' || e.key === 'U') {
        this.unstuckPressed = true;
      }
      if (e.key === 'Escape') {
        this.pausePressed = true;
      }
      if (e.shiftKey) {
        this.sprint = true;
      }
    });

    // A key released while the window is in the background never sends keyup,
    // which would leave the player walking forever.
    window.addEventListener('blur', () => this.releaseAllKeys());

    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
      this.keys[e.code] = false;
      if (!e.shiftKey) {
        this.sprint = false;
      }
    });
  }

  setupMobileTouchControls(dpadContainer, interactBtn, sprintBtn, mapBtn = null, bookBtn = null, questBtn = null) {
    if (!dpadContainer) return;

    let touchId = null;

    const handleTouchStart = (e) => {
      if (touchId !== null) return;
      e.preventDefault();
      const touch = e.changedTouches[0];
      touchId = touch.identifier;
      const rect = dpadContainer.getBoundingClientRect();
      this.joystickCenter = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
      this.touchActive = true;
      this.updateJoystickPosition(touch.clientX, touch.clientY);
    };

    const handleTouchMove = (e) => {
      // Only block the browser's scrolling while the joystick is being dragged,
      // so lists inside menus can still be scrolled by touch.
      if (touchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchId) {
          if (e.cancelable) e.preventDefault();
          this.updateJoystickPosition(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
          break;
        }
      }
    };

    const handleTouchEnd = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchId) {
          this.touchActive = false;
          this.touchVector = { x: 0, y: 0 };
          const stick = dpadContainer.querySelector('.joystick-stick');
          if (stick) stick.style.transform = `translate(-50%, -50%)`;
          touchId = null;
          break;
        }
      }
    };

    dpadContainer.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: false });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: false });

    // Also support mouse drag on virtual joystick for desktop testing
    let isMouseDown = false;
    dpadContainer.addEventListener('mousedown', (e) => {
      isMouseDown = true;
      const rect = dpadContainer.getBoundingClientRect();
      this.joystickCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      this.touchActive = true;
      this.updateJoystickPosition(e.clientX, e.clientY);
    });
    window.addEventListener('mousemove', (e) => {
      if (isMouseDown) this.updateJoystickPosition(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', () => {
      if (isMouseDown) {
        isMouseDown = false;
        this.touchActive = false;
        this.touchVector = { x: 0, y: 0 };
        const stick = dpadContainer.querySelector('.joystick-stick');
        if (stick) stick.style.transform = `translate(-50%, -50%)`;
      }
    });

    if (interactBtn) {
      const triggerInteract = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.interactPressed = true;
      };
      interactBtn.addEventListener('touchstart', triggerInteract, { passive: false });
      interactBtn.addEventListener('click', triggerInteract);
    }

    if (sprintBtn) {
      const toggleSprint = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.sprint = !this.sprint;
        sprintBtn.classList.toggle('active', this.sprint);
        sprintBtn.classList.toggle('is-warning', this.sprint);
      };
      sprintBtn.addEventListener('touchstart', toggleSprint, { passive: false });
      sprintBtn.addEventListener('click', toggleSprint);
    }

    if (mapBtn) {
      const triggerMap = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.mapPressed = true;
      };
      mapBtn.addEventListener('touchstart', triggerMap, { passive: false });
      mapBtn.addEventListener('click', triggerMap);
    }

    if (bookBtn) {
      const triggerBook = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.bookPressed = true;
      };
      bookBtn.addEventListener('touchstart', triggerBook, { passive: false });
      bookBtn.addEventListener('click', triggerBook);
    }

    if (questBtn) {
      const triggerQuest = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.questPressed = true;
      };
      questBtn.addEventListener('touchstart', triggerQuest, { passive: false });
      questBtn.addEventListener('click', triggerQuest);
    }
  }

  updateJoystickPosition(clientX, clientY) {
    const dx = clientX - this.joystickCenter.x;
    const dy = clientY - this.joystickCenter.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    const maxRadius = this.joystickRadius;
    const clampedDist = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);

    const stickX = Math.cos(angle) * clampedDist;
    const stickY = Math.sin(angle) * clampedDist;

    const stick = document.querySelector('.joystick-stick');
    if (stick) {
      stick.style.transform = `translate(calc(-50% + ${stickX}px), calc(-50% + ${stickY}px))`;
    }

    if (clampedDist > 8) {
      this.touchVector = {
        x: Math.cos(angle) * (clampedDist / maxRadius),
        y: Math.sin(angle) * (clampedDist / maxRadius)
      };
    } else {
      this.touchVector = { x: 0, y: 0 };
    }
  }

  getMovementVector() {
    let vx = 0;
    let vy = 0;

    // Keyboard
    if (this.keys['w'] || this.keys['arrowup'] || this.keys['KeyW']) vy -= 1;
    if (this.keys['s'] || this.keys['arrowdown'] || this.keys['KeyS']) vy += 1;
    if (this.keys['a'] || this.keys['arrowleft'] || this.keys['KeyA']) vx -= 1;
    if (this.keys['d'] || this.keys['arrowright'] || this.keys['KeyD']) vx += 1;

    // Normalize diagonal keyboard movement
    if (vx !== 0 && vy !== 0) {
      const len = Math.sqrt(vx * vx + vy * vy);
      vx /= len;
      vy /= len;
    }

    // Touch joystick takes over if active
    if (this.touchActive && (Math.abs(this.touchVector.x) > 0.05 || Math.abs(this.touchVector.y) > 0.05)) {
      vx = this.touchVector.x;
      vy = this.touchVector.y;
    }

    return { x: vx, y: vy };
  }

  isSprinting() {
    return this.sprint || !!(this.keys['shiftleft'] || this.keys['shiftright'] || this.keys['shift']);
  }

  consumeInteract() {
    const res = this.interactPressed;
    this.interactPressed = false;
    return res;
  }

  consumeJump() {
    const res = this.jumpPressed;
    this.jumpPressed = false;
    return res;
  }

  consumeMap() {
    const res = this.mapPressed;
    this.mapPressed = false;
    return res;
  }

  consumeBook() {
    const res = this.bookPressed;
    this.bookPressed = false;
    return res;
  }

  consumeQuest() {
    const res = this.questPressed;
    this.questPressed = false;
    return res;
  }

  consumePhone() {
    const res = this.phonePressed;
    this.phonePressed = false;
    return res;
  }

  consumePause() {
    const res = this.pausePressed;
    this.pausePressed = false;
    return res;
  }

  consumeProfile() {
    const res = this.profilePressed;
    this.profilePressed = false;
    return res;
  }

  consumeClubs() {
    const res = this.clubsPressed;
    this.clubsPressed = false;
    return res;
  }

  consumeSocial() {
    const res = this.socialPressed;
    this.socialPressed = false;
    return res;
  }

  consumeEmote() {
    const res = this.emotePressed;
    this.emotePressed = false;
    return res;
  }

  consumeUnstuck() {
    const res = this.unstuckPressed;
    this.unstuckPressed = false;
    return res;
  }

  /**
   * Forget every one-shot key press. Called each frame while the game is paused,
   * so keys pressed inside a menu don't fire when the menu closes.
   */
  clearPresses() {
    this.interactPressed = false;
    this.jumpPressed = false;
    this.mapPressed = false;
    this.bookPressed = false;
    this.questPressed = false;
    this.phonePressed = false;
    this.pausePressed = false;
    this.profilePressed = false;
    this.clubsPressed = false;
    this.socialPressed = false;
    this.emotePressed = false;
    this.unstuckPressed = false;
  }

  /** Release held movement keys (e.g. when a menu opens mid-walk). */
  releaseAllKeys() {
    this.keys = {};
    this.sprint = false;
  }
}

function isInteractiveElement(el) {
  if (!el || el === document.body) return false;
  const tag = el.tagName ? el.tagName.toLowerCase() : '';
  return ['button', 'a', 'input', 'select', 'textarea', 'summary'].includes(tag) || el.isContentEditable;
}
