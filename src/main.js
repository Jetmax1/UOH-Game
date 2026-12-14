// Fonts are self-hosted (no requests to Google). Licences: public/licenses/.
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import { Game } from './game/Game.js';
import { UIManager } from './ui/UIManager.js';
import { soundManager } from './game/AudioSynth.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) {
    console.error('Canvas element #game-canvas not found');
    return;
  }

  // Initialize UI Manager
  const uiManager = new UIManager();

  // Initialize Master Game Controller
  const params = new URLSearchParams(window.location.search);
  const debug = import.meta.env.DEV || params.get('debug') === '1';
  const rawSeed = params.get('seed');
  const seed = debug && rawSeed !== null && /^\d+$/.test(rawSeed) ? Number(rawSeed) : undefined;
  const game = new Game(canvas, uiManager, seed <= 0xffffffff ? seed : undefined);
  if (debug) window.__uohGame = game;

  // Resume Audio on first user interaction anywhere
  const resumeAudio = () => {
    soundManager.ensureContext();
    window.removeEventListener('click', resumeAudio);
    window.removeEventListener('keydown', resumeAudio);
    window.removeEventListener('touchstart', resumeAudio);
  };
  window.addEventListener('click', resumeAudio);
  window.addEventListener('keydown', resumeAudio);
  window.addEventListener('touchstart', resumeAudio);

  // The welcome message is shown by UIManager.startGame() once the player presses Start.
});
