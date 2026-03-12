/* ==============================
   Gates (Random Dungeon) Page Logic
   ============================== */
const Gates = {

    /* ---- Spawn intervals by rank (min-max days between gates) ---- */
    SPAWN_INTERVALS: {
        E: { min: 3, max: 5 },
        D: { min: 5, max: 8 },
        C: { min: 7, max: 12 },
        B: { min: 10, max: 15 },
        A: { min: 14, max: 21 },
        S: { min: 21, max: 30 }
    },

    /* ---- Acceptance window (days to accept before gate vanishes) ---- */
    ACCEPT_WINDOW: {
        E: 3, D: 3, C: 3, B: 2, A: 2, S: 2
    },

    /* ---- Rank weights by player level (higher level = higher rank gates) ---- */
    getRankWeights(playerLevel) {
        if (playerLevel >= 101) return { E: 5,  D: 10, C: 20, B: 25, A: 25, S: 15 };
        if (playerLevel >= 71)  return { E: 5,  D: 15, C: 25, B: 30, A: 20, S: 5  };
        if (playerLevel >= 46)  return { E: 10, D: 15, C: 30, B: 30, A: 15, S: 0  };
        if (playerLevel >= 26)  return { E: 15, D: 25, C: 35, B: 20, A: 5,  S: 0  };
        if (playerLevel >= 11)  return { E: 25, D: 35, C: 30, B: 10, A: 0,  S: 0  };
        return                         { E: 50, D: 35, C: 15, B: 0,  A: 0,  S: 0  };
    },

    /* ---- Pick a random rank based on weights ---- */
    pickRandomRank(weights) {
        const entries = Object.entries(weights).filter(([, w]) => w > 0);
        const total = entries.reduce((sum, [, w]) => sum + w, 0);
        let roll = Math.random() * total;
        for (const [rank, weight] of entries) {
            roll -= weight;
            if (roll <= 0) return rank;
        }
        return entries[0][0];
    },

    /* ---- Pick a random boss from the pool ---- */
    pickRandomBoss(rank, defeated) {
        const pool = Storage.BOSS_POOL.filter(b => b.rank === rank && !defeated.includes(b.id));
        // If all bosses of this rank are defeated, allow repeats
        const candidates = pool.length > 0 ? pool : Storage.BOSS_POOL.filter(b => b.rank === rank);
        return candidates[Math.floor(Math.random() * candidates.length)];
    },

    /* ---- Random int between min and max (inclusive) ---- */
    randInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    /* ---- Calculate next spawn date ---- */
    calcNextSpawnDate(rank) {
        const interval = this.SPAWN_INTERVALS[rank] || this.SPAWN_INTERVALS.E;
        const days = this.randInt(interval.min, interval.max);
        const date = new Date();
        date.setDate(date.getDate() + days);
        date.setHours(0, 0, 0, 0);
        return date.toISOString();
    },

    /* ================================================================
       INIT — Check gate state, spawn if needed, render
       ================================================================ */
    init() {
        this.checkGateSpawn();
        this.render();
    },

    /* ---- Check if a new gate should spawn ---- */
    checkGateSpawn() {
        const state = Storage.getGateState();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // If there's an active gate in progress, skip spawn logic
        if (state.currentGate && state.currentGate.status === 'in_progress') {
            return;
        }

        // If there's a spawned gate, check if acceptance window expired
        if (state.currentGate && state.currentGate.status === 'spawned') {
            const windowEnd = new Date(state.currentGate.windowEnd);
            if (today > windowEnd) {
                // Gate vanished!
                state.history.push({
                    bossId: state.currentGate.bossId,
                    bossName: state.currentGate.name,
                    result: 'vanished',
                    date: new Date().toISOString()
                });
                Storage.addLog({
                    type: 'gate_vanished',
                    message: `🌀 The ${state.currentGate.name} gate has vanished... You missed your chance.`
                });

                // Schedule next spawn
                const rank = state.currentGate.rank;
                state.currentGate = null;
                state.nextSpawnDate = this.calcNextSpawnDate(rank);
                Storage.saveGateState(state);
                return;
            }
            // Window still open, nothing to do
            return;
        }

        // If no gate and no spawn date, set first spawn to tomorrow
        if (!state.nextSpawnDate) {
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            state.nextSpawnDate = tomorrow.toISOString();
            Storage.saveGateState(state);
            return;
        }

        // Check if it's time to spawn
        const spawnDate = new Date(state.nextSpawnDate);
        if (today >= spawnDate) {
            // SPAWN a new gate!
            const player = Storage.getPlayer();
            const weights = this.getRankWeights(player.level);
            const rank = this.pickRandomRank(weights);
            const boss = this.pickRandomBoss(rank, state.defeated);

            if (!boss) return;

            const windowDays = this.ACCEPT_WINDOW[rank] || 3;
            const windowEnd = new Date(today);
            windowEnd.setDate(windowEnd.getDate() + windowDays);

            state.currentGate = {
                bossId: boss.id,
                name: boss.name,
                rank: boss.rank,
                emoji: boss.emoji,
                days: boss.days,
                rewards: boss.rewards,
                instructions: boss.instructions,
                hint: boss.hint,
                status: 'spawned',       // spawned | in_progress | completed | failed
                spawnedAt: today.toISOString(),
                windowEnd: windowEnd.toISOString(),
                acceptedAt: null,
                daysChecked: [],
                losses: 0
            };
            state.nextSpawnDate = null;
            Storage.saveGateState(state);

            Storage.addLog({
                type: 'gate_spawned',
                message: `🚪 A ${rank}-Rank Gate has appeared! ${boss.emoji} ${boss.name} awaits... (${windowDays} days to accept)`
            });

            Engine.showToast(`🚪 A ${rank}-Rank Gate has appeared! ${boss.emoji} ${boss.name}`, 'gold');
        }
    },

    /* ---- Accept the gate challenge ---- */
    acceptGate() {
        const state = Storage.getGateState();
        if (!state.currentGate || state.currentGate.status !== 'spawned') return;

        state.currentGate.status = 'in_progress';
        state.currentGate.acceptedAt = new Date().toISOString();
        Storage.saveGateState(state);

        Storage.addLog({
            type: 'gate_accepted',
            message: `⚔️ You entered the ${state.currentGate.rank}-Rank Gate! ${state.currentGate.emoji} ${state.currentGate.name} — ${state.currentGate.days} days to conquer!`
        });

        Engine.showToast(`⚔️ Challenge accepted! Defeat ${state.currentGate.name}!`, 'success');
        this.render();
        Dashboard.renderSystemMessages();
        Dashboard.renderDailyLog();
    },

    /* ---- Check in a day ---- */
    checkDay() {
        const state = Storage.getGateState();
        const gate = state.currentGate;
        if (!gate || gate.status !== 'in_progress') return;

        const today = new Date().toDateString();
        if (gate.daysChecked.includes(today)) {
            Engine.showToast('Already checked in today!', 'info');
            return;
        }

        gate.daysChecked.push(today);
        Storage.saveGateState(state);

        const dayNum = gate.daysChecked.length;
        Engine.addXP(30 + (gate.rank === 'S' ? 50 : gate.rank === 'A' ? 30 : gate.rank === 'B' ? 20 : 10));
        Engine.addGold(15);

        Storage.addLog({
            type: 'gate_progress',
            message: `${gate.emoji} ${gate.name}: Day ${dayNum}/${gate.days} complete!`
        });

        Engine.showToast(`Day ${dayNum}/${gate.days} complete! Keep going!`, 'success');

        // Check if boss defeated
        if (gate.daysChecked.length >= gate.days) {
            this.defeatBoss();
        }

        this.render();
        Dashboard.renderSystemMessages();
        Dashboard.renderDailyLog();
    },

    /* ---- Boss defeated ---- */
    defeatBoss() {
        const state = Storage.getGateState();
        const gate = state.currentGate;

        gate.status = 'completed';

        // Track defeat
        if (!state.defeated.includes(gate.bossId)) {
            state.defeated.push(gate.bossId);
        }
        state.history.push({
            bossId: gate.bossId,
            bossName: gate.name,
            result: 'defeated',
            date: new Date().toISOString()
        });

        // Award rewards
        Engine.addGold(gate.rewards.gold);
        Engine.addXP(gate.rewards.xp);

        Storage.addLog({
            type: 'boss_defeated',
            message: `🏆 BOSS DEFEATED: ${gate.name}! Earned ${gate.rewards.gold} Gold + ${gate.rewards.item}`
        });

        Engine.showRewardPopup(`Boss Defeated: ${gate.name}!`, gate.rewards.xp, gate.rewards.gold);

        // Schedule next gate spawn
        state.nextSpawnDate = this.calcNextSpawnDate(gate.rank);
        state.currentGate = null;
        Storage.saveGateState(state);
    },

    /* ---- Log a loss (reset gate progress) ---- */
    logLoss() {
        const state = Storage.getGateState();
        const gate = state.currentGate;
        if (!gate || gate.status !== 'in_progress') return;

        gate.losses++;
        gate.daysChecked = [];

        Storage.saveGateState(state);

        Engine.removeXP(50);
        Engine.removeGold(30);

        Storage.addLog({
            type: 'boss_loss',
            message: `${gate.emoji} ${gate.name}: Progress reset! Loss #${gate.losses}`
        });

        Engine.showPenalty(`${gate.name} has defeated you...`, 50, 30);
        this.render();
    },

    /* ---- Abandon a gate (forfeit) ---- */
    abandonGate() {
        const state = Storage.getGateState();
        const gate = state.currentGate;
        if (!gate) return;

        state.history.push({
            bossId: gate.bossId,
            bossName: gate.name,
            result: 'abandoned',
            date: new Date().toISOString()
        });

        Engine.removeXP(100);
        Engine.removeGold(50);

        Storage.addLog({
            type: 'gate_abandoned',
            message: `💀 You fled from ${gate.name}... -100 XP, -50 Gold`
        });

        Engine.showPenalty(`You fled from ${gate.name}...`, 100, 50);

        state.currentGate = null;
        state.nextSpawnDate = this.calcNextSpawnDate(gate.rank);
        Storage.saveGateState(state);

        this.render();
        Dashboard.renderSystemMessages();
    },

    /* ================================================================
       RENDER — Show the current gate state
       ================================================================ */
    render() {
        const state = Storage.getGateState();
        const gate = state.currentGate;

        this.renderBossCard(gate, state);
        this.renderSystemPanel(gate, state);
        this.renderPillars(gate);
    },

    renderPillars(gate) {
        const leftPillar = document.getElementById('leftGatePillar');
        const rightPillar = document.getElementById('rightGatePillar');
        if (!leftPillar || !rightPillar) return;

        const rankColors = { E: 'e-rank', D: 'd-rank', C: 'c-rank', B: 'b-rank', A: 'a-rank', S: 's-rank' };

        if (gate) {
            const rankClass = rankColors[gate.rank] || 'e-rank';
            leftPillar.className = `gate-pillar glass-panel ${rankClass}`;
            leftPillar.innerHTML = `
                <div class="gate-rank">${gate.rank}-RANK GATE</div>
                <div class="gate-boss-name">THE ${gate.name.toUpperCase()}</div>`;
            rightPillar.className = leftPillar.className;
            rightPillar.innerHTML = leftPillar.innerHTML;
        } else {
            leftPillar.className = 'gate-pillar glass-panel e-rank';
            leftPillar.innerHTML = `
                <div class="gate-rank">GATE DORMANT</div>
                <div class="gate-boss-name">AWAITING...</div>`;
            rightPillar.className = leftPillar.className;
            rightPillar.innerHTML = leftPillar.innerHTML;
        }
    },

    renderBossCard(gate, state) {
        const bossCard = document.getElementById('currentBossCard');
        const title = document.getElementById('gatesBossTitle');
        if (!bossCard) return;

        // ---- NO ACTIVE GATE ----
        if (!gate) {
            if (title) title.textContent = 'AWAITING NEXT GATE';
            const nextSpawn = state.nextSpawnDate ? new Date(state.nextSpawnDate) : null;
            const now = new Date();
            let countdown = '';
            if (nextSpawn) {
                const daysLeft = Math.max(0, Math.ceil((nextSpawn - now) / (1000 * 60 * 60 * 24)));
                countdown = daysLeft === 0
                    ? '<span class="highlight-gold">A gate could appear any moment...</span>'
                    : `Next gate in approximately <span class="highlight-blue">${daysLeft} day${daysLeft !== 1 ? 's' : ''}</span>`;
            }

            const totalDefeated = state.defeated.length;
            bossCard.innerHTML = `
                <div class="gate-waiting">
                    <span class="gate-waiting-icon">🌀</span>
                    <h3>No Active Gate</h3>
                    <p class="gate-waiting-text">The dungeon is quiet... for now.</p>
                    <p class="gate-waiting-countdown">${countdown}</p>
                    <div class="gate-stats-mini">
                        <span>🏆 Bosses Defeated: <strong>${totalDefeated}</strong></span>
                        <span>📜 Total Encounters: <strong>${state.history.length}</strong></span>
                    </div>
                </div>`;
            return;
        }

        if (title) title.textContent = `THE ${gate.name.toUpperCase()}`;

        // ---- GATE SPAWNED (acceptance window) ----
        if (gate.status === 'spawned') {
            const windowEnd = new Date(gate.windowEnd);
            const now = new Date();
            const hoursLeft = Math.max(0, Math.ceil((windowEnd - now) / (1000 * 60 * 60)));
            const daysLeft = Math.ceil(hoursLeft / 24);

            bossCard.innerHTML = `
                <div class="gate-spawn-alert">
                    <span class="boss-emoji-large">${gate.emoji}</span>
                    <h3 class="boss-name">${gate.name}</h3>
                    <span class="gate-rank-badge ${gate.rank.toLowerCase()}-rank">${gate.rank}-RANK</span>
                    <p class="gate-spawn-desc">${gate.hint}</p>
                    <div class="gate-window-timer">
                        <span class="gate-window-label">⏰ ACCEPTANCE WINDOW</span>
                        <span class="gate-window-time">${daysLeft} day${daysLeft !== 1 ? 's' : ''} remaining</span>
                    </div>
                    <div class="gate-spawn-rewards">
                        <span>💰 ${gate.rewards.gold} Gold</span>
                        <span>⚡ ${gate.rewards.xp} XP</span>
                        <span>⚔️ ${gate.rewards.item}</span>
                    </div>
                    <p class="gate-spawn-challenge">📋 ${gate.instructions}</p>
                    <p class="gate-spawn-days">📅 Requires ${gate.days} days to complete</p>
                    <button class="btn btn-primary btn-glow gate-accept-btn" onclick="Gates.acceptGate()">
                        ⚔️ ACCEPT CHALLENGE
                    </button>
                </div>`;
            return;
        }

        // ---- GATE IN PROGRESS ----
        if (gate.status === 'in_progress') {
            const daysCompleted = gate.daysChecked.length;
            const progress = (daysCompleted / gate.days) * 100;
            const today = new Date().toDateString();
            const todayChecked = gate.daysChecked.includes(today);

            let daysHtml = '';
            for (let i = 1; i <= gate.days; i++) {
                const isChecked = i <= daysCompleted;
                const isCurrent = i === daysCompleted + 1;
                daysHtml += `
                    <div class="boss-day ${isChecked ? 'done' : isCurrent ? 'current' : ''}">
                        <div class="boss-day-checkbox ${isChecked ? 'checked' : ''}"
                             ${!isChecked && isCurrent && !todayChecked ? `onclick="Gates.checkDay()"` : ''}>
                            ${isChecked ? '✓' : isCurrent ? '' : ''}
                        </div>
                        <span class="boss-day-label">Day ${i}</span>
                    </div>`;
            }

            bossCard.innerHTML = `
                <span class="boss-emoji-large">${gate.emoji}</span>
                <h3 class="boss-name">${gate.name} <span class="gate-rank-badge ${gate.rank.toLowerCase()}-rank">${gate.rank}-RANK</span></h3>
                <div class="boss-days">${daysHtml}</div>
                <div class="boss-progress">
                    <div class="boss-progress-bar">
                        <div class="boss-progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <span class="boss-progress-text">${daysCompleted}/${gate.days} days</span>
                </div>
                <p class="boss-losses">🔴 Losses: ${gate.losses}</p>
                <div class="gate-action-btns">
                    <button class="btn btn-danger" onclick="Gates.logLoss()">Log Loss</button>
                    <button class="btn btn-ghost" onclick="Gates.abandonGate()">Abandon</button>
                </div>`;
            return;
        }

        // ---- GATE COMPLETED (brief victory state) ----
        if (gate.status === 'completed') {
            bossCard.innerHTML = `
                <div class="gate-victory">
                    <span class="boss-emoji-large">${gate.emoji}</span>
                    <h3>🏆 ${gate.name} DEFEATED!</h3>
                    <p>+${gate.rewards.gold} Gold, +${gate.rewards.xp} XP</p>
                    <p>⚔️ Acquired: ${gate.rewards.item}</p>
                </div>`;
        }
    },

    renderSystemPanel(gate, state) {
        const sysPanel = document.getElementById('bossSystemPanel');
        if (!sysPanel) return;

        if (!gate) {
            const totalDefeated = state.defeated.length;
            sysPanel.innerHTML = `
                <div class="boss-sys-header">
                    <span>⚙️</span>
                    <span>The System</span>
                </div>
                <p class="boss-sys-text">The dungeon corridors are silent...</p>
                <p class="boss-sys-text" style="color:var(--purple-400);">🏆 Bosses Conquered: ${totalDefeated}/${Storage.BOSS_POOL.length}</p>
                <p class="boss-sys-text" style="color:var(--text-muted); margin-top:12px; font-style:italic;">
                    Stay vigilant, Hunter. Gates appear when fate demands it.
                </p>
                ${state.history.length > 0 ? `
                    <div class="boss-sys-history">
                        <h4>📜 Recent History</h4>
                        ${state.history.slice(-5).reverse().map(h => `
                            <p class="boss-sys-text">${h.result === 'defeated' ? '🏆' : h.result === 'vanished' ? '🌀' : '💀'} ${h.bossName} — ${h.result}</p>
                        `).join('')}
                    </div>
                ` : ''}`;
            return;
        }

        sysPanel.innerHTML = `
            <div class="boss-sys-header">
                <span>⚙️</span>
                <span>The System</span>
            </div>
            <p class="boss-sys-warning">⚠ SYSTEM WARNING ⚠</p>
            <p class="boss-sys-text">👀 ${gate.hint}</p>
            <p class="boss-sys-text" style="color: var(--red-400);">❗ <strong>Hunting Guide:</strong> ❗</p>
            <p class="boss-sys-text">• ${gate.instructions}</p>
            <p class="boss-sys-text">• Mark each day when complete</p>
            <p class="boss-sys-text">• If you miss a day, log your loss</p>
            <div class="boss-sys-rewards">
                <h4>🏆 Rewards:</h4>
                <p class="boss-sys-reward-item">💰 ${gate.rewards.gold} Gold</p>
                <p class="boss-sys-reward-item">⚡ ${gate.rewards.xp} XP</p>
                <p class="boss-sys-reward-item">⚔️ ${gate.rewards.item} (Inventory Unlock)</p>
            </div>
            <p class="boss-sys-text" style="margin-top:12px; color: var(--gold-400);">
                ⚔ The System demands action. The time to delay is over
            </p>
            <div class="boss-sys-history" style="margin-top:12px;">
                <p class="boss-sys-text" style="color:var(--purple-400);">🏆 Total Conquered: ${state.defeated.length}/${Storage.BOSS_POOL.length}</p>
            </div>`;
    },

    refresh() {
        this.checkGateSpawn();
        this.render();
    }
};
