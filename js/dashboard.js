/* ==============================
   Dashboard Page Logic
   ============================== */
const Dashboard = {
    radarCtx: null,

    init() {
        this.renderSystemMessages();
        this.renderDailyLog();
        this.initRadarChart();
        this.initAvatarUpload();
        this.initNameEditor();
        this.initDailyLoginCheckbox();
        this.loadAvatar();
        Engine.updateAllUI();
    },

    /* ---- Profile Picture Upload ---- */
    initAvatarUpload() {
        const frame = document.getElementById('avatarFrame');
        const fileInput = document.getElementById('avatarUpload');

        if (frame && fileInput) {
            frame.addEventListener('click', (e) => {
                // Don't trigger if clicking the file input itself
                if (e.target === fileInput) return;
                fileInput.click();
            });

            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;

                const reader = new FileReader();
                reader.onload = (ev) => {
                    const dataUrl = ev.target.result;
                    // Save to localStorage
                    try {
                        localStorage.setItem('sl_avatar', dataUrl);
                    } catch (err) {
                        Engine.showToast('Image too large! Try a smaller one.', 'error');
                        return;
                    }
                    this.displayAvatar(dataUrl);
                    Engine.showToast('Profile picture updated!', 'success');
                };
                reader.readAsDataURL(file);
            });
        }
    },

    loadAvatar() {
        const saved = localStorage.getItem('sl_avatar');
        if (saved) {
            this.displayAvatar(saved);
        }
    },

    displayAvatar(dataUrl) {
        const img = document.getElementById('playerAvatarImg');
        const placeholder = document.getElementById('playerAvatarDisplay');
        if (img && placeholder) {
            img.src = dataUrl;
            img.style.display = 'block';
            placeholder.style.display = 'none';
        }
    },

    /* ---- Name Editor ---- */
    initNameEditor() {
        const editBtn = document.getElementById('editNameBtn');
        const nameSpan = document.getElementById('playerName');

        if (editBtn && nameSpan) {
            editBtn.addEventListener('click', () => {
                if (nameSpan.contentEditable === 'true') {
                    // Save
                    nameSpan.contentEditable = 'false';
                    nameSpan.style.borderBottom = 'none';
                    nameSpan.style.outline = 'none';
                    const newName = nameSpan.textContent.trim();
                    if (newName) {
                        const player = Storage.getPlayer();
                        player.name = newName;
                        Storage.savePlayer(player);
                        Engine.updateAllUI();
                        Engine.showToast('Name updated!', 'success');
                    }
                    editBtn.textContent = '✏️';
                } else {
                    // Enable editing
                    nameSpan.contentEditable = 'true';
                    nameSpan.style.borderBottom = '2px solid var(--blue-400)';
                    nameSpan.style.outline = 'none';
                    nameSpan.focus();
                    editBtn.textContent = '💾';

                    // Select all text
                    const range = document.createRange();
                    range.selectNodeContents(nameSpan);
                    const sel = window.getSelection();
                    sel.removeAllRanges();
                    sel.addRange(range);
                }
            });

            // Save on Enter key
            nameSpan.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    editBtn.click();
                }
            });
        }
    },

    /* ---- Daily Login Checkbox ---- */
    initDailyLoginCheckbox() {
        const checkbox = document.getElementById('dailyLoginCheckbox');
        if (!checkbox) return;

        // Check if already logged in today
        const loginCheck = Engine.checkDailyLogin();
        if (loginCheck.alreadyLoggedIn) {
            checkbox.checked = true;
            checkbox.disabled = true;
        }

        checkbox.addEventListener('change', () => {
            if (checkbox.checked) {
                const result = Engine.performDailyLogin();
                checkbox.disabled = true;

                Engine.showToast(
                    `Daily Login! +${result.goldReward} Gold | Streak: ${result.streak} 🔥`,
                    'gold'
                );

                this.renderSystemMessages();
                this.renderDailyLog();
                Engine.updateAllUI();
            }
        });
    },

    /* ---- System Messages ---- */
    renderSystemMessages() {
        const container = document.getElementById('systemMessages');
        if (!container) return;

        const player = Storage.getPlayer();
        const quests = Storage.getQuests();
        const activeQuests = quests.filter(q => !q.completed && !q.failed);
        const completedToday = quests.filter(q => q.completed && !q.failed);
        const totalQuests = activeQuests.length + completedToday.length;
        const multiplier = Engine.getStreakMultiplier(player.streak);
        const loginCheck = Engine.checkDailyLogin();
        const gates = Storage.getGates();
        const currentBoss = gates.find(g => g.unlocked && !g.completed);

        let html = '';

        // ── STREAK STATUS ──
        html += `
            <div class="sys-msg">
                <span class="sys-msg-title" style="color:var(--gold-400);">⚡ STREAK STATUS ⚡</span>
                Streak: <span class="highlight-gold">${player.streak} Day${player.streak !== 1 ? 's' : ''}</span>
            </div>`;

        // ── SYSTEM GIFT / LOGIN STATUS ──
        if (loginCheck.alreadyLoggedIn) {
            if (multiplier > 1) {
                html += `
                    <div class="sys-msg">
                        <span class="sys-msg-title" style="color:var(--red-400);">🎁 SYSTEM GIFT 🎁</span>
                        <span class="highlight-gold">${multiplier}x Boost Activated</span><br>
                        <span style="color:var(--green-400);">● Logged-In</span>
                    </div>`;
            } else {
                html += `
                    <div class="sys-msg">
                        <span style="color:var(--green-400);">● Logged-In</span> — 
                        The system acknowledges your presence.
                    </div>`;
            }
        } else {
            html += `
                <div class="sys-msg">
                    <span class="sys-msg-title" style="color:var(--red-400);">🔴 Log-In Required!</span>
                    The system detects inactivity... Time is slipping away.
                </div>`;
        }

        // ── QUEST WARNING / STATUS ──
        if (quests.length === 0) {
            html += `
                <div class="sys-msg">
                    <span class="sys-msg-title" style="color:var(--red-400);">🔴 No new quests detected.</span>
                    The system remains silent. Perhaps fate is waiting for you to act...
                </div>`;
        } else if (activeQuests.length > 0) {
            html += `
                <div class="sys-msg">
                    <span class="sys-msg-title" style="color:var(--gold-400);">⚠ SYSTEM WARNING ⚠</span>
                    ⚔ Your Quest is Not Yet Complete!<br>
                    <em style="color:var(--text-secondary);">Your path is still uncertain. The System urges you to continue...</em>
                </div>`;

            // ── DIVIDER ──
            html += `<div class="sys-divider">───── ✕ ─────</div>`;

            // ── QUEST PROGRESS ──
            html += `
                <div class="sys-msg">
                    <span>📊 Progress: <span class="highlight-blue">[${completedToday.length}/${totalQuests}]</span></span><br>
                    <span style="color:var(--purple-400);">📋 Remaining Quests:</span>
                    <ul class="sys-quest-list">
                        ${activeQuests.map(q => `<li>⚔ ${q.name}</li>`).join('')}
                    </ul>
                </div>`;
        } else {
            html += `
                <div class="sys-msg">
                    <span class="sys-msg-title" style="color:var(--green-400);">✅ All quests complete!</span>
                    <em>The system acknowledges your strength.</em>
                </div>`;
        }

        // ── DIVIDER ──
        html += `<div class="sys-divider">───── ✕ ─────</div>`;

        // ── GATE / BOSS CHALLENGE ──
        if (currentBoss) {
            const daysLeft = currentBoss.days - currentBoss.daysChecked.length;
            html += `
                <div class="sys-msg">
                    <span style="color:var(--red-400);">⚔ A new challenge awaits! ⚔</span><br>
                    🔒 Next Gate unlocks at: <span class="highlight-gold">${currentBoss.rewards.gold} Gold</span>.<br>
                    📊 Days remaining: <span class="highlight-blue">${daysLeft}</span>
                </div>`;
        } else {
            const nextBoss = gates.find(g => !g.unlocked);
            if (nextBoss) {
                html += `
                    <div class="sys-msg">
                        <span style="color:var(--purple-400);">🔮 The next Gate stirs...</span><br>
                        Defeat the previous boss to proceed.
                    </div>`;
            } else {
                html += `
                    <div class="sys-msg">
                        <span style="color:var(--gold-400);">👑 All Gates conquered!</span><br>
                        You have proven yourself, Shadow Monarch.
                    </div>`;
            }
        }

        // ── CLOSING ──
        html += `
            <div class="sys-msg" style="margin-top:12px; font-style:italic; color:var(--text-muted);">
                The System awaits your next move...
            </div>`;

        container.innerHTML = html;
    },

    /* ---- Daily Log ---- */
    renderDailyLog() {
        const container = document.getElementById('dailyLogContent');
        if (!container) return;

        const logs = Storage.getLogs();
        if (logs.length === 0) {
            container.innerHTML = '<p class="log-entry">Welcome, Hunter. Begin your journey.</p>';
            return;
        }

        container.innerHTML = logs.slice(0, 20).map(log => `
            <div class="log-entry">
                <span class="log-time">${Engine.formatTime(log.timestamp)}</span>
                ${log.message}
            </div>
        `).join('');
    },

    /* ---- Radar Chart (Auto-Calculated) ---- */
    initRadarChart() {
        const canvas = document.getElementById('radarChart');
        if (!canvas) return;
        this.radarCtx = canvas.getContext('2d');
        this.drawRadar();
    },

    calculateStats() {
        const quests = Storage.getQuests();
        const habits = Storage.getHabits();
        const player = Storage.getPlayer();
        const completedQuests = quests.filter(q => q.completed && !q.failed);

        // FIT = habits with workout-like names + habit streaks
        const fitHabits = habits.filter(h =>
            /workout|exercise|gym|run|push|pull|fit|strength|cardio/i.test(h.name)
        );
        const fitScore = Math.min(10, 1 + Math.floor(fitHabits.reduce((sum, h) => sum + h.currentStreak, 0) / 3) +
            Math.floor(habits.reduce((sum, h) => sum + h.totalCompletions, 0) / 20));

        // SOC = social quests + overall engagement
        const socScore = Math.min(10, 1 + Math.floor(player.loginCount / 5) +
            Math.floor(player.streak / 7));

        // INT = completed quests with study/learn/read keywords + total quests
        const intQuests = completedQuests.filter(q =>
            /study|learn|read|book|code|program|math|science|research|homework/i.test(q.name)
        );
        const intScore = Math.min(10, 1 + intQuests.length +
            Math.floor(completedQuests.length / 5));

        // DIS = discipline = streak consistency + habit completion rate
        const disScore = Math.min(10, 1 + Math.floor(player.streak / 3) +
            Math.floor(player.bestStreak / 5) +
            Math.floor(habits.reduce((sum, h) => sum + h.currentStreak, 0) / 5));

        // FOC = focus = pomodoro completions + quest completions
        const focScore = Math.min(10, 1 + Math.floor(completedQuests.length / 3) +
            Math.floor(player.totalXP / 200));

        // FIN = financial/gold management
        const finScore = Math.min(10, 1 + Math.floor(player.totalGold / 100) +
            Math.floor(player.gold / 50));

        return [fitScore, socScore, intScore, disScore, focScore, finScore];
    },

    drawRadar() {
        const ctx = this.radarCtx;
        if (!ctx) return;
        const canvas = ctx.canvas;
        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const radius = Math.min(cx, cy) - 50;

        ctx.clearRect(0, 0, w, h);

        const labels = ['FIT', 'SOC', 'INT', 'DIS', 'FOC', 'FIN'];
        const stats = this.calculateStats();
        const n = labels.length;
        const angleStep = (2 * Math.PI) / n;
        const startAngle = -Math.PI / 2;

        // Draw grid (10 levels)
        for (let lvl = 1; lvl <= 10; lvl++) {
            const r = (lvl / 10) * radius;
            ctx.beginPath();
            for (let i = 0; i <= n; i++) {
                const angle = startAngle + i * angleStep;
                const x = cx + r * Math.cos(angle);
                const y = cy + r * Math.sin(angle);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = `rgba(124, 58, 237, ${0.1 + lvl * 0.02})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            // Level numbers on first axis
            const lx = cx + r * Math.cos(startAngle) + 12;
            const ly = cy + r * Math.sin(startAngle);
            ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
            ctx.font = '10px Inter';
            ctx.textAlign = 'left';
            ctx.fillText(lvl, lx, ly + 4);
        }

        // Draw axis lines
        for (let i = 0; i < n; i++) {
            const angle = startAngle + i * angleStep;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
            ctx.strokeStyle = 'rgba(124, 58, 237, 0.15)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        // Draw data polygon
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
            const idx = i % n;
            const angle = startAngle + idx * angleStep;
            const val = stats[idx] / 10;
            const x = cx + val * radius * Math.cos(angle);
            const y = cy + val * radius * Math.sin(angle);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }

        // Fill
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        gradient.addColorStop(0, 'rgba(124, 58, 237, 0.3)');
        gradient.addColorStop(1, 'rgba(74, 158, 255, 0.15)');
        ctx.fillStyle = gradient;
        ctx.fill();

        // Stroke
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.8)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw data points
        for (let i = 0; i < n; i++) {
            const angle = startAngle + i * angleStep;
            const val = stats[i] / 10;
            const x = cx + val * radius * Math.cos(angle);
            const y = cy + val * radius * Math.sin(angle);

            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#a855f7';
            ctx.fill();
            ctx.strokeStyle = 'rgba(168, 85, 247, 0.6)';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Glow
            ctx.beginPath();
            ctx.arc(x, y, 10, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(168, 85, 247, 0.2)';
            ctx.fill();
        }

        // Draw labels
        for (let i = 0; i < n; i++) {
            const angle = startAngle + i * angleStep;
            const lx = cx + (radius + 30) * Math.cos(angle);
            const ly = cy + (radius + 30) * Math.sin(angle);

            ctx.fillStyle = '#a855f7';
            ctx.font = 'bold 13px Orbitron';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(labels[i], lx, ly);
        }
    },

    refresh() {
        this.renderSystemMessages();
        this.renderDailyLog();
        this.drawRadar();

        // Update daily login checkbox
        const checkbox = document.getElementById('dailyLoginCheckbox');
        if (checkbox) {
            const loginCheck = Engine.checkDailyLogin();
            if (loginCheck.alreadyLoggedIn) {
                checkbox.checked = true;
                checkbox.disabled = true;
            }
        }

        Engine.updateAllUI();
    }
};
