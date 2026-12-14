import { Player } from './Player.js';
import { WorldMap } from './WorldMap.js';
import { Interiors } from './Interiors.js';
import { TimeSystem } from './TimeSystem.js';
import { DiscoverySystem } from './DiscoverySystem.js';
import { QuestSystem } from './QuestSystem.js';
import { SaveSystem } from './SaveSystem.js';
import { buildSaveData, applySaveData } from './SaveData.js';
import { InputManager } from './InputManager.js';
import { createSeededRandom } from './Random.js';
import { ParticleSystem } from './ParticleSystem.js';
import { soundManager } from './AudioSynth.js';
import { setLabelFocus } from './LabelFocus.js';
import { isEnabled } from '../config/features.js';
import { FrameStatsOverlay } from './FrameStats.js';

// Multiplayer & University RPG Subsystems
import { UniversityProgression } from '../multiplayer/UniversityProgression.js';
import { ClubSystem } from '../multiplayer/ClubSystem.js';
import { SocialSystem } from '../multiplayer/SocialSystem.js';
import { ChatSystem } from '../multiplayer/ChatSystem.js';
import { CampusEventSystem } from '../multiplayer/CampusEventSystem.js';
import { NetworkManager } from '../multiplayer/NetworkManager.js';

// Student-life systems (phone, schedule, academics, semester, social feed, stats)
import { StudentStats } from '../studentlife/StudentStats.js';
import { AcademicSystem } from '../studentlife/AcademicSystem.js';
import { ScheduleSystem } from '../studentlife/ScheduleSystem.js';
import { SocialFeedSystem } from '../studentlife/SocialFeedSystem.js';
import { SemesterSystem } from '../studentlife/SemesterSystem.js';
import { PhoneSystem } from '../studentlife/PhoneSystem.js';

import locationsData from '../data/locations.json';
import questsData from '../data/quests.json';
import quizQuestionsData from '../data/quizQuestions.json';
import npcsData from '../data/npcs.json';
import gameConfigData from '../data/gameConfig.json';

/** The Academic & Examinations Section, where a new student collects their ID and is allotted a hostel. */
const ADMISSION_OFFICE_ID = 37;
const INDUCTION_QUEST_ID = 'freshman_induction';
import { version as GAME_VERSION } from '../../package.json';

/**
 * Master Game Controller coordinating rendering, world physics, UI modals,
 * and Multiplayer University RPG subsystems.
 */
export class Game {
  constructor(canvas, uiManager, seed = crypto.getRandomValues(new Uint32Array(1))[0]) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.uiManager = uiManager;
    this.seed = seed;
    this.random = createSeededRandom(seed);

    this.config = gameConfigData;
    this.locations = locationsData;
    this.quests = questsData;
    this.quizQuestions = quizQuestionsData;
    this.npcs = npcsData;

    // Subsystems
    this.input = new InputManager();
    this.particles = new ParticleSystem();
    this.timeSystem = new TimeSystem(this.config.time);
    this.interiors = new Interiors();
    this.saveSystem = new SaveSystem({ gameVersion: GAME_VERSION });
    this.isRestoringSave = false;
    this._saveWarningShown = false;

    // Multiplayer & RPG Subsystems
    this.progression = new UniversityProgression();
    this.clubSystem = new ClubSystem();
    this.socialSystem = new SocialSystem();
    this.chatSystem = new ChatSystem();
    this.eventSystem = new CampusEventSystem(this);

    // Student Life Subsystems
    this.studentStats = new StudentStats();
    this.academicSystem = new AcademicSystem();
    this.scheduleSystem = new ScheduleSystem();
    this.socialFeedSystem = new SocialFeedSystem();
    this.semesterSystem = new SemesterSystem({}, this.random);
    this.phoneSystem = new PhoneSystem(this);

    // Discovery & Quest Systems
    this.discoverySystem = new DiscoverySystem(this.locations, (loc, pts, totalScore) => {
      this.player.triggerExclamation();
      this.uiManager.showDiscoveryToast(loc, pts, totalScore);
      this.questSystem.onLocationVisited(loc.id);
      if (loc.id === ADMISSION_OFFICE_ID) this.offerHostelChoice();
      this.particles.createStarBurst(loc.x + loc.width / 2, loc.y + loc.height / 2);

      // RPG Progression
      this.progression.addXp(pts, `Discovered ${loc.shortName || loc.name}`);
      this.progression.addReputation(Math.floor(pts / 2), `Discovered ${loc.shortName || loc.name}`);
      this.progression.stats.discoveriesCount++;
      this.clubSystem.onLocationDiscovered(loc.id);
      this.eventSystem.checkTreasureLocation(loc.id);
      this.autoSave();
    });

    this.questSystem = new QuestSystem(this.quests, this.discoverySystem, (quest, pts, totalScore) => {
      this.uiManager.showQuestCompletedToast(quest, pts, totalScore);
      this.particles.createStarBurst(this.player.x, this.player.y);

      // RPG Progression
      this.progression.addXp(pts * 2, `Completed Quest: ${quest.title}`);
      this.progression.addReputation(pts, `Completed Quest: ${quest.title}`);
      this.progression.stats.questsCompleted++;
      this.autoSave();
    });

    // World Map (5 Sections Engine)
    this.worldMap = new WorldMap(this.locations, this.npcs);

    // Player Entity (Default Spawn at Admin Quad in Main Campus)
    const startX = 740;
    const startY = 320;
    this.player = new Player(startX, startY, this.config.player);

    // Network Manager (Initializes after player & subsystems are ready)
    this.networkManager = new NetworkManager(this);

    // Camera zoom factor
    this.zoom = 2.6;
    this.camera = {
      x: 0,
      y: 0,
      width: 440,
      height: 280
    };

    // State
    this.hostelId = null; // the hostel the player was allotted (chosen at the Academic Section)
    this.currentInterior = null;
    this.lastExteriorCoords = null;
    this.isPaused = false;
    this.isSleeping = false;
    this.isTransitioning = false;
    this.transitionFade = 0;
    this.lastSectorId = null;
    this.lastTime = performance.now();

    // Wire Progression Callbacks
    this.progression.onLevelUp = (lvl, title) => {
      soundManager.playLevelUp();
      // Early levels come fast; a blocking modal right after Start is disruptive, so toast them.
      if (lvl < 5) {
        this.uiManager.showToast(`🎉 Level Up! You are now Level ${lvl} · ${title}`, 'success');
      } else {
        this.uiManager.showLevelUpModal(lvl, title);
      }
      this.particles.createStarBurst(this.player.x, this.player.y);
      this.chatSystem.addSystemMessage(`🎉 Congratulations! You reached Level ${lvl} (${title})!`);
      this.autoSave();
    };

    // Reputation is shown on the ID card. Every action that earns it already shows
    // its own notification, so a second "+N Reputation" toast is just noise.
    this.progression.onReputationGain = () => {
      this.autoSave();
    };

    this.progression.onAchievementUnlock = (ach) => {
      soundManager.playDiscovery();
      this.uiManager.showAchievementToast(ach);
      this.chatSystem.addSystemMessage(`🏆 Achievement Unlocked: ${ach.name}!`);
      this.autoSave();
    };

    // Wire Club Callbacks
    this.clubSystem.onClubJoined = (club) => {
      soundManager.playMenuOpen();
      this.uiManager.showToast(`🏛️ Joined ${club.name}! Check your weekly missions.`, 'success');
      this.progression.unlockTitle(`${club.shortName} Member`);
      this.chatSystem.addSystemMessage(`🏛️ You are now a registered member of ${club.name}!`);
      this.autoSave();
    };

    this.clubSystem.onMissionCompleted = (m) => {
      soundManager.playLevelUp();
      this.progression.addXp(m.rewardXp, `Club Mission: ${m.title}`);
      this.progression.addReputation(m.rewardRep, `Club Mission: ${m.title}`);
      this.uiManager.showToast(`✅ Club Mission Complete: ${m.title}! (+${m.rewardXp} XP, +${m.rewardRep} Rep)`, 'success');
      this.autoSave();
    };

    this.clubSystem.onRankUp = (rank, club) => {
      soundManager.playLevelUp();
      this.uiManager.showToast(`🎖️ Promoted to ${rank} in ${club.shortName}!`, 'success');
      this.progression.unlockTitle(`${club.shortName} ${rank}`);
      this.autoSave();
    };

    // Wire Social Emote Callback
    this.socialSystem.onEmoteTriggered = (emote) => {
      soundManager.playEmoteSound();
      this.player.showEmote(emote);
      this.networkManager.broadcastEmote(emote);
    };

    // Wire Event System Callbacks
    this.eventSystem.onEventStateChanged = (state, event, timer, leaderboard) => {
      if (state === 'announcing') {
        soundManager.playEventStart();
        this.chatSystem.addSystemMessage(`📢 EVENT ALERT: ${event.title} begins in ${timer}s!`);
        this.uiManager.showEventBanner(event, timer);
      } else if (state === 'in_progress') {
        this.uiManager.showEventActiveUI(event, timer);
      } else if (state === 'completed') {
        this.uiManager.showEventResultsModal(event, leaderboard);
      }
    };

    // Wire Academic System Callbacks
    this.academicSystem.onClassAttended = (code, cgpa, attPct) => {
      soundManager.playLevelUp();
      this.progression.addXp(180, `Attended Class: ${code}`);
      this.studentStats.addMoney(150, 'Academic Stipend');
      this.uiManager.showToast(`📚 Attended ${code}! CGPA: ${cgpa} (${attPct}% Attended) +₹150 Stipend`, 'success');
      this.autoSave();
    };

    this.studentStats.onEnergyChanged = () => this.uiManager.updateHUD();
    this.studentStats.onMoneyChanged = () => this.uiManager.updateHUD();

    this.init();
  }

  init() {
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resizeCanvas(), 100));
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => this.resizeCanvas());
    }

    // Load the saved game (if any). Autosave is held off while restoring so a
    // half-restored state is never written over the good save.
    const saved = this.saveSystem.loadGame();
    if (saved) {
      this.isRestoringSave = true;
      try {
        applySaveData(this, saved);
      } finally {
        this.isRestoringSave = false;
      }
    }
    // A new game grants nothing before the player presses Start: the first
    // discovery happens on the first step, where the player can see it.

    // Only the newest tab saves; an older tab is told to stop.
    this.saveSystem.claimWriter(() => {
      this.uiManager.showToast('⚠️ The game was opened in another tab. This tab will no longer save — keep playing in the new tab.', 'warning');
    });
    // Save when the player switches away or closes the tab, so position isn't lost.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.autoSave();
    });
    window.addEventListener('pagehide', () => this.autoSave());

    // Safe spawn check: If player spawned inside any collider, rescue to safe road
    this.verifyAndFixSafeSpawn();

    // The world is paused until Start is pressed, so point the camera at the
    // player now instead of waiting for the first update.
    this.snapCameraToPlayer();

    // Connect UI
    this.uiManager.setGame(this);
    this.uiManager.updateHUD();
    this.reportLoadStatus();

    // Experimental 3D view (feature flag renderer3d). Three.js is fetched only
    // when the flag is on; until it arrives the 2D view keeps drawing.
    this.renderer3d = null;
    if (isEnabled('renderer3d')) {
      import('../render3d/Renderer3D.js')
        .then(({ Renderer3D }) => { this.renderer3d = new Renderer3D(this, this.canvas); })
        .catch((err) => {
          console.error('3D view failed to start; staying in 2D.', err);
          this.uiManager.showToast?.('⚠️ The 3D view could not start on this device. Showing the 2D view.', 'warning');
        });
    }

    // Frame-time overlay for performance checks (?debug=1)
    const params = new URLSearchParams(window.location.search);
    this.frameStats = (import.meta.env?.DEV || params.get('debug') === '1')
      ? new FrameStatsOverlay(() => (this.renderer3d?.active ? '3D' : '2D'))
      : null;
    if (this.frameStats) this.frameStats.extra = () => (this.renderer3d?.active ? this.renderer3d.stats() : []);

    // Start Game Loop
    requestAnimationFrame((t) => this.gameLoop(t));
  }

  resizeCanvas() {
    const isMobile = window.innerWidth < 768;
    const desiredVirtualWidth = isMobile ? 300 : 440;
    this.zoom = Math.max(1.2, Math.min(3.2, window.innerWidth / desiredVirtualWidth));

    const w = window.visualViewport ? window.visualViewport.width : (window.innerWidth || document.documentElement.clientWidth);
    const h = window.visualViewport ? window.visualViewport.height : (window.innerHeight || document.documentElement.clientHeight);
    this.canvas.width = Math.round(w);
    this.canvas.height = Math.round(h);

    this.camera.width = Math.round(w / this.zoom);
    this.camera.height = Math.round(h / this.zoom);
  }

  gameLoop(currentTime) {
    const frameMs = currentTime - this.lastTime;
    const delta = Math.min(frameMs / 1000, 0.1);
    this.lastTime = currentTime;
    this.frameStats?.frame(frameMs, currentTime);

    if (this.isWorldRunning()) {
      this.update(delta);
    } else {
      this.updateWhilePaused();
    }

    this.render();

    requestAnimationFrame((t) => this.gameLoop(t));
  }

  /**
   * The world (clock, movement, events, other students) only runs while the
   * player is actually playing: not on the title screen, not while asleep,
   * and not while any window is open.
   */
  isWorldRunning() {
    return !!this.uiManager.isGameStarted &&
      !document.hidden &&
      !this.isPaused &&
      !this.isSleeping &&
      !this.uiManager.modals?.isBlocking();
  }

  /** Key handling while paused: advance dialogue, let a menu's own key close it, drop the rest. */
  updateWhilePaused() {
    const input = this.input;
    const modals = this.uiManager.modals;

    if (modals && modals.top() === 'dialog-modal' && input.consumeInteract()) {
      this.uiManager.dialogUI.advance();
    }

    if (modals) {
      const closeKeys = {
        'map-modal': input.consumeMap(),
        'book-modal': input.consumeBook() | input.consumeQuest(),
        'generic-modal': input.consumePhone() | input.consumeProfile() | input.consumeClubs() | input.consumeSocial()
      };
      if (closeKeys[modals.top()]) modals.closeTop();
    }

    input.clearPresses();
  }

  update(delta) {
    // 1. Time System (slowed until the induction quest is done, so the first
    // session isn't cut short by offices closing and night falling)
    this.timeSystem.speedMultiplier = this.questSystem.isQuestComplete(INDUCTION_QUEST_ID)
      ? 1
      : (this.config.time.inductionSpeedFactor ?? 1);
    this.timeSystem.update(delta);

    // 2. Audio Ambience
    this.updateAudioAmbience();

    // 3. Collision Checker
    const collisionChecker = (bounds) => {
      if (this.currentInterior) {
        return this.interiors.checkInteriorCollision(this.currentInterior, bounds);
      } else {
        return this.worldMap.checkCollision(bounds);
      }
    };

    // 4. Player Physics & Movement (Paused during transition)
    if (!this.isTransitioning) {
      this.player.update(
        delta,
        this.input,
        collisionChecker,
        this.particles,
        (x, y) => this.currentInterior ? 1.0 : this.worldMap.getSurfaceModifier(x, y)
      );
    }

    // 5. Update Student Life & Multiplayer Engines (unfinished ones are behind feature flags)
    if (isEnabled('energyMeter')) {
      this.studentStats.update(delta, this.player.isSprinting, this.timeSystem);
    }
    this.socialSystem.update(delta);
    if (isEnabled('campusEvents')) {
      this.eventSystem.update(delta);
    }
    this.networkManager.update(delta);

    // 6. Check Sprint Race Checkpoints
    if (isEnabled('campusEvents') && !this.currentInterior && this.eventSystem.activeEvent?.type === 'sprint') {
      this.eventSystem.checkRaceCheckpoint(this.player.x, this.player.y, this.worldMap.currentSection);
    }

    // 7. Update Wildlife
    if (!this.currentInterior) {
      this.worldMap.updateWildlife(delta);
    }

    // 8. Camera Follow (Smooth Centering on Player)
    if (!this.currentInterior) {
      setLabelFocus(this.player.x + this.player.width / 2, this.player.y + this.player.height / 2);
      const targetCamX = this.player.x + this.player.width / 2 - this.camera.width / 2;
      const targetCamY = this.player.y + this.player.height / 2 - this.camera.height / 2 - (this.player.z || 0) * 0.3;

      this.camera.x += (targetCamX - this.camera.x) * 0.15;
      this.camera.y += (targetCamY - this.camera.y) * 0.15;

      this.camera.x = Math.max(0, Math.min(this.camera.x, this.worldMap.width - this.camera.width));
      this.camera.y = Math.max(0, Math.min(this.camera.y, this.worldMap.height - this.camera.height));
    }

    // 9. Check Checkpoint Gate Collisions (Section Transitions)
    if (!this.currentInterior && !this.isTransitioning) {
      const cp = this.worldMap.checkCheckpointCollision(this.player.getBounds());
      if (cp) {
        this.transitionToSection(cp.targetSection, cp.targetX, cp.targetY, cp.targetDirection, cp.name);
      }
    }

    // 10. Check Proximity & Interactions
    this.checkInteractions();

    // 11. Automatic Discovery
    if (!this.currentInterior) {
      this.checkAutomaticDiscoveries();
    }

    // 12. Particles
    this.particles.createAmbientNature(this.camera, this.timeSystem.ambientMode);
    this.particles.update(delta);

    // 13. Menu Keys
    if (this.input.consumePhone()) this.uiManager.showPhoneModal();
    if (this.input.consumeProfile()) this.uiManager.showStudentProfile();
    if (this.input.consumeClubs()) this.uiManager.showClubModal();
    if (this.input.consumeSocial() && isEnabled('squads')) this.uiManager.showSocialModal();
    if (this.input.consumeEmote()) this.uiManager.toggleEmoteBar();
    if (this.input.consumeMap()) this.uiManager.toggleCampusMap();
    if (this.input.consumeBook()) this.uiManager.toggleDiscoveryBook();
    if (this.input.consumeQuest()) this.uiManager.toggleQuestsModal();
    if (this.input.consumePause()) this.uiManager.toggleSettings();
    if (this.input.consumeUnstuck()) this.respawnOnSafeRoad();

    // 14. Update HUD
    this.uiManager.updateHUD();
  }

  transitionToSection(targetSection, targetX, targetY, targetDirection = 'down', checkpointName = '') {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    soundManager.playDoorTransition();

    const fadeDuration = 250; // ms
    const startTime = performance.now();

    const performSwitch = () => {
      this.worldMap.setSection(targetSection);
      this.player.x = targetX;
      this.player.y = targetY;
      this.player.direction = targetDirection;

      this.camera.x = Math.max(0, Math.min(this.player.x - this.camera.width / 2, this.worldMap.width - this.camera.width));
      this.camera.y = Math.max(0, Math.min(this.player.y - this.camera.height / 2, this.worldMap.height - this.camera.height));

      this.uiManager.showZoneBanner(this.worldMap.getCurrentSector(this.player.x, this.player.y));
      this.autoSave();

      // Fade in
      const fadeInStart = performance.now();
      const fadeInStep = () => {
        const elapsed = performance.now() - fadeInStart;
        this.transitionFade = Math.max(0, 1 - (elapsed / fadeDuration));
        if (this.transitionFade > 0) {
          requestAnimationFrame(fadeInStep);
        } else {
          this.isTransitioning = false;
        }
      };
      requestAnimationFrame(fadeInStep);
    };

    // Fade out
    const fadeOutStep = () => {
      const elapsed = performance.now() - startTime;
      this.transitionFade = Math.min(1, elapsed / fadeDuration);
      if (this.transitionFade < 1) {
        requestAnimationFrame(fadeOutStep);
      } else {
        performSwitch();
      }
    };
    requestAnimationFrame(fadeOutStep);
  }

  updateAudioAmbience() {
    if (this.currentInterior) {
      soundManager.setAmbientMode(this.currentInterior.ambientAudio || 'office');
    } else if (this.isNearAnyLake(160)) {
      soundManager.setAmbientMode('lake');
    } else if (this.timeSystem.ambientMode === 'night') {
      soundManager.setAmbientMode('night');
    } else {
      soundManager.setAmbientMode('day');
    }
  }

  isNearLocation(locationId, radius = 100) {
    const loc = this.locations.find(l => l.id === locationId);
    if (!loc || loc.section !== this.worldMap.currentSection) return false;
    const cx = loc.x + loc.width / 2;
    const cy = loc.y + loc.height / 2;
    const dx = this.player.x - cx;
    const dy = this.player.y - cy;
    return Math.sqrt(dx * dx + dy * dy) <= radius;
  }

  isNearAnyLake(radius = 160) {
    for (const lake of this.worldMap.waterBodies) {
      const dx = this.player.x - lake.x;
      const dy = this.player.y - lake.y;
      if (Math.sqrt(dx * dx + dy * dy) <= radius) {
        return true;
      }
    }
    return false;
  }

  checkAutomaticDiscoveries() {
    const px = this.player.x + this.player.width / 2;
    const py = this.player.y + this.player.height / 2;

    for (const loc of this.worldMap.locations) {
      if (this.discoverySystem.isDiscovered(loc.id)) continue;

      const cx = loc.x + loc.width / 2;
      const cy = loc.y + loc.height / 2;
      const dx = px - cx;
      const dy = py - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      const discoveryRadius = Math.max(loc.width, loc.height) / 2 + 50;
      if (dist <= discoveryRadius) {
        this.discoverySystem.discoverLocation(loc.id);
      }
    }
  }

  checkInteractions() {
    let interactable = null;

    if (this.currentInterior) {
      interactable = this.interiors.getInteriorInteractableAt(this.currentInterior, this.player.x, this.player.y);
    } else {
      interactable = this.worldMap.getInteractableAt(this.player.x, this.player.y);
    }

    // Check Nearby Online / Simulated Students if not interacting with building/door
    if (!interactable || interactable.type === 'info') {
      const nearbyStudent = this.networkManager.getNearbyStudent(
        this.player.x,
        this.player.y,
        45,
        this.worldMap.currentSection,
        this.currentInterior ? this.player.currentInterior : null
      );

      if (nearbyStudent) {
        interactable = {
          type: 'student',
          data: nearbyStudent
        };
      }
    }

    this.player.nearbyInteractable = interactable;

    if (this.input.consumeInteract()) {
      soundManager.ensureContext();
      if (interactable) {
        this.handleInteraction(interactable);
      }
    }
  }

  handleInteraction(interactable) {
    soundManager.playInteract();

    // 1. Scripted campus students (NPCs)
    if (interactable.type === 'student') {
      const student = interactable.data;
      // With squads and events switched off, talking is the only thing to do,
      // so skip the action menu and go straight to the conversation.
      if (!isEnabled('squads') && !isEnabled('campusEvents')) {
        this.uiManager.showStudentDialogue(student);
        return;
      }
      this.uiManager.showStudentInteractionModal(student, {
        onTalk: () => {
          this.uiManager.showStudentDialogue(student);
        },
        onViewProfile: () => {
          this.uiManager.showStudentProfile(student);
        },
        onAddFriend: () => {
          this.socialSystem.addFriend(student);
          this.uiManager.showToast(`👥 Added ${student.name} to your friends list!`, 'success');
          this.progression.addReputation(25, `Made friend with ${student.name}`);
        },
        onInviteParty: () => {
          if (!this.socialSystem.party.inParty) {
            this.socialSystem.createParty(this.progression.getProfileSummary());
          }
          this.socialSystem.inviteToParty(student);
          this.uiManager.showToast(`🤝 Invited ${student.name} to your Party!`, 'success');
        },
        onChallenge: () => {
          this.eventSystem.startRandomEvent();
        }
      });
      return;
    }

    // 2. NPC Interaction
    if (interactable.type === 'npc' || interactable.type === 'interior_npc') {
      this.uiManager.showNPCDialog(interactable.data);
      return;
    }

    // 3. Bed Sleep & Save
    if (interactable.type === 'bed') {
      this.triggerSleepSequence();
      return;
    }

    // 4. Quiz Trigger
    if (interactable.type === 'quiz') {
      const quizSet = this.quizQuestions[interactable.quizKey];
      if (quizSet) {
        this.uiManager.showQuizModal(quizSet, (score, passed) => {
          if (passed) {
            this.discoverySystem.addDirectScore(100, 'Passed Classroom Quiz');
            this.questSystem.onActionCompleted('quiz_passed');
            this.progression.addXp(150, 'Classroom Quiz Passed');
            this.progression.addReputation(50, 'Academic Excellence');
            this.autoSave();
          }
        });
      }
      return;
    }

    // 5. Notice Board Reader
    if (interactable.type === 'notice_board') {
      this.uiManager.showNoticeBoard(interactable.data);
      return;
    }

    // 6. Readable Books & Lore
    if (interactable.type === 'book') {
      this.uiManager.showBookModal(interactable.data);
      return;
    }

    // 7. Canteen Menus
    if (interactable.type === 'menu') {
      this.uiManager.showCanteenMenuModal(interactable.data);
      return;
    }

    // 8. Scientific Equipment & Whiteboard Inspections
    if (interactable.type === 'examine') {
      this.uiManager.showExamineModal(interactable.data);
      return;
    }

    // 9. Exit Doorway
    if (interactable.type === 'exit_door') {
      this.exitInterior(interactable.exitX, interactable.exitY, interactable.section);
      return;
    }

    // 10. Building Entrances & Points of Interest
    if (interactable.type === 'location') {
      const loc = interactable.data;

      if (loc.isAmphitheatre && this.timeSystem.isOpenMicActive()) {
        this.uiManager.nightActivitiesUI.showOpenMic();
        return;
      }

      if (loc.isNightCanteen && this.timeSystem.isNightCanteenOpen() &&
          (!loc.openingHours || this.timeSystem.hour < loc.openingHours.close)) {
        this.uiManager.nightActivitiesUI.showCanteen(loc.name, (item) => {
          this.discoverySystem.addDirectScore(item.points, `Canteen: ${item.name}`);
          this.questSystem.onActionCompleted('night_canteen_visited');
          this.progression.addXp(60, `Canteen Treat: ${item.name}`);
          this.autoSave();
        });
        return;
      }

      if (loc.hasInterior && loc.interiorType) {
        // Opening Hours Verification
        if (loc.openingHours && (loc.openingHours.open !== 0 || loc.openingHours.close !== 24)) {
          const curHour = this.timeSystem.hour;
          const isOpen = curHour >= loc.openingHours.open && curHour < loc.openingHours.close;
          if (!isOpen) {
            this.uiManager.showToast(`🔒 ${loc.shortName || loc.name} is CLOSED. (Hours: ${loc.openingHours.label})`, 'info');
            return;
          }
        }
        this.enterInterior(loc.interiorType, loc);
        return;
      }

      this.uiManager.showLocationInfo(loc);
    }
  }

  enterInterior(interiorType, locData = null, animate = true) {
    const interior = this.interiors.getInterior(interiorType);
    if (!interior) return;

    // Save exact exterior coordinates and section before entering
    this.lastExteriorCoords = {
      x: this.player.x,
      y: this.player.y + 16,
      section: this.worldMap.currentSection
    };

    if (animate) {
      soundManager.playDoorTransition();
    }

    this.currentInterior = interior;
    this.player.currentInterior = interiorType;
    this.player.x = interior.spawnX;
    this.player.y = interior.spawnY;

    // Update Building-Specific Audio Ambience
    soundManager.setAmbientMode(interior.ambientAudio || 'office');

    // Show brief entrance banner
    this.uiManager.showBuildingEntryBanner(interior.name, interior.floorLabel);

    // Auto-discover location and advance quests
    const targetLocId = interior.locationId || (locData ? locData.id : null);
    if (targetLocId) {
      this.discoverySystem.discoverLocation(targetLocId);
      this.questSystem.onLocationVisited(targetLocId);
      if (targetLocId === ADMISSION_OFFICE_ID && animate) this.offerHostelChoice();
    }

    this.autoSave();
  }

  exitInterior(exitX, exitY, targetSection = null) {
    soundManager.playDoorTransition();
    this.currentInterior = null;
    this.player.currentInterior = null;

    // Return to exact outside entrance memory
    if (this.lastExteriorCoords) {
      this.worldMap.setSection(this.lastExteriorCoords.section);
      this.player.x = this.lastExteriorCoords.x;
      this.player.y = this.lastExteriorCoords.y;
    } else {
      if (targetSection) {
        this.worldMap.setSection(targetSection);
      } else {
        this.worldMap.setSection('main');
      }
      this.player.x = exitX || 740;
      this.player.y = exitY || 320;
    }

    // Camera follow smoothly
    this.camera.x = Math.max(0, Math.min(this.player.x - this.camera.width / 2, this.worldMap.width - this.camera.width));
    this.camera.y = Math.max(0, Math.min(this.player.y - this.camera.height / 2, this.worldMap.height - this.camera.height));

    // Restore outdoor ambience
    this.updateAudioAmbience();
    this.autoSave();
  }

  triggerSleepSequence() {
    this.isSleeping = true;
    soundManager.playSleepWake();

    this.uiManager.showSleepTransition(() => {
      this.timeSystem.sleepUntilMorning();
      this.player.stamina = this.player.maxStamina;
      this.isSleeping = false;
      this.autoSave();
      this.uiManager.showToast('🌅 Good Morning! You feel refreshed and stamina is fully restored. Progress saved.', 'success');
    });
  }

  /**
   * Record the player's hostel: give it a room with a bed and point the
   * induction quest's last objective at it. Returns true on success.
   */
  setHostel(locationId) {
    const loc = this.locations.find(l => l.id === locationId);
    if (!loc || loc.category !== 'residential') return false;
    this.hostelId = loc.id;
    loc.hasInterior = true;
    loc.interiorType = this.interiors.ensureHostelRoom(loc);
    this.questSystem.setObjectiveTarget(
      INDUCTION_QUEST_ID,
      'checkin_hostel',
      loc.id,
      `Check in at your hostel: ${loc.shortName || loc.name} (Building ${loc.id})`
    );
    return true;
  }

  /** Ask which hostel the player was allotted (once; re-offered at the Academic Section if skipped). */
  offerHostelChoice() {
    if (this.hostelId || this._hostelChoicePending) return;
    const choices = (this.config.newGame?.hostelChoices || [])
      .map(id => this.locations.find(l => l.id === id))
      .filter(Boolean);
    if (choices.length === 0) return;

    this._hostelChoicePending = true;
    // Let the discovery card show first, and don't stack on another window.
    const tryOpen = () => {
      if (this.uiManager.modals?.isBlocking()) {
        setTimeout(tryOpen, 500);
        return;
      }
      this.uiManager.showHostelChooser(choices, (loc) => {
        this._hostelChoicePending = false;
        if (!loc) {
          this.uiManager.showToast('🏠 No problem. Come back to the Academic Section (Building 37) when you are ready to choose your hostel.', 'info');
          return;
        }
        this.setHostel(loc.id);
        this.uiManager.showToast(`🏠 You have been allotted ${loc.shortName || loc.name}. Head there to check in!`, 'success');
        this.autoSave();
      });
    };
    setTimeout(tryOpen, 900);
  }

  snapCameraToPlayer() {
    if (this.currentInterior) return;
    this.camera.x = Math.max(0, Math.min(this.player.x + this.player.width / 2 - this.camera.width / 2, this.worldMap.width - this.camera.width));
    this.camera.y = Math.max(0, Math.min(this.player.y + this.player.height / 2 - this.camera.height / 2, this.worldMap.height - this.camera.height));
  }

  verifyAndFixSafeSpawn() {
    const isStuck = this.currentInterior
      ? this.interiors.checkInteriorCollision(this.currentInterior, this.player.getBounds())
      : this.worldMap.checkCollision(this.player.getBounds());

    if (isStuck) {
      this.respawnOnSafeRoad();
    }
  }

  respawnOnSafeRoad(targetSection = null) {
    if (this.currentInterior) {
      this.currentInterior = null;
      this.player.currentInterior = null;
    }

    if (targetSection) {
      this.worldMap.setSection(targetSection);
    }

    const safeSpawns = {
      main: { x: 700, y: 300, dir: 'down' },
      south: { x: 950, y: 1200, dir: 'down' },
      west: { x: 550, y: 350, dir: 'down' },
      east: { x: 280, y: 510, dir: 'down' },
      amphi_valley: { x: 820, y: 620, dir: 'down' },
      checkdam_buffer: { x: 600, y: 360, dir: 'down' }
    };

    const sp = safeSpawns[this.worldMap.currentSection] || safeSpawns.main;
    this.player.x = sp.x;
    this.player.y = sp.y;
    this.player.direction = sp.dir;
    this.isTransitioning = false;
    this.transitionFade = 0;

    this.camera.x = Math.max(0, Math.min(this.player.x - this.camera.width / 2, this.worldMap.width - this.camera.width));
    this.camera.y = Math.max(0, Math.min(this.player.y - this.camera.height / 2, this.worldMap.height - this.camera.height));

    this.uiManager.showToast('🧭 Position reset to open campus road!', 'info');
    this.autoSave();
  }

  /**
   * Teleport to a place. Only places already discovered on foot are allowed
   * (unless the fastTravelToUndiscovered flag is on). Returns true on success.
   */
  fastTravelTo(locationId) {
    const loc = this.locations.find(l => l.id === locationId);
    if (!loc) return false;
    if (!isEnabled('fastTravelToUndiscovered') && !this.discoverySystem.isDiscovered(loc.id)) {
      this.uiManager.showToast(`🔒 You haven't found ${loc.shortName || loc.name} yet. Explore on foot to unlock fast travel there.`, 'info');
      return false;
    }

    if (this.currentInterior) {
      this.currentInterior = null;
      this.player.currentInterior = null;
    }

    if (loc.section && loc.section !== this.worldMap.currentSection) {
      this.worldMap.setSection(loc.section);
    }

    this.isTransitioning = false;
    this.transitionFade = 0;

    if (loc.isLake || loc.isMajorWonder) {
      this.player.x = loc.x - this.player.width / 2;
      this.player.y = loc.y + (loc.radiusY || loc.height || 40) + 25;
    } else {
      this.player.x = loc.x + loc.width / 2 - this.player.width / 2;
      this.player.y = loc.y + loc.height + 30;
    }

    this.camera.x = Math.max(0, Math.min(this.player.x - this.camera.width / 2, this.worldMap.width - this.camera.width));
    this.camera.y = Math.max(0, Math.min(this.player.y - this.camera.height / 2, this.worldMap.height - this.camera.height));

    soundManager.playDoorTransition();
    this.uiManager.showZoneBanner(this.worldMap.getCurrentSector(this.player.x, this.player.y));
    this.uiManager.showToast(`🚀 Fast traveled to ${loc.shortName || loc.name} (${loc.section.toUpperCase()})!`, 'info');
    this.autoSave();
    return true;
  }

  /**
   * Save now. Returns true if the save was written.
   * Safe to call often; does nothing while a save is being restored.
   */
  autoSave() {
    if (this.isRestoringSave) return false;
    const result = this.saveSystem.saveGame(buildSaveData(this));
    if (result.ok) this.uiManager.flashSaved?.();
    else this.reportSaveFailure(result.reason);
    return result.ok;
  }

  reportSaveFailure(reason) {
    // other_tab was already announced when the other tab took over.
    if (this._saveWarningShown || reason === 'other_tab' || reason === 'suspended') return;
    const messages = {
      quota: '⚠️ Could not save: browser storage is full. Free some space, or export your save from Settings.',
      newer_save: '⚠️ Not saving: your save was made by a newer version of the game. Reload to get the latest version.',
      unavailable: '⚠️ This browser is blocking storage, so progress will not be saved.',
      error: '⚠️ Could not save your progress.'
    };
    this._saveWarningShown = true;
    this.uiManager.showToast(messages[reason] || messages.error, 'warning');
  }

  reportLoadStatus() {
    const messages = {
      backup: '💾 Your last save was damaged, so the previous one was restored.',
      migrated: '💾 Your save was updated to the new save format.',
      corrupt: '⚠️ Your save could not be read, so a new game was started. A copy of the damaged save was kept.',
      newer: '⚠️ Your save was made by a newer version of the game. Reload to get the latest version; this tab will not save.',
      unavailable: '⚠️ This browser is blocking storage, so progress will not be saved.'
    };
    const msg = messages[this.saveSystem.lastLoadStatus];
    if (msg) {
      const type = msg.startsWith('⚠️') ? 'warning' : 'info';
      setTimeout(() => this.uiManager.showToast(msg, type), 1500);
    }
  }

  render() {
    // Outdoors with the 3D view on: draw in 3D and skip the 2D canvas entirely.
    if (this.renderer3d) {
      const use3d = !this.currentInterior;
      this.renderer3d.setActive(use3d);
      if (use3d) {
        this.renderer3d.render();
        return;
      }
    }

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.save();
    // Apply camera zoom
    this.ctx.scale(this.zoom, this.zoom);
    this.ctx.imageSmoothingEnabled = false;

    // Get Active Remote Students in Current Scope
    const scopePlayers = this.networkManager.getPlayersInCurrentScope(
      this.worldMap.currentSection,
      this.currentInterior ? this.player.currentInterior : null
    );

    if (this.currentInterior) {
      this.interiors.drawInterior(this.ctx, this.currentInterior, this.player, this.camera, this.timeSystem, scopePlayers);
    } else {
      // 2.5D Unified Depth Render Engine (Handles Shadows, Z-Sorting, Occlusion, Remote Players)
      this.worldMap.draw(this.ctx, this.camera, this.timeSystem, this.particles, this.player, scopePlayers);

      if (this.timeSystem.ambientLightColor !== 'rgba(0, 0, 0, 0)') {
        this.ctx.fillStyle = this.timeSystem.ambientLightColor;
        this.ctx.fillRect(0, 0, this.camera.width, this.camera.height);
      }
    }

    // Screen Fade Effect for Section Checkpoint Transitions
    if (this.transitionFade > 0) {
      this.ctx.fillStyle = `rgba(0, 0, 0, ${this.transitionFade})`;
      this.ctx.fillRect(0, 0, this.camera.width, this.camera.height);
    }

    this.ctx.restore();
  }
}
