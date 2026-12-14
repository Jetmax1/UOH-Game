import { soundManager } from '../game/AudioSynth.js';

/**
 * Campus Discovery Book: a list of places on the left, details on the right,
 * plus a quests tab.
 */
export class DiscoveryBookUI {
  constructor(uiManager) {
    this.uiManager = uiManager;
    this.currentTab = 'all'; // 'all', 'nature', 'academic', 'residential', 'sports', 'quests'
    this.searchQuery = '';
    this.selectedLocationId = 1;
    this.isOpen = false;
  }

  toggle() {
    this.isOpen = !this.isOpen;
    const modal = document.getElementById('book-modal');
    if (!modal) return;

    if (this.isOpen) {
      soundManager.playInteract();
      this.render();
      modal.classList.remove('hidden');
    } else {
      modal.classList.add('hidden');
    }
  }

  toggleToQuests() {
    this.currentTab = 'quests';
    if (!this.isOpen) {
      this.toggle();
    } else {
      this.render();
    }
  }

  render() {
    const modal = document.getElementById('book-modal');
    if (!modal || !this.uiManager.game) return;

    const stats = this.uiManager.game.discoverySystem.getDiscoveryStats();
    const quests = this.uiManager.game.questSystem.getAllQuestsWithProgress();

    modal.innerHTML = `
      <div class="modal-backdrop"></div>
      <div class="frame-wrp" style="max-width: 920px;">
        <div class="frame-wrp-inner">
          <button aria-label="Close" class="nes-btn is-error close-btn-position" id="btn-close-book">×</button>
          <div class="frame pixel-corners">
            <!-- Header -->
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #334155; padding-bottom: 10px; margin-bottom: 12px;">
              <div>
                <h2 style="font-size: 13px; color: #f87171; margin-bottom: 4px;">📖 Campus Discovery Book</h2>
                <p style="font-size: 8px; color: #94a3b8;">Directory of all ${stats.total} registered university landmarks &amp; active missions</p>
              </div>
              <span class="chip" style="background: #1e293b; border: 2px solid #000; padding: 4px 8px; font-size: 8px; color: #fef08a;">
                DISCOVERED: ${stats.discovered} / ${stats.total} (${stats.percent}%) · ${stats.score} PTS
              </span>
            </div>

            <!-- Navigation Tabs -->
            <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px;">
              <button class="nes-btn ${this.currentTab === 'all' ? 'is-primary' : ''}" data-tab="all">ALL (#${stats.total})</button>
              <button class="nes-btn ${this.currentTab === 'nature' ? 'is-success' : ''}" data-tab="nature">LAKES &amp; ROCKS</button>
              <button class="nes-btn ${this.currentTab === 'academic' ? 'is-warning' : ''}" data-tab="academic">ACADEMIC</button>
              <button class="nes-btn ${this.currentTab === 'residential' ? 'is-primary' : ''}" data-tab="residential">HOSTELS</button>
              <button class="nes-btn ${this.currentTab === 'sports' ? 'is-success' : ''}" data-tab="sports">SPORTS &amp; HUBS</button>
              <button class="nes-btn ${this.currentTab === 'quests' ? 'is-error' : ''}" data-tab="quests">QUESTS (${quests.filter(q => q.isComplete).length}/${quests.length})</button>
            </div>

            <!-- Screen Frame -->
            <div class="book-screen-frame">
              ${this.currentTab === 'quests' ? this.renderQuestsView(quests) : this.renderPlaceBook(stats)}
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindEvents(modal);
  }

  renderPlaceBook(stats) {
    const allLocs = this.uiManager.game.discoverySystem.getAllLocationsWithStatus();

    // Filter
    let filtered = allLocs.filter(loc => {
      if (this.currentTab === 'nature') return loc.category === 'nature-rocks' || loc.isLake || loc.isMajorWonder;
      if (this.currentTab === 'academic') return loc.category === 'academic' || loc.category === 'research';
      if (this.currentTab === 'residential') return loc.category === 'residential';
      if (this.currentTab === 'sports') return loc.category === 'sports' || loc.category === 'student-life' || loc.category === 'amenities';
      return true;
    });

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(loc =>
        loc.name.toLowerCase().includes(q) ||
        loc.shortName.toLowerCase().includes(q) ||
        `#${loc.id}`.includes(q)
      );
    }

    // Default selection
    if (!filtered.some(l => l.id === this.selectedLocationId) && filtered.length > 0) {
      this.selectedLocationId = filtered[0].id;
    }

    const selectedLoc = allLocs.find(l => l.id === this.selectedLocationId) || filtered[0] || allLocs[0];
    const isSelDiscovered = selectedLoc.isDiscovered;

    return `
      <div class="book-dual-layout">
        <!-- Left Pane: Location Index List -->
        <div class="book-list-pane">
          <div class="book-search-box">
            <input type="text" id="book-search" placeholder="🔍 Search places..." aria-label="Search places" value="${this.searchQuery}">
          </div>
          <div class="book-items-scroll">
            ${filtered.map(loc => `
              <div class="book-entry-row ${loc.id === this.selectedLocationId ? 'selected' : ''} ${loc.isDiscovered ? 'entry-discovered' : 'entry-hidden'}" data-loc-id="${loc.id}">
                <span class="entry-marker">${loc.isDiscovered ? '📍' : '·'}</span>
                <span class="entry-num">#${loc.id}</span>
                <span class="entry-name">${loc.isDiscovered ? loc.shortName : 'Not found yet'}</span>
                <span class="entry-check">${loc.isDiscovered ? '✓' : ''}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Right Pane: Detail Display Card -->
        <div class="book-detail-pane">
          <div class="book-detail-card">
            <div class="detail-card-top">
              <div class="detail-num-tag">#${selectedLoc.id}</div>
              <div class="detail-category-badge">${selectedLoc.category.toUpperCase()}</div>
            </div>

            <h3 class="detail-title">${isSelDiscovered ? selectedLoc.name : 'Unknown Campus Landmark'}</h3>

            <div class="detail-photo-box">
              <div class="detail-icon-display">${isSelDiscovered ? (selectedLoc.isLake ? '🌊' : (selectedLoc.id === 27 ? '🍄' : '🏛️')) : '❓'}</div>
              <div class="detail-zone-label">${selectedLoc.zone.toUpperCase()} ZONE</div>
            </div>

            <div class="detail-description">
              ${isSelDiscovered
                ? `<p>${selectedLoc.description}</p>`
                : `<p class="undisc-hint">Location data unavailable. Visit this campus zone to register details and earn exploration score.</p>`}
            </div>

            ${isSelDiscovered && selectedLoc.trivia ? `
              <div class="detail-fact-box">
                <strong>💡 LORE:</strong> ${selectedLoc.trivia}
              </div>
            ` : ''}

            <div class="detail-footer">
              <span class="detail-pts-tag">+${selectedLoc.points} PTS</span>
              <span class="detail-status-tag ${isSelDiscovered ? 'status-registered' : 'status-unseen'}">
                ${isSelDiscovered ? 'REGISTERED ★' : 'NOT FOUND'}
              </span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderQuestsView(quests) {
    return `
      <div class="book-quests-pane">
        <h3 class="quests-pane-title">CAMPUS MISSION QUESTS</h3>
        <div class="book-quests-list">
          ${quests.map(quest => `
            <div class="book-quest-card ${quest.isComplete ? 'book-quest-done' : ''}">
              <div class="book-quest-top">
                <span class="pquest-icon">${quest.isComplete ? '🏆' : '🎯'}</span>
                <span class="pquest-title">${quest.title}</span>
                <span class="pquest-pts">+${quest.rewardPoints} PTS</span>
              </div>
              <p class="pquest-desc">${quest.description}</p>
              <div class="pquest-steps">
                ${quest.objectives.map(obj => `
                  <div class="pquest-step-item ${obj.completed ? 'step-done' : ''}">
                    <span>${obj.completed ? '🔴' : '⚪'}</span>
                    <span>${obj.description}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  bindEvents(modal) {
    document.getElementById('btn-close-book')?.addEventListener('click', () => this.toggle());

    modal.querySelectorAll('.book-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        soundManager.playInteract();
        this.currentTab = e.currentTarget.dataset.tab;
        this.render();
      });
    });

    const searchInput = document.getElementById('book-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value;
        const screen = modal.querySelector('.book-screen-frame');
        if (screen) {
          const stats = this.uiManager.game.discoverySystem.getDiscoveryStats();
          screen.innerHTML = this.renderPlaceBook(stats);
          this.bindEntryClickEvents(modal);
        }
      });
    }

    this.bindEntryClickEvents(modal);
  }

  bindEntryClickEvents(modal) {
    modal.querySelectorAll('.book-entry-row').forEach(row => {
      row.addEventListener('click', (e) => {
        soundManager.playInteract();
        this.selectedLocationId = parseInt(e.currentTarget.dataset.locId, 10);
        const stats = this.uiManager.game.discoverySystem.getDiscoveryStats();
        const screen = modal.querySelector('.book-screen-frame');
        if (screen) {
          screen.innerHTML = this.renderPlaceBook(stats);
          this.bindEntryClickEvents(modal);
        }
      });
    });
  }
}
