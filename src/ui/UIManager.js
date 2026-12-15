import { soundManager } from '../game/AudioSynth.js';
import { pixelEngine } from '../game/PixelArtEngine.js';
import { DiscoveryBookUI } from './DiscoveryBookUI.js';
import { CampusMapUI } from './CampusMapUI.js';
import { QuizUI } from './QuizUI.js';
import { NightActivitiesUI } from './NightActivitiesUI.js';
import { DialogUI } from './DialogUI.js';
import { SettingsUI } from './SettingsUI.js';
import { ModalManager } from './ModalManager.js';
import { Notifications } from './Notifications.js';
import { isEnabled } from '../config/features.js';

/**
 * UI manager: preloader, start screen, HUD, minimap, notifications and modals.
 */
export class UIManager {
  constructor() {
    this.game = null;

    // Sub-UIs
    this.discoveryBookUI = new DiscoveryBookUI(this);
    this.campusMapUI = new CampusMapUI(this);
    this.quizUI = new QuizUI(this);
    this.nightActivitiesUI = new NightActivitiesUI(this);
    this.dialogUI = new DialogUI(this);
    this.settingsUI = new SettingsUI(this);

    this.activeModal = null;
    this.isGameStarted = false;
    this.crtEnabled = false;

    // Watches every window so the game can pause, and Esc closes the top one.
    this.modals = new ModalManager({ onChange: (id, open) => this.onModalChange(id, open) });
    this.notifications = new Notifications(document.getElementById('toast-container'));
    this.lastSavedFlash = 0;

    this.initPreloader();
  }

  /** Keep each window's own open/closed flag right, whoever closed it. */
  onModalChange(id, open) {
    const top = document.getElementById(this.modals.top());
    const parent = top || document.getElementById('game-app');
    const toastContainer = this.notifications.container;
    if (toastContainer.parentElement !== parent) parent.append(toastContainer);
    if (open) return;
    if (id === 'dialog-modal') clearInterval(this.dialogUI.typewriterTimer);
    if (id === 'book-modal') this.discoveryBookUI.isOpen = false;
    if (id === 'map-modal') this.campusMapUI.isOpen = false;
    if (id === 'generic-modal') this.settingsUI.isOpen = false;
  }

  setGame(game) {
    this.game = game;
    this.bindHUDButtons();
    this.initMinimap();
    this.setupTitleScreen();
    this.applyFeatureFlags();
  }

  /** Hide HUD parts for systems that are switched off in src/config/features.js. */
  applyFeatureFlags() {
    const hide = (el) => el && el.classList.add('hidden');
    if (!isEnabled('chat')) hide(document.getElementById('campus-chat-dock'));
    if (!isEnabled('squads')) hide(document.getElementById('btn-social'));
    if (!isEnabled('energyMeter')) hide(document.getElementById('energy-fill')?.closest('.stamina-wrapper'));
    if (!isEnabled('campusEvents')) hide(document.querySelector('.chat-tab-btn[data-channel="event"]'));
  }

  /** Offer Continue / New Game when there is a save; otherwise a single Start button. */
  setupTitleScreen() {
    const startBtn = document.getElementById('btn-start-play');
    if (!startBtn || !this.game) return;
    const status = this.game.saveSystem.lastLoadStatus;
    const hasProgress = ['ok', 'backup', 'migrated'].includes(status);
    if (!hasProgress) return;

    const stats = this.game.discoverySystem.getDiscoveryStats();
    startBtn.textContent = '▶ CONTINUE';
    startBtn.setAttribute('aria-describedby', 'title-save-summary');

    const summary = document.createElement('p');
    summary.id = 'title-save-summary';
    summary.className = 'title-save-summary';
    summary.textContent = `Day ${this.game.timeSystem.day} · ${stats.discovered}/${stats.total} places discovered`;

    const newGameBtn = document.createElement('button');
    newGameBtn.type = 'button';
    newGameBtn.className = 'nes-btn btn-new-game';
    newGameBtn.id = 'btn-new-game';
    newGameBtn.textContent = 'NEW GAME';
    newGameBtn.addEventListener('click', () => {
      if (!confirm('Start a new game? Your current progress in this browser will be deleted. (Export it from Settings first if you want to keep it.)')) return;
      this.game.saveSystem.suspend(); // don't let the save-on-close write the old state back
      this.game.saveSystem.clearSave();
      window.location.reload();
    });

    const wrap = startBtn.parentElement;
    wrap.appendChild(newGameBtn);
    wrap.parentElement.insertBefore(summary, wrap);
  }

  initPreloader() {
    const initLoad = document.getElementById('init-load');
    if (initLoad) initLoad.style.display = 'none';

    const loader = document.getElementById('loading-screen');
    const ctx = document.getElementById('preloader-mascot')?.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pixelEngine.getMascotSprite(0), 0, 0, 64, 64);
    }
    const finish = () => loader?.classList.add('hidden');
    document.fonts.ready.then(finish, finish);
    setTimeout(finish, 2500);

    // Start Button
    document.getElementById('btn-start-play')?.addEventListener('click', () => {
      this.startGame();
    });

    // Quick-jump buttons on the start screen
    document.getElementById('quick-btn-map')?.addEventListener('click', () => {
      this.startGame(() => this.toggleCampusMap());
    });
    document.getElementById('quick-btn-tech')?.addEventListener('click', () => {
      this.startGame(() => this.showTechModal());
    });
    document.getElementById('quick-btn-about')?.addEventListener('click', () => {
      this.startGame(() => this.showAboutModal());
    });
    document.getElementById('quick-btn-quests')?.addEventListener('click', () => {
      this.startGame(() => this.toggleQuestsModal());
    });
  }

  startGame(callback = null) {
    if (this.isGameStarted) {
      if (callback) callback();
      return;
    }

    this.isGameStarted = true;
    soundManager.ensureContext();
    soundManager.playDoorTransition();

    const playScreen = document.getElementById('play-screen');
    playScreen?.classList.add('hidden');
    if (callback) callback();
    this.showToast('🎓 Welcome to campus! WASD to move, E to interact.', 'info');
  }

  bindHUDButtons() {
    // Top Bar Phone & RPG Buttons
    document.getElementById('btn-phone')?.addEventListener('click', () => {
      soundManager.playBtnClick();
      this.showPhoneModal();
    });
    document.getElementById('btn-profile')?.addEventListener('click', () => {
      soundManager.playBtnClick();
      this.showStudentProfile();
    });
    document.getElementById('btn-clubs')?.addEventListener('click', () => {
      soundManager.playBtnClick();
      this.showClubModal();
    });
    document.getElementById('btn-social')?.addEventListener('click', () => {
      soundManager.playBtnClick();
      this.showSocialModal();
    });
    document.getElementById('btn-emotes')?.addEventListener('click', () => {
      soundManager.playBtnClick();
      this.toggleEmoteBar();
    });

    // Top Bar Buttons
    document.getElementById('btn-map')?.addEventListener('click', () => {
      soundManager.playBtnClick();
      this.toggleCampusMap();
    });
    document.getElementById('btn-book')?.addEventListener('click', () => {
      soundManager.playBtnClick();
      this.toggleDiscoveryBook();
    });
    document.getElementById('btn-tech-hud')?.addEventListener('click', () => {
      soundManager.playBtnClick();
      this.showTechModal();
    });
    document.getElementById('btn-about-hud')?.addEventListener('click', () => {
      soundManager.playBtnClick();
      this.showAboutModal();
    });
    document.getElementById('btn-hud-unstuck')?.addEventListener('click', () => {
      soundManager.playBtnClick();
      if (this.game) this.game.respawnOnSafeRoad();
    });
    document.getElementById('btn-sound')?.addEventListener('click', () => {
      const enabled = soundManager.toggleSound();
      const icon = document.getElementById('sound-icon');
      if (icon) icon.textContent = enabled ? '🔊' : '🔇';
    });
    document.getElementById('btn-settings')?.addEventListener('click', () => {
      soundManager.playBtnClick();
      this.toggleSettings();
    });

    // Initialize Campus Chat & Emote Tray
    this.initChatDock();
    this.initEmoteTray();

    // Setup Mobile Touch Controls
    const dpad = document.getElementById('mobile-dpad');
    const interactBtn = document.getElementById('btn-mobile-interact');
    const sprintBtn = document.getElementById('btn-mobile-sprint');
    const mapBtn = document.getElementById('btn-mobile-map');
    const bookBtn = document.getElementById('btn-mobile-book');
    const questBtn = document.getElementById('btn-mobile-quests');
    if (this.game && dpad) {
      this.game.input.setupMobileTouchControls(dpad, interactBtn, sprintBtn, mapBtn, bookBtn, questBtn);
    }
  }

  initMinimap() {
    this.minimapCanvas = document.getElementById('minimap-canvas');
    const container = document.getElementById('minimap-container');
    if (this.minimapCanvas) {
      this.minimapCtx = this.minimapCanvas.getContext('2d');
    }
    if (container) {
      container.addEventListener('click', () => {
        soundManager.playBtnClick();
        this.toggleCampusMap();
      });
    }
  }

  updateHUD() {
    if (!this.game) return;

    // 1. Score
    const scoreEl = document.getElementById('hud-score');
    if (scoreEl) scoreEl.textContent = this.game.discoverySystem.score.toLocaleString();

    // 2. Student Money (₹)
    const moneyEl = document.getElementById('hud-money');
    if (moneyEl && this.game.studentStats) {
      moneyEl.textContent = `₹${this.game.studentStats.money.toLocaleString()}`;
    }

    // 3. Clock & Time Period
    const timeEl = document.getElementById('hud-time');
    const periodEl = document.getElementById('hud-period');
    const timeIconEl = document.getElementById('hud-time-icon');
    if (timeEl) timeEl.textContent = this.game.timeSystem.getFormattedTime();
    if (periodEl) {
      const calendar = isEnabled('semesterCalendar')
        ? `Sem ${this.game.semesterSystem?.currentSemester || 1} Wk ${this.game.semesterSystem?.currentWeek || 1}`
        : `Day ${this.game.timeSystem.day}`;
      periodEl.textContent = `${calendar} · ${this.game.timeSystem.getTimePeriodName()}`;
    }
    if (timeIconEl) {
      const mode = this.game.timeSystem.ambientMode;
      timeIconEl.textContent = mode === 'night' ? '🌙' : (mode === 'evening' ? '🌇' : '☀️');
    }

    // 4. Active Quest Objective Ticker
    const questObj = this.game.questSystem.getCurrentPrimaryObjective();
    const questTitleEl = document.getElementById('hud-quest-title');
    const questTextEl = document.getElementById('hud-quest-text');
    const questProgEl = document.getElementById('hud-quest-prog');
    if (questTitleEl) questTitleEl.textContent = questObj.title;
    if (questTextEl) questTextEl.textContent = questObj.text;
    if (questProgEl) questProgEl.textContent = questObj.progress ? `[${questObj.progress}]` : '';
    const tickerEl = document.getElementById('hud-quest-ticker');
    if (tickerEl) tickerEl.title = `${questObj.title}: ${questObj.text}`;

    // 5. Energy Bar (⚡)
    const energyFill = document.getElementById('energy-fill');
    if (energyFill && this.game.studentStats) {
      const ePct = (this.game.studentStats.energy / this.game.studentStats.maxEnergy) * 100;
      energyFill.style.width = `${ePct}%`;
    }

    // 6. Sprint Stamina Bar
    const staminaFill = document.getElementById('stamina-fill');
    if (staminaFill) {
      const pct = (this.game.player.stamina / this.game.player.maxStamina) * 100;
      staminaFill.style.width = `${pct}%`;
    }

    // 7. Render Minimap
    this.renderMinimap();
  }

  renderMinimap() {
    if (!this.minimapCtx || !this.game) return;

    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;

    // --- INDOOR RADAR MINIMAP ---
    if (this.game.currentInterior) {
      const interior = this.game.currentInterior;
      const headerSpan = document.querySelector('#minimap-container .minimap-header span');
      if (headerSpan) {
        headerSpan.textContent = `📍 Inside: ${interior.name.length > 15 ? interior.name.slice(0, 13) + '..' : interior.name}`;
      }

      ctx.clearRect(0, 0, w, h);

      // Dark Room Backing
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);

      const sx = (w - 20) / interior.width;
      const sy = (h - 20) / interior.height;
      const scale = Math.min(sx, sy);
      const padX = (w - interior.width * scale) / 2;
      const padY = (h - interior.height * scale) / 2;

      // Floor Area
      ctx.fillStyle = interior.floorType === 'checker' ? '#78350f' : (interior.floorType === 'parquet' ? '#b45309' : (interior.floorType === 'sports_wood' ? '#d97706' : '#334155'));
      ctx.fillRect(padX, padY, interior.width * scale, interior.height * scale);
      ctx.strokeStyle = interior.wallTrimColor || '#f59e0b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(padX, padY, interior.width * scale, interior.height * scale);

      // Furniture
      for (const obj of interior.objects) {
        if (obj.type === 'plant' || obj.type === 'window') continue;
        ctx.fillStyle = obj.color || '#64748b';
        ctx.fillRect(padX + obj.x * scale, padY + obj.y * scale, Math.max(2, obj.w * scale), Math.max(2, obj.h * scale));
      }

      // Exit Door Threshold
      const doorW = 80;
      const doorX = (interior.width - doorW) / 2;
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(padX + doorX * scale, padY + (interior.height - 12) * scale, doorW * scale, 12 * scale);

      // NPCs
      if (interior.npcs) {
        for (const npc of interior.npcs) {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(padX + (npc.x + 8) * scale, padY + (npc.y + 10) * scale, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Player Pin
      const pScaleX = padX + (this.game.player.x + 12) * scale;
      const pScaleY = padY + (this.game.player.y + 15) * scale;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(pScaleX, pScaleY, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
      return;
    }

    // --- OUTDOOR RADAR MINIMAP ---
    const headerSpan = document.querySelector('#minimap-container .minimap-header span');
    if (headerSpan && this.game.worldMap) {
      headerSpan.textContent = `📍 ${this.game.worldMap.name || 'UoH Radar'}`;
    }

    const mapW = this.game.worldMap.width || 1700;
    const mapH = this.game.worldMap.height || 1350;

    ctx.clearRect(0, 0, w, h);

    // Background terrain
    ctx.fillStyle = '#1e3a1e';
    ctx.fillRect(0, 0, w, h);

    // Scale ratios
    const sx = w / mapW;
    const sy = h / mapH;

    // Draw Water Bodies on Minimap
    ctx.fillStyle = '#2563eb';
    for (const lake of this.game.worldMap.waterBodies || []) {
      ctx.beginPath();
      ctx.ellipse(lake.x * sx, lake.y * sy, Math.max(3, (lake.radiusX || 40) * sx), Math.max(3, (lake.radiusY || 30) * sy), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Roads & Trails
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [x1, y1, x2, y2, rw, isTrail] of this.game.worldMap.roads || []) {
      ctx.strokeStyle = isTrail ? '#b45309' : '#64748b';
      ctx.lineWidth = isTrail ? 1.5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(x1 * sx, y1 * sy);
      ctx.lineTo(x2 * sx, y2 * sy);
      ctx.stroke();
    }

    // Draw Gate Checkpoints
    ctx.fillStyle = '#a855f7';
    for (const cp of this.game.worldMap.checkpoints || []) {
      ctx.fillRect(cp.x * sx, cp.y * sy, Math.max(4, cp.width * sx), Math.max(4, cp.height * sy));
    }

    // Draw Buildings for Current Section
    for (const loc of this.game.worldMap.locations || []) {
      if (loc.isLake) continue;
      const isDisc = this.game.discoverySystem.isDiscovered(loc.id);
      ctx.fillStyle = isDisc ? '#facc15' : 'rgba(255, 255, 255, 0.45)';
      ctx.fillRect(loc.x * sx, loc.y * sy, Math.max(4, loc.width * sx), Math.max(4, loc.height * sy));
    }

    // Draw Remote Students (Blue Dots)
    if (this.game.networkManager?.remotePlayers) {
      ctx.fillStyle = '#38bdf8';
      for (const [_, rp] of this.game.networkManager.remotePlayers) {
        if (rp.section === this.game.worldMap.currentSection && !rp.interiorId) {
          ctx.beginPath();
          ctx.arc(rp.x * sx, rp.y * sy, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Draw Player Radar Pin
    const px = this.game.player.x * sx;
    const py = this.game.player.y * sy;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  showZoneBanner(sector) {
    if (!sector) return;
    this.showToast(`📍 Entering: ${sector.name}`, 'info');
  }

  showToast(message, type = 'info') {
    this.notifications.show(message, type);
  }

  showDiscoveryToast(location, points) {
    // The discovery sound is already played by DiscoverySystem.
    const stats = this.game?.discoverySystem.getDiscoveryStats();
    this.notifications.showDiscovery(location, points, stats?.discovered, stats?.total);
  }

  /**
   * "Which hostel have you been allotted?" Calls onPick(location), or
   * onPick(null) if the player closes it without choosing.
   */
  showHostelChooser(choices, onPick) {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content) return;

    soundManager.playMenuOpen();
    const escape = (text) => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    content.innerHTML = `
      <div class="frame-wrp" style="max-width: 520px;">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-hostel">×</button>
          <div class="frame pixel-corners">
            <h2 class="big-title" style="font-size: 12px;">🏠 Your hostel</h2>
            <p class="hostel-chooser-intro">Your student ID is ready. Which hostel have you been allotted?</p>
            <div class="hostel-chooser-list">
              ${choices.map(loc => `
                <button type="button" class="nes-btn hostel-choice" data-hostel-id="${loc.id}">
                  <strong>${escape(loc.name)}</strong>
                  <span>${escape(loc.shortName && loc.shortName !== loc.name ? loc.shortName + ' · ' : '')}Building ${loc.id}</span>
                </button>
              `).join('')}
            </div>
            <p class="hostel-chooser-note">You can't change this later in this save.</p>
          </div>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');

    let answered = false;
    const finish = (loc) => {
      if (answered) return;
      answered = true;
      modal.classList.add('hidden');
      onPick(loc);
    };
    document.getElementById('btn-close-hostel')?.addEventListener('click', () => {
      soundManager.playMenuClose();
      finish(null);
    });
    content.querySelectorAll('.hostel-choice').forEach(btn => {
      btn.addEventListener('click', () => {
        soundManager.playBtnClick();
        finish(choices.find(l => l.id === Number(btn.dataset.hostelId)) || null);
      });
    });
    content.querySelector('.hostel-choice')?.focus();
  }

  /** Brief "Saved" chip after an autosave (at most every 8 s, so it doesn't flicker). */
  flashSaved() {
    const now = Date.now();
    if (now - this.lastSavedFlash < 8000) return;
    this.lastSavedFlash = now;
    let chip = document.getElementById('save-indicator');
    if (!chip) {
      chip = document.createElement('div');
      chip.id = 'save-indicator';
      chip.setAttribute('aria-hidden', 'true'); // visual only; autosaves are too frequent to announce
      chip.textContent = '💾 Saved';
      document.getElementById('game-app')?.appendChild(chip);
    }
    chip.classList.remove('show');
    void chip.offsetWidth; // restart the animation
    chip.classList.add('show');
  }

  showQuestCompletedToast(quest, points, totalScore) {
    // The quest-complete sound is already played by QuestSystem.
    this.showToast(`🏆 Quest Complete: ${quest.title} (+${points} pts)`, 'success');
  }

  // --------------------------------------------------------------------------
  // Academic Schools & Technology modal
  // --------------------------------------------------------------------------
  showTechModal() {
    const modal = document.getElementById('tech-modal');
    if (!modal) return;

    soundManager.playMenuOpen();
    modal.innerHTML = `
      <div class="modal-backdrop"></div>
      <div class="frame-wrp">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-tech">×</button>
          <div class="frame pixel-corners">
            <h2 class="big-title">Academic Schools &amp; Technology</h2>
            <p style="font-size: 8px; color: #94a3b8; text-align: center; margin-bottom: 20px; line-height: 1.6;">
              The University of Hyderabad is an Institution of Eminence (IoE), with schools across the sciences, humanities, arts and social sciences.
            </p>

            <div class="tech-stack">
              <!-- SCIS -->
              <div class="tech-card">
                <div class="logo">💻</div>
                <div class="texts">
                  <h3 class="title">School of Computer and Information Sciences (#45)</h3>
                  <div class="desc">Artificial Intelligence, Machine Learning, Systems &amp; Web Technologies</div>
                  <p>
                    Leading center for Artificial Intelligence, Natural Language Processing, Computer Vision, Cybersecurity, and Distributed Cloud Systems.
                  </p>
                  <button type="button" class="nes-btn is-primary btn-tech-quiz" data-quiz="computer_science">
                    Take CS Pop Quiz
                  </button>
                  <button type="button" class="nes-btn is-success btn-tech-warp" data-warp="45">
                    🚀 Warp to SCIS
                  </button>
                </div>
              </div>

              <!-- SMS -->
              <div class="tech-card">
                <div class="logo">📈</div>
                <div class="texts">
                  <h3 class="title">School of Management Studies</h3>
                  <div class="desc">MBA programmes in management</div>
                  <p>
                    Not on the game map yet: its building will be added when the map is rebuilt from real survey data.
                  </p>
                  <button type="button" class="nes-btn is-primary btn-tech-quiz" data-quiz="management">
                    Take Business Strategy Quiz
                  </button>
                </div>
              </div>

              <!-- SLS -->
              <div class="tech-card">
                <div class="logo">🔬</div>
                <div class="texts">
                  <h3 class="title">School of Life Sciences (SLS) (#3)</h3>
                  <div class="desc">Five departments, from Biochemistry to Systems &amp; Computational Biology</div>
                  <p>
                    Biochemistry, Plant Sciences, Animal Biology, Biotechnology &amp; Bioinformatics, and Systems &amp; Computational Biology, next to the ASPIRE BioNEST incubator.
                  </p>
                  <button type="button" class="nes-btn is-primary btn-tech-quiz" data-quiz="life_sciences">
                    Take Biology Quiz
                  </button>
                  <button type="button" class="nes-btn is-success btn-tech-warp" data-warp="3">
                    🚀 Warp to SLS
                  </button>
                </div>
              </div>

              <!-- IGM Library -->
              <div class="tech-card">
                <div class="logo">📚</div>
                <div class="texts">
                  <h3 class="title">Indira Gandhi Memorial Library (#51)</h3>
                  <div class="desc">Around 4 lakh volumes, digital resources &amp; reading halls</div>
                  <p>
                    Open round the clock from Monday to Saturday, with a 24/7 Annex Reading Hall.
                  </p>
                  <button type="button" class="nes-btn is-success btn-tech-warp" data-warp="51">
                    🚀 Warp to Library
                  </button>
                </div>
              </div>
            </div>

            <div style="margin-top: 24px;">
              <h4 style="font-size: 10px; color: #facc15; margin-bottom: 12px;">Other Centers &amp; Key Laboratories</h4>
              <ul class="other-skills-list">
                <li>ASPIRE BioNEST Startup Incubator</li>
                <li>Centre for Neural and Cognitive Sciences (CNCS)</li>
                <li>Centre for Advanced Studies in Electronics Science and Technology (CASEST)</li>
                <li>Centre for Earth, Ocean and Atmospheric Sciences (CEOAS)</li>
                <li>Centre for Nano Technology (CNT)</li>
                <li>C.R. Rao Advanced Institute of Mathematics, Statistics and Computer Science (AIMSCS)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    document.getElementById('btn-close-tech')?.addEventListener('click', () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    });

    modal.querySelectorAll('.btn-tech-quiz').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const quizKey = e.target.getAttribute('data-quiz');
        modal.classList.add('hidden');
        if (this.game && this.game.quizQuestions[quizKey]) {
          this.showQuizModal(this.game.quizQuestions[quizKey]);
        }
      });
    });

    modal.querySelectorAll('.btn-tech-warp').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const locId = parseInt(e.target.getAttribute('data-warp'));
        modal.classList.add('hidden');
        if (this.game) this.game.fastTravelTo(locId);
      });
    });
  }

  // --------------------------------------------------------------------------
  // About modal
  // --------------------------------------------------------------------------
  showAboutModal() {
    const modal = document.getElementById('about-modal');
    if (!modal) return;

    soundManager.playMenuOpen();
    modal.innerHTML = `
      <div class="modal-backdrop"></div>
      <div class="frame-wrp">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-about">×</button>
          <div class="frame pixel-corners">
            <h2 class="big-title">About UoH Adventure</h2>

            <div class="text-block project-credits">
              <p>UoH Adventure is an unofficial, non-commercial fan game. The University of Hyderabad has no affiliation with or role in endorsing or sponsoring the game. Characters and campus activities are fictional, and the map is simplified.</p>
              <p>Credits for the map research include <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>. Font licences are available for
                <a href="${import.meta.env.BASE_URL}licenses/OFL-PressStart2P.txt">Press Start 2P</a>,
                <a href="${import.meta.env.BASE_URL}licenses/OFL-Inter.txt">Inter</a> and
                <a href="${import.meta.env.BASE_URL}licenses/OFL-SpaceGrotesk.txt">Space Grotesk</a>.
              </p>
              <p>Send corrections or removal requests via the <a href="https://github.com/Jetmax1/UOH-Game/issues">project issue tracker</a>.</p>
              <p>Students can find counselling through <a href="https://www.uohyd.ac.in/students/services">University of Hyderabad Student Services</a>.</p>
            </div>
            
            <div class="heritage-profile-box">
              <div class="heritage-icon-big">🏛️</div>
              <div class="heritage-info">
                <h3>University of Hyderabad (UoH)</h3>
                <div class="sub">Institution of Eminence · Central University · Hyderabad, India</div>
              </div>
            </div>

            <div class="heritage-stat-grid">
              <div class="stat-chip">
                <div class="val">2,300</div>
                <div class="lbl">Acres of Lush Campus</div>
              </div>
              <div class="stat-chip">
                <div class="val">${this.game?.locations?.length || 95}</div>
                <div class="lbl">Indexed Landmarks</div>
              </div>
              <div class="stat-chip">
                <div class="val">6</div>
                <div class="lbl">Lakes &amp; Dams to Find</div>
              </div>
              <div class="stat-chip">
                <div class="val">1974</div>
                <div class="lbl">Year Established</div>
              </div>
            </div>

            <div class="text-block">
              <strong style="color: #60a5fa; display: block; margin-bottom: 6px;">Lush Ecosystem &amp; Prehistoric Rock Formations</strong>
              The campus sits on the ancient granite of the Deccan Plateau. Its rock formations include the heritage <strong>Mushroom Rock (#27)</strong>, and a megalithic site near the main gate dates to around 2000 BC.
            </div>

            <div class="text-block">
              <strong style="color: #60a5fa; display: block; margin-bottom: 6px;">Vibrant Campus Life &amp; Night Culture</strong>
              Student life runs on hostel messes, chai at Sukoon Canteen (Gops) and late-night snacks at the South Complex. From Sukoon, the annual cultural festival, to bouldering on the campus rocks, UoH is a living academic city.
            </div>

            <div style="text-align: center; margin-top: 20px;">
              <button type="button" class="nes-btn is-primary" id="btn-about-open-map">
                🗺️ Explore Full Campus Radar Map
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    document.getElementById('btn-close-about')?.addEventListener('click', () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    });

    document.getElementById('btn-about-open-map')?.addEventListener('click', () => {
      modal.classList.add('hidden');
      this.toggleCampusMap();
    });
  }

  showLocationInfo(location) {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content) return;

    soundManager.playMenuOpen();
    const isDisc = this.game.discoverySystem.isDiscovered(location.id);

    content.innerHTML = `
      <div class="frame-wrp" style="max-width: 500px;">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-loc-modal">×</button>
          <div class="frame pixel-corners">
            <h3 style="font-size: 12px; color: #f87171; margin-bottom: 8px;">#${location.id} ${location.name}</h3>
            <div style="font-size: 7px; color: #facc15; margin-bottom: 12px; text-transform: uppercase;">
              Category: ${location.category} · Section: ${location.section?.toUpperCase()}
            </div>
            <p style="font-size: 8px; font-family: var(--body-font); line-height: 1.5; color: #cbd5e1; margin-bottom: 12px;">
              ${location.description}
            </p>
            <div style="background: #1e293b; border: 2px solid #000; padding: 10px; font-size: 8px; color: #fef08a; margin-bottom: 16px;">
              💡 <strong>Campus Trivia:</strong> ${location.trivia}
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 7px; color: ${isDisc ? '#86efac' : '#94a3b8'};">
                ${isDisc ? '✅ Discovered' : '❓ Undiscovered'}
              </span>
              <button class="nes-btn is-primary" id="btn-loc-ok">Got it</button>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    const closeHandler = () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    };
    document.getElementById('btn-close-loc-modal')?.addEventListener('click', closeHandler);
    document.getElementById('btn-loc-ok')?.addEventListener('click', closeHandler);
  }

  showSleepTransition(onWakeCallback) {
    const overlay = document.getElementById('sleep-overlay');
    if (!overlay) {
      if (onWakeCallback) onWakeCallback();
      return;
    }

    overlay.classList.remove('hidden');
    overlay.style.opacity = '1';

    setTimeout(() => {
      if (onWakeCallback) onWakeCallback();
      setTimeout(() => {
        overlay.style.opacity = '0';
        setTimeout(() => overlay.classList.add('hidden'), 600);
      }, 1000);
    }, 1200);
  }

  toggleDiscoveryBook() {
    this.discoveryBookUI.toggle();
  }

  toggleCampusMap() {
    this.campusMapUI.toggle();
  }

  toggleQuestsModal() {
    this.discoveryBookUI.toggleToQuests();
  }

  toggleSettings() {
    this.settingsUI.toggle();
  }

  showNoticeBoard(noticeData) {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content) return;

    soundManager.playPageFlip();

    const bulletsHtml = (noticeData.noticeText || []).map(t => `<li style="margin-bottom: 8px; line-height: 1.5; color: #f8fafc;">${t}</li>`).join('');

    content.innerHTML = `
      <div class="frame-wrp" style="max-width: 580px;">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-notice-modal">×</button>
          <div class="frame pixel-corners" style="background: #0f172a; border-color: #f59e0b;">
            <div style="display: flex; align-items: center; gap: 8px; border-bottom: 2px solid #334155; padding-bottom: 8px; margin-bottom: 12px;">
              <span style="font-size: 20px;">📋</span>
              <div>
                <h3 style="font-size: 11px; color: #facc15; margin: 0;">${noticeData.noticeTitle || 'Official Notice Board'}</h3>
                <span style="font-size: 7px; color: #94a3b8;">${noticeData.noticeSubtitle || 'Campus Circular'}</span>
              </div>
            </div>
            <div style="background: rgba(30, 41, 59, 0.8); border: 2px solid #000; padding: 14px; margin-bottom: 16px; max-height: 280px; overflow-y: auto;">
              <ul style="font-size: 8px; font-family: var(--body-font); list-style-type: none; padding: 0; margin: 0;">
                ${bulletsHtml}
              </ul>
            </div>
            <div style="text-align: right;">
              <button class="nes-btn is-primary" id="btn-notice-ok">Close Circular</button>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    const closeHandler = () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    };
    document.getElementById('btn-close-notice-modal')?.addEventListener('click', closeHandler);
    document.getElementById('btn-notice-ok')?.addEventListener('click', closeHandler);
  }

  showBookModal(bookData) {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content) return;

    soundManager.playPageFlip();

    content.innerHTML = `
      <div class="frame-wrp" style="max-width: 580px;">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-book-modal">×</button>
          <div class="frame pixel-corners" style="background: #1e1b4b; border-color: #818cf8;">
            <div style="display: flex; align-items: center; gap: 8px; border-bottom: 2px solid #312e81; padding-bottom: 8px; margin-bottom: 12px;">
              <span style="font-size: 20px;">📚</span>
              <div>
                <h3 style="font-size: 11px; color: #a5b4fc; margin: 0;">${bookData.bookTitle || 'Library Manuscript'}</h3>
                <span style="font-size: 7px; color: #cbd5e1;">University Reference Volume</span>
              </div>
            </div>
            <div style="background: #0f172a; border: 2px solid #000; padding: 14px; margin-bottom: 16px; max-height: 280px; overflow-y: auto;">
              <p style="font-size: 8px; font-family: var(--body-font); line-height: 1.7; color: #f1f5f9; margin: 0;">
                ${bookData.bookText || 'An ancient academic volume containing rich campus history and discoveries.'}
              </p>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 7px; color: #818cf8;">📖 Reading Volume</span>
              <button class="nes-btn is-primary" id="btn-book-ok">Return Book to Shelf</button>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    const closeHandler = () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    };
    document.getElementById('btn-close-book-modal')?.addEventListener('click', closeHandler);
    document.getElementById('btn-book-ok')?.addEventListener('click', closeHandler);
  }

  showCanteenMenuModal(menuData) {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content) return;

    soundManager.playMenuOpen();

    const itemsHtml = (menuData.menuItems || []).map((item, idx) => {
      const priceNum = parseInt(item.price ? item.price.replace(/[^\d]/g, '') : '25', 10) || 25;
      const energyGain = Math.round(priceNum * 0.75);

      return `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; background: #0f172a; border: 2px solid #000; padding: 10px; margin-bottom: 8px; border-radius: 4px;">
          <div style="flex: 1;">
            <strong style="font-size: 8px; color: #facc15; display: block; margin-bottom: 4px;">${item.name}</strong>
            <span style="font-size: 7px; color: #94a3b8; font-family: var(--body-font);">${item.desc || 'Fresh campus food preparation.'}</span>
            ${isEnabled('energyMeter') ? `<div style="font-size: 6px; color: #38bdf8; margin-top: 4px; font-weight: bold;">⚡ Restores +${energyGain}% Energy</div>` : ''}
          </div>
          <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px;">
            <span class="chip" style="background: #16a34a; color: #fff; font-size: 8px; font-weight: bold;">₹${priceNum}</span>
            <button class="nes-btn is-success btn-buy-food" data-item-name="${item.name}" data-price="${priceNum}" data-energy="${energyGain}" style="font-size: 6px; padding: 2px 6px;">BUY &amp; EAT</button>
          </div>
        </div>
      `;
    }).join('');

    content.innerHTML = `
      <div class="frame-wrp" style="max-width: 600px;">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-menu-modal">×</button>
          <div class="frame pixel-corners" style="background: #451a03; border-color: #f59e0b;">
            <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #78350f; padding-bottom: 8px; margin-bottom: 12px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 20px;">☕</span>
                <div>
                  <h3 style="font-size: 11px; color: #fde047; margin: 0;">${menuData.menuTitle || 'Canteen Menu'}</h3>
                  <span style="font-size: 7px; color: #fdba74;">${menuData.menuSubtitle || 'Fresh Food & Beverages'}</span>
                </div>
              </div>
              <div style="font-size: 8px; color: #facc15; font-weight: bold;">Wallet: ₹${this.game?.studentStats?.money || 0}</div>
            </div>
            <div style="max-height: 290px; overflow-y: auto; margin-bottom: 16px; padding-right: 4px;">
              ${itemsHtml}
            </div>
            <div style="text-align: right;">
              <button class="nes-btn is-warning" id="btn-menu-ok">Close Menu</button>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    const closeHandler = () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    };
    document.getElementById('btn-close-menu-modal')?.addEventListener('click', closeHandler);
    document.getElementById('btn-menu-ok')?.addEventListener('click', closeHandler);

    content.querySelectorAll('.btn-buy-food').forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.itemName;
        const price = parseInt(btn.dataset.price, 10);
        const energy = parseInt(btn.dataset.energy, 10);

        if (this.game?.studentStats) {
          if (this.game.studentStats.canAfford(price)) {
            this.game.studentStats.spendMoney(price, `Bought ${name}`);
            this.game.studentStats.restoreEnergy(energy, `Ate ${name}`);
            soundManager.playLevelUp();
            this.showToast(isEnabled('energyMeter')
              ? `☕ Purchased & Ate ${name}! Restored +${energy}% Energy ⚡ (Spent ₹${price})`
              : `☕ You bought and enjoyed ${name}. (Spent ₹${price})`, 'success');
            this.showCanteenMenuModal(menuData); // refresh wallet display
          } else {
            this.showToast(`❌ Insufficient funds! ${name} costs ₹${price} (You have ₹${this.game.studentStats.money})`, 'error');
          }
        }
      });
    });
  }

  showExamineModal(objData) {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content) return;

    soundManager.playInteract();

    const title = objData.examineTitle || objData.boardTitle || objData.label;
    const text = objData.examineText || objData.boardText || 'An impressive piece of university infrastructure.';

    content.innerHTML = `
      <div class="frame-wrp" style="max-width: 520px;">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-examine-modal">×</button>
          <div class="frame pixel-corners" style="background: #0f172a; border-color: #38bdf8;">
            <div style="display: flex; align-items: center; gap: 8px; border-bottom: 2px solid #334155; padding-bottom: 8px; margin-bottom: 12px;">
              <span style="font-size: 20px;">🔍</span>
              <div>
                <h3 style="font-size: 10px; color: #38bdf8; margin: 0;">${title}</h3>
                <span style="font-size: 7px; color: #94a3b8;">Detailed Inspection</span>
              </div>
            </div>
            <div style="background: #1e293b; border: 2px solid #000; padding: 12px; margin-bottom: 16px;">
              <p style="font-size: 8px; font-family: var(--body-font); line-height: 1.6; color: #f8fafc; margin: 0;">
                ${text}
              </p>
            </div>
            <div style="text-align: right;">
              <button class="nes-btn is-primary" id="btn-examine-ok">Close</button>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    const closeHandler = () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    };
    document.getElementById('btn-close-examine-modal')?.addEventListener('click', closeHandler);
    document.getElementById('btn-examine-ok')?.addEventListener('click', closeHandler);
  }

  showBuildingEntryBanner(buildingName, floorLabel = '1F') {
    this.showToast(`🏛️ Entering: ${buildingName} (${floorLabel})`, 'discovery');
  }

  showNPCDialog(npc) {
    this.dialogUI.show(npc);
  }

  showQuizModal(quizSet, onCompleteCallback) {
    this.quizUI.startQuiz(quizSet, onCompleteCallback);
  }

  // ==========================================================================
  // MULTIPLAYER & UNIVERSITY RPG UI METHODS
  // ==========================================================================

  initChatDock() {
    const dock = document.getElementById('campus-chat-dock');
    const form = document.getElementById('chat-form');
    const input = document.getElementById('chat-input');
    const toggleBtn = document.getElementById('btn-toggle-chat');
    const tabBtns = document.querySelectorAll('.chat-tab-btn');

    if (!dock) return;

    // Toggle Minimize
    toggleBtn?.addEventListener('click', () => {
      dock.classList.toggle('minimized');
      const isMin = dock.classList.contains('minimized');
      toggleBtn.textContent = isMin ? '+' : '−';
      toggleBtn.title = isMin ? 'Expand Chat' : 'Minimize Chat';
    });

    // Channel Switching
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const channel = btn.dataset.channel;
        if (this.game?.chatSystem) {
          this.game.chatSystem.setChannel(channel);
          this.refreshChatMessages();
        }
      });
    });

    // Send Form
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input || !this.game?.chatSystem) return;
      const text = input.value.trim();
      if (!text) return;

      const prog = this.game.progression;
      const club = this.game.clubSystem?.getCurrentClubData();

      const msg = this.game.chatSystem.sendMessage(prog.studentName, text, this.game.chatSystem.activeChannel, {
        title: prog.activeTitle,
        club: club ? club.shortName : ''
      });

      if (msg) {
        this.game.networkManager.broadcastChat(text, this.game.chatSystem.activeChannel);
        this.game.player.showSpeech(text);
        input.value = '';
        input.blur();
      }
    });

    // Wire chat message receiver
    if (this.game?.chatSystem) {
      this.game.chatSystem.onMessageReceived = (msg) => {
        this.appendChatMessage(msg);
        soundManager.playChatBlip();
      };
    }
  }

  refreshChatMessages() {
    const container = document.getElementById('chat-messages-container');
    if (!container || !this.game?.chatSystem) return;

    container.innerHTML = '';
    const messages = this.game.chatSystem.getMessages(this.game.chatSystem.activeChannel);
    for (const msg of messages) {
      this.appendChatMessage(msg);
    }
  }

  appendChatMessage(msg) {
    const container = document.getElementById('chat-messages-container');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `chat-msg ${msg.isSystem ? 'system' : ''}`;

    if (msg.isSystem) {
      el.innerHTML = `<span class="msg-text">${msg.text}</span>`;
    } else {
      el.innerHTML = `
        <span class="msg-time">[${msg.timestamp}]</span>
        <strong class="msg-sender">${msg.sender}:</strong>
        <span class="msg-text">${msg.text}</span>
      `;
    }

    container.appendChild(el);
    container.scrollTop = container.scrollHeight;
  }

  initEmoteTray() {
    const tray = document.getElementById('emote-tray-bar');
    if (!tray) return;

    tray.querySelectorAll('.emote-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const emoteId = btn.dataset.emote;
        if (this.game?.socialSystem) {
          this.game.socialSystem.triggerEmote(emoteId);
          tray.classList.add('hidden');
        }
      });
    });
  }

  toggleEmoteBar() {
    const tray = document.getElementById('emote-tray-bar');
    if (tray) {
      tray.classList.toggle('hidden');
      soundManager.playBtnClick();
    }
  }

  // 1. Official Student ID Card Modal
  showStudentProfile(studentData = null) {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content) return;

    soundManager.playMenuOpen();

    const isLocal = !studentData;
    const prog = isLocal ? this.game?.progression : studentData;
    const club = isLocal ? this.game?.clubSystem?.getCurrentClubData() : { name: studentData.club || 'Independent', role: studentData.title || 'Student' };
    const summary = isLocal ? prog.getProfileSummary(club) : {
      studentName: studentData.name,
      studentId: studentData.id || 'UOH-2024-STUDENT',
      department: studentData.department || 'School of Computer Sciences',
      year: '2nd Year',
      level: studentData.level || 1,
      xp: 450,
      xpNeeded: 800,
      reputation: studentData.reputation || 150,
      activeTitle: studentData.title || 'Student',
      unlockedTitles: [studentData.title || 'Student', 'Freshman', 'Campus Explorer'],
      clubName: studentData.club || 'Independent Student',
      clubRole: 'Active Member',
      achievements: [
        { name: 'Campus Explorer', icon: '🌲', description: 'Explored major campus landmarks' },
        { name: 'Quiz Initiate', icon: '⚡', description: 'Participated in university quiz blitz' }
      ]
    };

    const xpPct = Math.min(100, Math.round((summary.xp / summary.xpNeeded) * 100));

    content.innerHTML = `
      <div class="frame-wrp" style="max-width: 600px;">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-profile">×</button>
          <div class="student-id-card pixel-corners">
            <!-- Header -->
            <div class="student-id-header">
              <div class="student-id-seal">🏛️</div>
              <div class="student-id-univ">
                <h2>UNIVERSITY OF HYDERABAD</h2>
                <span>OFFICIAL STUDENT IDENTIFICATION &amp; RPG IDENTITY</span>
              </div>
              <div style="text-align: right;">
                <span style="font-size: 7px; color: #facc15; font-weight: bold;">⭐ ${summary.reputation} REP</span>
              </div>
            </div>

            <!-- Body Profile -->
            <div class="student-id-body">
              <div class="student-avatar-box">
                <div class="student-avatar-img">🎓</div>
                <div style="font-size: 7px; font-weight: bold; color: #38bdf8;">LVL ${summary.level}</div>
                <div class="student-id-num">${summary.studentId}</div>
              </div>
              <div>
                <div class="student-details-grid">
                  <div>
                    <div class="student-prop-label">Full Name</div>
                    <div class="student-prop-val">${summary.studentName}</div>
                  </div>
                  <div>
                    <div class="student-prop-label">Active Title</div>
                    <div class="student-prop-val" style="color: #facc15;">🏷️ ${summary.activeTitle}</div>
                  </div>
                  <div>
                    <div class="student-prop-label">Department</div>
                    <div class="student-prop-val">${summary.department}</div>
                  </div>
                  <div>
                    <div class="student-prop-label">Registered Club</div>
                    <div class="student-prop-val" style="color: #34d399;">🏛️ ${summary.clubName}</div>
                  </div>
                </div>

                <!-- XP Bar -->
                <div class="student-xp-bar-wrap">
                  <div class="student-xp-header">
                    <span style="color: #94a3b8;">Level Progression</span>
                    <span style="color: #38bdf8; font-weight: bold;">${summary.xp} / ${summary.xpNeeded} XP (${xpPct}%)</span>
                  </div>
                  <div class="student-xp-track">
                    <div class="student-xp-fill" style="width: ${xpPct}%;"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Achievements -->
            <div style="border-top: 1px solid #334155; padding-top: 10px;">
              <div style="font-size: 7px; color: #facc15; font-weight: bold; margin-bottom: 6px;">
                🏆 UNLOCKED HONORS &amp; ACHIEVEMENTS (${summary.achievements.length})
              </div>
              <div class="student-achievements-list">
                ${summary.achievements.length === 0 ? '<div style="font-size: 7px; color: #64748b;">No achievements unlocked yet. Explore campus landmarks and join events!</div>' : ''}
                ${summary.achievements.map(a => `
                  <div class="student-achieve-card">
                    <span class="student-achieve-icon">${a.icon || '🏆'}</span>
                    <div>
                      <div class="student-achieve-name">${a.name}</div>
                      <div style="font-size: 6px; color: #94a3b8;">${a.description}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <div style="margin-top: 14px; text-align: right;">
              <button class="nes-btn is-primary" id="btn-profile-ok">Done</button>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    const close = () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    };
    document.getElementById('btn-close-profile')?.addEventListener('click', close);
    document.getElementById('btn-profile-ok')?.addEventListener('click', close);
  }

  // 2. University Clubs Modal
  showClubModal() {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content || !this.game?.clubSystem) return;

    soundManager.playMenuOpen();

    const clubs = this.game.clubSystem.getAllClubs();
    const currentClub = this.game.clubSystem.getCurrentClubData();

    content.innerHTML = `
      <div class="frame-wrp" style="max-width: 680px;">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-club">×</button>
          <div class="frame pixel-corners" style="background: #0f172a; border-color: #10b981;">
            <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #334155; padding-bottom: 8px; margin-bottom: 12px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 24px;">🏛️</span>
                <div>
                  <h3 style="font-size: 10px; color: #10b981; margin: 0;">UNIVERSITY CLUBS &amp; SOCIETIES</h3>
                  <span style="font-size: 7px; color: #94a3b8;">Join a campus club, complete weekly missions, and earn ranks!</span>
                </div>
              </div>
              ${currentClub ? `<div style="background: #065f46; border: 1px solid #10b981; padding: 4px 8px; font-size: 7px; color: #6ee7b7; font-weight: bold;">Registered: ${currentClub.shortName} (${currentClub.role})</div>` : ''}
            </div>

            <!-- Clubs List Grid -->
            <div class="clubs-grid">
              ${clubs.map(c => {
                const isJoined = currentClub && currentClub.id === c.id;
                return `
                  <div class="club-card ${isJoined ? 'joined' : ''}">
                    <div class="club-card-header">
                      <span class="club-card-icon">${c.icon}</span>
                      <div>
                        <h4 class="club-card-title">${c.name}</h4>
                        <span style="font-size: 6px; color: #94a3b8;">HQ: ${c.hqName}</span>
                      </div>
                    </div>
                    <div class="club-card-desc">${c.description}</div>
                    <div style="font-size: 6px; color: #facc15;">Lead: ${c.leadNpc}</div>
                    <div>
                      ${isJoined
                        ? `<button class="nes-btn is-disabled" style="width: 100%; font-size: 7px;" disabled>✓ ACTIVE CLUB</button>`
                        : `<button class="nes-btn is-success btn-join-club" data-club-id="${c.id}" style="width: 100%; font-size: 7px;">JOIN CLUB</button>`
                      }
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <!-- Active Club Missions if Joined -->
            ${currentClub ? `
              <div class="club-missions-wrap">
                <div style="font-size: 8px; color: #10b981; font-weight: bold; margin-bottom: 6px;">
                  📋 WEEKLY CLUB MISSIONS (${currentClub.shortName})
                </div>
                ${currentClub.missions.map(m => `
                  <div class="club-mission-item ${m.completed ? 'completed' : ''}">
                    <div>
                      <strong>${m.title}:</strong> ${m.desc}
                    </div>
                    <div>
                      <span style="color: #facc15;">+${m.rewardXp} XP</span> · 
                      <span style="color: ${m.completed ? '#34d399' : '#94a3b8'}; font-weight: bold;">
                        [${m.currentCount}/${m.targetCount}] ${m.completed ? '✓ DONE' : ''}
                      </span>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            <div style="margin-top: 14px; text-align: right;">
              <button class="nes-btn is-primary" id="btn-club-ok">Close</button>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    const close = () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    };
    document.getElementById('btn-close-club')?.addEventListener('click', close);
    document.getElementById('btn-club-ok')?.addEventListener('click', close);

    content.querySelectorAll('.btn-join-club').forEach(btn => {
      btn.addEventListener('click', () => {
        const clubId = btn.dataset.clubId;
        this.game.clubSystem.joinClub(clubId);
        this.showClubModal(); // Re-render
      });
    });
  }

  // 3. Social & Friends Modal
  showSocialModal() {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content || !this.game?.socialSystem) return;

    soundManager.playMenuOpen();

    const friends = this.game.socialSystem.getFriends();
    const party = this.game.socialSystem.getParty();

    content.innerHTML = `
      <div class="frame-wrp" style="max-width: 580px;">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-social">×</button>
          <div class="frame pixel-corners" style="background: #0f172a; border-color: #f59e0b;">
            <div style="display: flex; align-items: center; gap: 8px; border-bottom: 2px solid #334155; padding-bottom: 8px; margin-bottom: 12px;">
              <span style="font-size: 24px;">👥</span>
              <div>
                <h3 style="font-size: 10px; color: #f59e0b; margin: 0;">CAMPUS FRIENDS &amp; PARTY SQUAD</h3>
                <span style="font-size: 7px; color: #94a3b8;">Stay connected with fellow campus students and form squads!</span>
              </div>
            </div>

            <!-- Party Status -->
            <div style="background: #1e293b; border: 2px solid #334155; padding: 10px; border-radius: 4px; margin-bottom: 14px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <span style="font-size: 8px; color: #38bdf8; font-weight: bold;">
                  🤝 PARTY SQUAD: ${party.inParty ? party.partyName : 'Not in a Party'}
                </span>
                ${party.inParty ? `<button class="nes-btn is-error" id="btn-leave-party" style="font-size: 6px; padding: 2px 6px;">LEAVE SQUAD</button>` : ''}
              </div>
              <div style="font-size: 7px; color: #94a3b8; font-family: var(--body-font);">
                ${party.inParty
                  ? party.members.map(m => `• ${m.name} (Lvl ${m.level}) ${m.isLeader ? '👑 Leader' : ''}`).join('<br>')
                  : 'Approach any campus student and press [E] to invite them to a squad!'}
              </div>
            </div>

            <!-- Friends List -->
            <div style="font-size: 8px; color: #facc15; font-weight: bold; margin-bottom: 8px;">
              CAMPUS FRIENDS DIRECTORY (${friends.length})
            </div>
            <div class="friends-list">
              ${friends.length === 0 ? '<div style="font-size: 7px; color: #64748b;">No friends added yet. Walk up to other students and select Add Friend!</div>' : ''}
              ${friends.map(f => `
                <div class="friend-item">
                  <div class="friend-left">
                    <div class="friend-online-dot ${f.isOnline ? 'online' : ''}"></div>
                    <div>
                      <div class="friend-info-name">${f.name} · Lvl ${f.level}</div>
                      <div class="friend-info-sub">${f.title} · ${f.club} · Section: ${f.section.toUpperCase()}</div>
                    </div>
                  </div>
                  <div class="friend-actions">
                    <button class="nes-btn is-primary btn-friend-profile" data-fid="${f.id}" style="font-size: 6px; padding: 4px 6px;">PROFILE</button>
                    <button class="nes-btn is-warning btn-friend-invite" data-fid="${f.id}" style="font-size: 6px; padding: 4px 6px;">INVITE</button>
                  </div>
                </div>
              `).join('')}
            </div>

            <div style="margin-top: 14px; text-align: right;">
              <button class="nes-btn is-primary" id="btn-social-ok">Close</button>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    const close = () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    };
    document.getElementById('btn-close-social')?.addEventListener('click', close);
    document.getElementById('btn-social-ok')?.addEventListener('click', close);

    document.getElementById('btn-leave-party')?.addEventListener('click', () => {
      this.game.socialSystem.leaveParty(this.game.networkManager.localId);
      this.showSocialModal();
    });

    content.querySelectorAll('.btn-friend-invite').forEach(btn => {
      btn.addEventListener('click', () => {
        const fid = btn.dataset.fid;
        const target = friends.find(f => f.id === fid);
        if (target) {
          if (!this.game.socialSystem.party.inParty) {
            this.game.socialSystem.createParty(this.game.progression.getProfileSummary());
          }
          this.game.socialSystem.inviteToParty(target);
          this.showToast(`🤝 Invited ${target.name} to Party Squad!`, 'success');
          this.showSocialModal();
        }
      });
    });
  }

  // 4. Student Interaction Modal (Context Menu when pressing [E] on another student)
  showStudentInteractionModal(student, actions) {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content) return;

    soundManager.playMenuOpen();

    content.innerHTML = `
      <div class="frame-wrp" style="max-width: 440px;">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-student-interact">×</button>
          <div class="frame pixel-corners" style="background: #0f172a; border-color: #38bdf8;">
            <div style="display: flex; align-items: center; gap: 10px; border-bottom: 2px solid #334155; padding-bottom: 10px; margin-bottom: 12px;">
              <div style="font-size: 28px; background: #1e293b; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border: 2px solid #38bdf8; border-radius: 4px;">
                🎓
              </div>
              <div>
                <h3 style="font-size: 9px; color: #38bdf8; margin: 0 0 2px 0;">${student.name}</h3>
                <span style="font-size: 7px; color: #facc15; font-weight: bold;">${student.isAi ? 'Campus NPC' : `Lvl ${student.level}`} · ${student.title}</span>
                <div style="font-size: 6px; color: #94a3b8;">${student.club} · ${student.department || 'School of Computer Sciences'}</div>
              </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              <button class="nes-btn is-primary" id="btn-std-talk" style="font-size: 7px;">
                💬 TALK / GREET STUDENT
              </button>
              ${isEnabled('squads') ? `
              <button class="nes-btn is-success" id="btn-std-profile" style="font-size: 7px;">
                🎓 VIEW STUDENT ID PROFILE
              </button>
              <button class="nes-btn is-warning" id="btn-std-party" style="font-size: 7px;">
                🤝 INVITE TO SQUAD / PARTY
              </button>
              <button class="nes-btn" id="btn-std-friend" style="font-size: 7px;">
                👥 ADD TO FRIENDS LIST
              </button>` : ''}
              ${isEnabled('campusEvents') ? `
              <button class="nes-btn is-error" id="btn-std-challenge" style="font-size: 7px;">
                ⚡ START A CAMPUS EVENT
              </button>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    const close = () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    };
    document.getElementById('btn-close-student-interact')?.addEventListener('click', close);

    document.getElementById('btn-std-talk')?.addEventListener('click', () => {
      close();
      if (actions.onTalk) actions.onTalk();
    });
    document.getElementById('btn-std-profile')?.addEventListener('click', () => {
      close();
      if (actions.onViewProfile) actions.onViewProfile();
    });
    document.getElementById('btn-std-party')?.addEventListener('click', () => {
      close();
      if (actions.onInviteParty) actions.onInviteParty();
    });
    document.getElementById('btn-std-friend')?.addEventListener('click', () => {
      close();
      if (actions.onAddFriend) actions.onAddFriend();
    });
    document.getElementById('btn-std-challenge')?.addEventListener('click', () => {
      close();
      if (actions.onChallenge) actions.onChallenge();
    });
  }

  showStudentDialogue(student) {
    const greetings = [
      `Hey there! Exploring ${this.game?.worldMap.currentSection.toUpperCase()} Campus? The weather is fantastic today!`,
      `Hi! Have you visited Sukoon Canteen or Mushroom Rock yet? Classic UoH spots.`,
      `Hello! Busy day on campus. Have you found your way around yet?`
    ];
    const pick = greetings[Math.floor(this.game.random() * greetings.length)];

    this.showNPCDialog({
      name: student.name,
      role: student.isAi ? `NPC · ${student.department || 'Student'}` : `Level ${student.level} · ${student.club}`,
      avatar: '🎓',
      dialogue: [pick]
    });
  }

  // 5. Level Up Celebration Modal
  showLevelUpModal(level, title) {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content) return;

    content.innerHTML = `
      <div class="frame-wrp" style="max-width: 460px;">
        <div class="frame-wrp-inner">
          <div class="frame pixel-corners" style="background: #020617; border-color: #facc15; text-align: center; box-shadow: 0 0 30px rgba(250, 204, 21, 0.4);">
            <div style="font-size: 36px; margin-bottom: 6px; animation: pulseBanner 1s infinite;">🎉 🎓 ⭐</div>
            <h2 style="font-size: 14px; color: #facc15; margin: 0 0 4px 0; text-shadow: 2px 2px #000;">LEVEL UP!</h2>
            <div style="font-size: 10px; color: #38bdf8; font-weight: bold; margin-bottom: 8px;">
              YOU ARE NOW LEVEL ${level}!
            </div>
            <div style="background: #0f172a; border: 2px solid #334155; padding: 10px; border-radius: 4px; margin-bottom: 14px;">
              <div style="font-size: 6px; color: #94a3b8; text-transform: uppercase;">Promoted Rank Title</div>
              <div style="font-size: 9px; color: #facc15; font-weight: bold; margin-top: 2px;">🏷️ ${title}</div>
            </div>
            <button class="nes-btn is-success" id="btn-level-up-close" style="font-size: 8px; width: 100%;">
              CONTINUE ADVENTURE
            </button>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    document.getElementById('btn-level-up-close')?.addEventListener('click', () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    });
  }

  // 6. Live Event Banner
  showEventBanner(event, timer) {
    const banner = document.getElementById('campus-event-banner');
    if (!banner) return;

    banner.innerHTML = `
      <span class="event-banner-icon">${event.icon}</span>
      <div class="event-banner-info">
        <span class="event-banner-title">SCHEDULED EVENT: ${event.title}</span>
        <span class="event-banner-sub">${event.desc}</span>
      </div>
      <span class="event-banner-timer" id="event-countdown-display">${timer}s</span>
    `;

    banner.classList.remove('hidden');

    const interval = setInterval(() => {
      timer -= 1;
      const el = document.getElementById('event-countdown-display');
      if (el) el.textContent = `${Math.max(0, timer)}s`;
      if (timer <= 0) {
        clearInterval(interval);
        banner.classList.add('hidden');
      }
    }, 1000);
  }

  showEventActiveUI(event, timer) {
    const widget = document.getElementById('campus-event-widget');
    if (!widget) return;

    widget.innerHTML = `
      <div class="event-widget-header">
        <span class="event-widget-title">${event.icon} ${event.title}</span>
        <span class="event-widget-time" id="event-active-timer">${Math.round(timer)}s</span>
      </div>
      <div class="event-widget-body" id="event-widget-desc">
        ${event.type === 'hunt' ? 'Solve the clues across campus landmarks!' : ''}
        ${event.type === 'quiz' ? 'Answer live trivia questions at Student Centre!' : ''}
        ${event.type === 'sprint' ? 'Pass all checkpoint gates as fast as possible!' : ''}
      </div>
    `;

    widget.classList.remove('hidden');
  }

  showEventResultsModal(event, leaderboard) {
    const widget = document.getElementById('campus-event-widget');
    if (widget) widget.classList.add('hidden');

    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content) return;

    soundManager.playLevelUp();

    content.innerHTML = `
      <div class="frame-wrp" style="max-width: 480px;">
        <div class="frame-wrp-inner">
          <div class="frame pixel-corners" style="background: #0f172a; border-color: #facc15; text-align: center;">
            <div style="font-size: 32px; margin-bottom: 4px;">🏆 🥇 🥈 🥉</div>
            <h2 style="font-size: 11px; color: #facc15; margin: 0 0 4px 0;">EVENT LEADERBOARD</h2>
            <div style="font-size: 8px; color: #94a3b8; margin-bottom: 12px;">${event.title} Podium Results</div>

            <div style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px;">
              ${leaderboard.map(entry => `
                <div style="background: ${entry.rank === 1 ? '#422006' : '#1e293b'}; border: 1px solid ${entry.rank === 1 ? '#facc15' : '#334155'}; padding: 6px 12px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center;">
                  <div style="font-size: 7px; font-weight: bold; color: ${entry.rank === 1 ? '#facc15' : '#f8fafc'};">
                    #${entry.rank} · ${entry.name} (${entry.title})
                  </div>
                  <div style="font-size: 8px; color: #38bdf8; font-weight: bold;">
                    ${entry.score} PTS
                  </div>
                </div>
              `).join('')}
            </div>

            <button class="nes-btn is-primary" id="btn-event-res-close" style="font-size: 7px; width: 100%;">
              CLAIM REWARDS &amp; CLOSE
            </button>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    document.getElementById('btn-event-res-close')?.addEventListener('click', () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    });
  }

  showAchievementToast(achievement) {
    this.showToast(`🏆 Honor Unlocked: ${achievement.name}!`, 'discovery');
  }

  // ==========================================================================
  // IN-GAME STUDENT SMARTPHONE ("UOH PHONE") UI
  // ==========================================================================

  showPhoneModal(initialApp = 'schedule') {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content || !this.game?.phoneSystem) return;

    soundManager.playMenuOpen();
    this.game.phoneSystem.setActiveApp(initialApp);

    const apps = this.game.phoneSystem.getAppsList();
    const timeStr = this.game.timeSystem.getFormattedTime();

    content.innerHTML = `
      <div class="frame-wrp" style="max-width: 480px;">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-phone">×</button>
          <div class="phone-device-frame pixel-corners">
            <!-- Top Status Bar -->
            <div class="phone-status-bar">
              <span style="font-size: 7px; color: #94a3b8; font-weight: bold;">UoH Mobile 5G</span>
              <span style="font-size: 7px; color: #f8fafc; font-weight: bold;">${timeStr}</span>
              <span style="font-size: 7px; color: #10b981;">⚡ 98%</span>
            </div>

            <!-- App Bar Grid Navigation -->
            <div class="phone-apps-nav">
              ${apps.map(a => `
                <button class="phone-app-icon-btn ${this.game.phoneSystem.activeApp === a.id ? 'active' : ''}" data-app-id="${a.id}">
                  <span style="font-size: 16px;">${a.icon}</span>
                  <span style="font-size: 6px;">${a.name}</span>
                </button>
              `).join('')}
            </div>

            <!-- Active App View Container -->
            <div class="phone-app-viewport" id="phone-app-viewport">
              <!-- Rendered dynamically -->
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    const close = () => {
      soundManager.playMenuClose();
      modal.classList.add('hidden');
    };
    document.getElementById('btn-close-phone')?.addEventListener('click', close);

    content.querySelectorAll('.phone-app-icon-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        soundManager.playBtnClick();
        content.querySelectorAll('.phone-app-icon-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const appId = btn.dataset.appId;
        this.game.phoneSystem.setActiveApp(appId);
        this.renderPhoneApp(appId);
      });
    });

    this.renderPhoneApp(this.game.phoneSystem.activeApp);
  }

  renderPhoneApp(appId) {
    const viewport = document.getElementById('phone-app-viewport');
    if (!viewport) return;

    if (appId === 'schedule') {
      const sched = this.game.scheduleSystem.getTodaySchedule();
      const currentHour = this.game.timeSystem.hour;
      const currentMin = this.game.timeSystem.minute;
      const status = this.game.scheduleSystem.getCurrentAndNextActivity(currentHour, currentMin);

      viewport.innerHTML = `
        <div style="font-size: 8px; color: #38bdf8; font-weight: bold; margin-bottom: 8px;">
          📅 DAILY CLASS TIMETABLE &amp; ROUTINE
        </div>
        <div style="background: #020617; border: 1px solid #38bdf8; padding: 8px; border-radius: 4px; margin-bottom: 10px;">
          <div style="font-size: 6px; color: #38bdf8; text-transform: uppercase;">CURRENT SCHEDULED ACTIVITY</div>
          <div style="font-size: 9px; font-weight: bold; color: #facc15; margin-top: 2px;">
            ${status.current.title}
          </div>
          <div style="font-size: 7px; color: #cbd5e1; margin-top: 2px;">📍 ${status.current.location}</div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 6px; max-height: 200px; overflow-y: auto;">
          ${sched.map(s => {
            const isCurrent = s.time === status.current.time;
            return `
              <div style="background: ${isCurrent ? '#0c4a6e' : '#1e293b'}; border: 1px solid ${isCurrent ? '#38bdf8' : '#334155'}; padding: 6px 10px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <div style="font-size: 7px; font-weight: bold; color: ${isCurrent ? '#facc15' : '#f8fafc'};">${s.time} — ${s.title}</div>
                  <div style="font-size: 6px; color: #94a3b8;">📍 ${s.location}</div>
                </div>
                ${(s.useHostel ? this.game.hostelId : s.targetLocId) ? `<button class="nes-btn is-primary btn-nav-class" data-loc-id="${s.useHostel ? this.game.hostelId : s.targetLocId}" style="font-size: 6px; padding: 2px 6px;">GO</button>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;

      viewport.querySelectorAll('.btn-nav-class').forEach(btn => {
        btn.addEventListener('click', () => {
          const locId = parseInt(btn.dataset.locId, 10);
          // Leave the phone open if the trip is refused (place not found yet).
          if (this.game.fastTravelTo(locId) !== false) {
            document.getElementById('generic-modal')?.classList.add('hidden');
          }
        });
      });
    } else if (appId === 'academics') {
      const summary = this.game.academicSystem.getAcademicSummary();
      viewport.innerHTML = `
        <div style="font-size: 8px; color: #10b981; font-weight: bold; margin-bottom: 8px;">
          📊 ACADEMIC TRANSCRIPT &amp; CGPA
        </div>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 10px;">
          <div style="background: #020617; border: 1px solid #10b981; padding: 8px; border-radius: 4px; text-align: center;">
            <div style="font-size: 6px; color: #94a3b8;">CUMULATIVE CGPA</div>
            <div style="font-size: 16px; font-weight: bold; color: #10b981;">${summary.cgpa} / 10.0</div>
          </div>
          <div style="background: #020617; border: 1px solid #38bdf8; padding: 8px; border-radius: 4px; text-align: center;">
            <div style="font-size: 6px; color: #94a3b8;">ATTENDANCE RATE</div>
            <div style="font-size: 16px; font-weight: bold; color: #38bdf8;">${summary.attendancePct}%</div>
            <div style="font-size: 6px; color: #64748b;">${summary.attendedCount}/${summary.totalCount} Attended</div>
          </div>
        </div>

        <div style="font-size: 7px; color: #facc15; font-weight: bold; margin-bottom: 6px;">REGISTERED COURSES (${summary.departmentCode})</div>
        <div style="display: flex; flex-direction: column; gap: 6px; max-height: 180px; overflow-y: auto;">
          ${summary.courses.map(c => `
            <div style="background: #1e293b; border: 1px solid #334155; padding: 6px 10px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="font-size: 7px; font-weight: bold; color: #f8fafc;">${c.code}: ${c.name}</div>
                <div style="font-size: 6px; color: #94a3b8;">${c.prof} · ${c.credits} Credits</div>
              </div>
              <div style="text-align: right;">
                <span style="font-size: 10px; font-weight: bold; color: #facc15;">${c.progress.grade}</span>
                <div style="font-size: 6px; color: #34d399;">Score: ${c.progress.score}%</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (appId === 'social') {
      const posts = this.game.socialFeedSystem.getPosts();
      viewport.innerHTML = `
        <div style="font-size: 8px; color: #f59e0b; font-weight: bold; margin-bottom: 8px;">
          💬 UOH CAMPUS SOCIAL FEED
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px; max-height: 220px; overflow-y: auto;">
          ${posts.map(p => `
            <div style="background: #1e293b; border: 1px solid #334155; padding: 8px; border-radius: 4px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="font-size: 14px;">${p.avatar}</span>
                  <div>
                    <strong style="font-size: 7px; color: #38bdf8;">${p.author}</strong>
                    <span style="font-size: 6px; color: #64748b;">${p.handle} · ${p.time}</span>
                  </div>
                </div>
                <span style="font-size: 6px; background: #0f172a; padding: 2px 4px; color: #facc15; border-radius: 2px;">${p.club}</span>
              </div>
              <p style="font-size: 7px; font-family: var(--body-font); line-height: 1.4; color: #f8fafc; margin: 0 0 6px 0;">${p.content}</p>
              <div style="text-align: right;">
                <button class="nes-btn btn-like-post" data-post-id="${p.id}" style="font-size: 6px; padding: 2px 6px;">❤️ ${p.likes}</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;

      viewport.querySelectorAll('.btn-like-post').forEach(btn => {
        btn.addEventListener('click', () => {
          const pid = btn.dataset.postId;
          const newLikes = this.game.socialFeedSystem.likePost(pid);
          btn.textContent = `❤️ ${newLikes}`;
        });
      });
    } else if (appId === 'news') {
      viewport.innerHTML = `
        <div style="font-size: 8px; color: #ef4444; font-weight: bold; margin-bottom: 8px;">
          📰 OFFICIAL UOH CAMPUS NEWS &amp; NOTICES
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div style="background: #1e293b; border: 1px solid #ef4444; padding: 8px; border-radius: 4px;">
            <div style="font-size: 8px; font-weight: bold; color: #fca5a5;">🏛️ Annual University Athletic Meet</div>
            <div style="font-size: 6px; color: #94a3b8; margin: 2px 0 4px 0;">GMC Balayogi Sports Complex &amp; Stadium (#92/#93)</div>
            <p style="font-size: 7px; font-family: var(--body-font); color: #cbd5e1; margin: 0;">Sprint races, volleyball tournaments, and badminton finals open for student registrations.</p>
          </div>
          <div style="background: #1e293b; border: 1px solid #3b82f6; padding: 8px; border-radius: 4px;">
            <div style="font-size: 8px; font-weight: bold; color: #93c5fd;">💻 SCIS AI &amp; Robotics Research Expo</div>
            <div style="font-size: 6px; color: #94a3b8; margin: 2px 0 4px 0;">School of Computer Sciences (#45)</div>
            <p style="font-size: 7px; font-family: var(--body-font); color: #cbd5e1; margin: 0;">Exhibition of student autonomous e-shuttles and neural network models.</p>
          </div>
        </div>
      `;
    } else if (appId === 'profile') {
      this.showStudentProfile();
    } else if (appId === 'clubs') {
      this.showClubModal();
    } else if (appId === 'map') {
      document.getElementById('generic-modal')?.classList.add('hidden');
      this.toggleCampusMap();
    } else if (appId === 'settings') {
      document.getElementById('generic-modal')?.classList.add('hidden');
      this.toggleSettings();
    }
  }
}

