import { soundManager } from '../game/AudioSynth.js';

/**
 * Evening open mic and late-night canteen menu.
 */
export class NightActivitiesUI {
  constructor(uiManager) {
    this.uiManager = uiManager;
  }

  showCanteen(locationName, onOrderCallback) {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content) return;

    const menuItems = [
      { id: 'chai', name: 'Piping Hot Irani Chai ☕', desc: 'Brewed with cardamom, rich creamy milk, and slow-cooked tea leaves.', points: 40 },
      { id: 'biscuits', name: 'Osmania Biscuits (Plate of 4) 🍪', desc: 'Classic Hyderabadi buttery sweet-and-salty biscuits.', points: 30 },
      { id: 'samosa', name: 'Crispy Onion Samosas 🥟', desc: 'Hot, crunchy, spiced samosas served with tangy mint chutney.', points: 45 },
      { id: 'maggi', name: 'Masala Egg Maggi 🍜', desc: 'A hostel comfort food prepared with fried egg and extra masala.', points: 60 }
    ];

    content.innerHTML = `
      <div class="canteen-menu-container glass-panel">
        <div class="canteen-header">
          <span class="canteen-badge">🌙 NIGHT CANTEEN · 10–11 PM</span>
          <h2 id="night-canteen-name"></h2>
          <p class="canteen-subtitle">Late-night snacks, hot chai, and spirited campus conversations!</p>
        </div>

        <div class="canteen-items-list">
          ${menuItems.map(item => `
            <div class="canteen-item-card">
              <div class="item-info">
                <h4>${item.name}</h4>
                <p>${item.desc}</p>
                <span class="item-perk">+${item.points} Exploration Pts</span>
              </div>
              <button class="btn btn-primary btn-order-item" data-item-id="${item.id}">Order ➔</button>
            </div>
          `).join('')}
        </div>

        <div class="canteen-footer">
          <button class="btn btn-secondary" id="btn-close-canteen">Close Menu</button>
        </div>
      </div>
    `;

    content.querySelector('#night-canteen-name').textContent = locationName;
    modal.classList.remove('hidden');

    modal.querySelectorAll('.btn-order-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const itemId = e.currentTarget.dataset.itemId;
        const chosen = menuItems.find(m => m.id === itemId);
        if (chosen) {
          soundManager.playQuizCorrect();
          this.uiManager.showToast(`😋 Delicious! You enjoyed ${chosen.name}. (+${chosen.points} Pts)`, 'success');
          if (onOrderCallback) onOrderCallback(chosen);
          modal.classList.add('hidden');
        }
      });
    });

    document.getElementById('btn-close-canteen')?.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
  }

  showOpenMic() {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (!modal || !content) return;

    soundManager.setAmbientMode('party');

    let hits = 0;
    const maxHits = 5;
    const game = this.uiManager.game;
    const points = game.config.points.openMicActivity;

    content.innerHTML = `
      <div class="party-modal-container glass-panel">
        <div class="party-header">
          <h2>Amphitheatre Open Mic</h2>
          <p class="party-subtitle">Tap along five times to join the jam.</p>
        </div>

        <div class="dance-arena">
          <div class="dj-deck">🎧 🎵 🪩 🕺 💃</div>
          <button type="button" class="dance-target-circle" id="beat-target">TAP THE BEAT</button>
          <div class="dance-score-tally">Rhythm Hits: <strong id="party-hits-count">0 / ${maxHits}</strong></div>
        </div>

        <div class="party-footer">
          <button class="btn btn-secondary" id="btn-close-open-mic">Leave Open Mic</button>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    const target = document.getElementById('beat-target');
    const tally = document.getElementById('party-hits-count');

    target?.addEventListener('click', () => {
      hits += 1;
      soundManager.playQuizCorrect();
      if (tally) tally.textContent = `${hits} / ${maxHits}`;

      target.classList.add('beat-hit-anim');
      setTimeout(() => target.classList.remove('beat-hit-anim'), 200);

      if (hits >= maxHits) {
        soundManager.playQuestComplete();
        this.uiManager.showToast(`Open mic complete! (+${points} pts)`, 'success');
        game.discoverySystem.addDirectScore(points, 'Amphitheatre Open Mic');
        game.questSystem.onActionCompleted('south_party_attended');
        game.autoSave();
        game.updateAudioAmbience();
        modal.classList.add('hidden');
      }
    });

    document.getElementById('btn-close-open-mic')?.addEventListener('click', () => {
      game.updateAudioAmbience();
      modal.classList.add('hidden');
    });
  }
}
