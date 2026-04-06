/* ==============================
   Quests Page Logic
   ============================== */
const Quests = {
    pomoTimer: null,
    pomoSeconds: 50 * 60,
    pomoRunning: false,
    pomoMode: 'work',

    init() {
        this.renderQuests();
        this.initPomodoro();
        this.bindEvents();
        this.initTabs();
        this.updatePreview();
        this.renderDailyGym();
    },

    bindEvents() {
        // Add quest button
        document.getElementById('addQuestBtn')?.addEventListener('click', () => {
            document.getElementById('questModal').style.display = 'flex';
            this.renderGymSuggestions();
        });

        // Cancel quest
        document.getElementById('cancelQuest')?.addEventListener('click', () => {
            document.getElementById('questModal').style.display = 'none';
        });

        // Quest form
        document.getElementById('questForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.createQuest();
        });

        // Difficulty change updates preview
        document.getElementById('questDifficulty')?.addEventListener('change', () => {
            this.updatePreview();
        });

        // Pomo Settings Modal
        document.getElementById('pomoSettings')?.addEventListener('click', () => {
            const settings = Storage.getSettings();
            document.getElementById('setPomoWork').value = settings.pomoDuration || 50;
            document.getElementById('setPomoShort').value = settings.shortBreak || 5;
            document.getElementById('setPomoLong').value = settings.longBreak || 15;
            document.getElementById('pomoSettingsModal').style.display = 'flex';
        });

        document.getElementById('cancelPomoSettings')?.addEventListener('click', () => {
            document.getElementById('pomoSettingsModal').style.display = 'none';
        });

        document.getElementById('pomoSettingsForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const settings = Storage.getSettings();
            settings.pomoDuration = parseInt(document.getElementById('setPomoWork').value) || 50;
            settings.shortBreak = parseInt(document.getElementById('setPomoShort').value) || 5;
            settings.longBreak = parseInt(document.getElementById('setPomoLong').value) || 15;
            Storage.saveSettings(settings);
            
            document.getElementById('pomoSettingsModal').style.display = 'none';
            Engine.showToast('Timer settings saved!', 'success');
            this.resetPomodoro(); // Reset the timer to apply new settings immediately
        });
    },

    initTabs() {
        document.querySelectorAll('#page-quests .quest-tabs .quest-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#page-quests .quest-tabs .quest-tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const tab = btn.dataset.tab;
                if (tab === 'today') {
                    document.getElementById('questGrid').style.display = 'flex';
                    document.getElementById('completedQuests').style.display = 'none';
                } else {
                    document.getElementById('questGrid').style.display = 'none';
                    document.getElementById('completedQuests').style.display = 'flex';
                }
            });
        });
    },

    updatePreview() {
        const diff = document.getElementById('questDifficulty')?.value || 'C';
        const rewards = Engine.DIFFICULTY_REWARDS[diff];
        const previewXP = document.getElementById('previewXP');
        const previewGold = document.getElementById('previewGold');
        if (previewXP) previewXP.textContent = `${rewards.xp} XP`;
        if (previewGold) previewGold.textContent = `${rewards.gold} Credits`;
    },

    createQuest() {
        const name = document.getElementById('questName').value.trim();
        const from = document.getElementById('questFrom').value;
        const to = document.getElementById('questTo').value;
        const difficulty = document.getElementById('questDifficulty').value;
        const deadline = parseInt(document.getElementById('questDeadline').value) || 4;

        if (!name) return;

        const rewards = Engine.DIFFICULTY_REWARDS[difficulty];
        const quest = {
            id: Engine.generateId(),
            name,
            from,
            to,
            difficulty,
            deadline,
            xp: rewards.xp,
            gold: rewards.gold,
            completed: false,
            failed: false,
            emoji: Engine.getRandomEmoji(),
            createdAt: new Date().toISOString(),
            completedAt: null
        };

        const quests = Storage.getQuests();
        quests.push(quest);
        Storage.saveQuests(quests);

        // Reset form
        document.getElementById('questForm').reset();
        document.getElementById('questModal').style.display = 'none';

        Storage.addLog({ type: 'quest_created', message: `New quest: ${name} [${difficulty}-Rank]` });

        Engine.showToast(`Quest "${name}" created!`, 'info');
        this.renderQuests();
        Dashboard.renderSystemMessages();
    },

    completeQuest(id) {
        const quests = Storage.getQuests();
        const quest = quests.find(q => q.id === id);
        if (!quest || quest.completed) return;

        quest.completed = true;
        quest.completedAt = new Date().toISOString();
        Storage.saveQuests(quests);

        // Award rewards
        const multiplier = Engine.getStreakMultiplier(Storage.getPlayer().streak);
        const xp = Math.floor(quest.xp * multiplier);
        const gold = Math.floor(quest.gold * multiplier);

        Engine.addXP(xp);
        Engine.addGold(gold);

        Storage.addLog({
            type: 'quest_complete',
            message: `Quest complete: ${quest.name} → +${xp} XP, +${gold} Gold`
        });

        Engine.showRewardPopup(`Quest Complete: ${quest.name}`, xp, gold);
        this.renderQuests();
        Dashboard.renderSystemMessages();
        Dashboard.renderDailyLog();
    },

    failQuest(id) {
        const quests = Storage.getQuests();
        const quest = quests.find(q => q.id === id);
        if (!quest || quest.completed) return;

        quest.failed = true;
        quest.completed = true;
        quest.completedAt = new Date().toISOString();
        Storage.saveQuests(quests);

        // Apply penalty
        const penaltyXP = Math.floor(quest.xp * 0.5);
        const penaltyGold = Math.floor(quest.gold * 0.3);
        Engine.removeXP(penaltyXP);
        Engine.removeGold(penaltyGold);

        Storage.addLog({
            type: 'quest_failed',
            message: `Quest failed: ${quest.name} → -${penaltyXP} XP, -${penaltyGold} Gold`
        });

        Engine.showPenalty(`Quest failed: ${quest.name}`, penaltyXP, penaltyGold);
        this.renderQuests();
        Dashboard.renderSystemMessages();
        Dashboard.renderDailyLog();
    },

    deleteQuest(id) {
        let quests = Storage.getQuests();
        quests = quests.filter(q => q.id !== id);
        Storage.saveQuests(quests);
        Engine.showToast('Quest deleted', 'info');
        this.renderQuests();
        Dashboard.renderSystemMessages();
    },

    renderQuests() {
        const quests = Storage.getQuests();
        const active = quests.filter(q => !q.completed);
        const completed = quests.filter(q => q.completed);

        // Active quests
        const questGrid = document.getElementById('questGrid');
        if (questGrid) {
            if (active.length === 0) {
                questGrid.innerHTML = `
                    <div class="quest-card" style="opacity:0.5; text-align:center; padding: 40px;">
                        <p style="font-size:2rem; margin-bottom:12px;">⚔️</p>
                        <p>No active quests. Create your first quest!</p>
                    </div>`;
            } else {
                questGrid.innerHTML = active.map(q => this.renderQuestCard(q)).join('');
            }
        }

        // Completed quests
        const completedGrid = document.getElementById('completedQuests');
        if (completedGrid) {
            if (completed.length === 0) {
                completedGrid.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:40px;">No completed quests yet.</p>';
            } else {
                completedGrid.innerHTML = completed.map(q => this.renderQuestCard(q, true)).join('');
            }
        }

        // Update task log on rewards page
        if (typeof Rewards !== 'undefined' && Rewards.renderTaskLog) {
            Rewards.renderTaskLog();
        }
    },

    renderQuestCard(quest, isCompleted = false) {
        const diffName = Engine.DIFFICULTY_NAMES[quest.difficulty] || 'Normal';

        return `
            <div class="quest-card ${isCompleted ? 'completed' : ''}">
                <div class="quest-card-banner">
                    <span class="quest-emoji">${quest.emoji}</span>
                </div>
                <div class="quest-card-body">
                    <div class="quest-card-title">
                        <span class="quest-edit-icon">✏️</span>
                        ${quest.name}
                    </div>
                    <span class="difficulty-badge diff-${quest.difficulty}">${diffName}</span>
                    ${quest.from ? `<p class="quest-meta">From <span class="highlight-gold">${quest.from}</span> To <span class="highlight-gold">${quest.to || '—'}</span></p>` : ''}
                    <p class="quest-meta">Task's Credits: <span class="highlight-gold">${quest.gold} Credits</span></p>
                    <p class="quest-meta">Task XP: <span class="highlight-blue">${quest.xp} XP</span></p>
                    <p class="quest-meta">Deadline: <span class="highlight-orange">${quest.deadline} Hours</span> 🟡</p>
                    ${isCompleted ? `
                        <div class="quest-completed-badge">
                            ${quest.failed ? '❌ Failed' : 'Completed 🟢'}
                        </div>
                    ` : `
                        <div class="quest-actions">
                            <button class="btn btn-primary" onclick="Quests.completeQuest('${quest.id}')">Complete ✅</button>
                            <button class="btn btn-danger" onclick="Quests.failQuest('${quest.id}')">Fail ❌</button>
                        </div>
                    `}
                </div>
            </div>`;
    },

    // Pomodoro Timer
    initPomodoro() {
        const settings = Storage.getSettings();
        this.pomoSeconds = settings.pomoDuration * 60;
        this.updatePomoDisplay();

        document.getElementById('pomoStart')?.addEventListener('click', () => {
            if (this.pomoRunning) {
                this.pausePomodoro();
            } else {
                this.startPomodoro();
            }
        });

        document.getElementById('pomoReset')?.addEventListener('click', () => {
            this.resetPomodoro();
        });

        // Pomo tabs
        document.querySelectorAll('.pomo-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.pomo-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.pomoMode = tab.dataset.pomo;
                this.resetPomodoro();
            });
        });
    },

    startPomodoro() {
        this.pomoRunning = true;
        document.getElementById('pomoStart').innerHTML = '<span class="material-symbols-outlined">pause</span>';
        this.pomoTimer = setInterval(() => {
            this.pomoSeconds--;
            this.updatePomoDisplay();
            if (this.pomoSeconds <= 0) {
                this.pausePomodoro();
                Engine.showToast('⏰ Timer complete!', 'success');
                // Auto reward for completing a pomodoro
                if (this.pomoMode === 'work') {
                    Engine.addXP(15);
                    Engine.addGold(8);
                    Storage.addLog({ type: 'pomodoro', message: 'Pomodoro completed! +15 XP, +8 Gold' });
                }
            }
        }, 1000);
    },

    pausePomodoro() {
        this.pomoRunning = false;
        clearInterval(this.pomoTimer);
        document.getElementById('pomoStart').innerHTML = '<span class="material-symbols-outlined">play_arrow</span>';
    },

    resetPomodoro() {
        this.pausePomodoro();
        const settings = Storage.getSettings();
        if (this.pomoMode === 'work') this.pomoSeconds = settings.pomoDuration * 60;
        else if (this.pomoMode === 'short') this.pomoSeconds = settings.shortBreak * 60;
        else this.pomoSeconds = settings.longBreak * 60;
        this.updatePomoDisplay();
    },

    updatePomoDisplay() {
        const mins = Math.floor(this.pomoSeconds / 60);
        const secs = this.pomoSeconds % 60;
        const display = document.getElementById('pomoDisplay');
        if (display) {
            display.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
    },

    refresh() {
        this.renderQuests();
        this.renderDailyGym();
    },

    /* ---- Gym Quest Suggestions ---- */
    renderGymSuggestions() {
        const container = document.getElementById('gymSuggestionBtns');
        if (!container) return;
        container.innerHTML = Engine.GYM_QUEST_SUGGESTIONS.map(s =>
            `<button type="button" class="gym-sug-btn diff-${s.difficulty}" data-name="${s.name}" data-diff="${s.difficulty}">${s.emoji} ${s.name}</button>`
        ).join('');
        container.querySelectorAll('.gym-sug-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById('questName').value = btn.dataset.name;
                document.getElementById('questDifficulty').value = btn.dataset.diff;
                this.updatePreview();
            });
        });
    },

    /* ================================================================
       DAILY GYM TASKS — Mandatory daily exercises
       ================================================================ */
    renderDailyGym() {
        const container = document.getElementById('dailyGymPanel');
        if (!container) return;

        const gym = Storage.getDailyGym();
        const taskDefs = Engine.DAILY_GYM_TASKS;
        const completedCount = gym.tasks.filter(t => t.done).length;
        const totalCount = gym.tasks.length;
        const allDone = completedCount === totalCount;
        const progress = (completedCount / totalCount) * 100;

        const scaledReward = Engine.getScaledDailyReward();
        const missStreak = gym.consecutiveMisses || 0;
        const nextPenaltyMultiplier = missStreak + 1;
        const nextPenaltyXP = Engine.DAILY_GYM_PENALTY.xp * nextPenaltyMultiplier;
        const nextPenaltyGold = Engine.DAILY_GYM_PENALTY.gold * nextPenaltyMultiplier;

        let tasksHtml = gym.tasks.map((t, i) => {
            const def = taskDefs.find(d => d.id === t.id) || taskDefs[i];
            return `
                <div class="daily-gym-task ${t.done ? 'done' : ''}" onclick="Quests.toggleDailyGymTask('${t.id}')">
                    <div class="daily-gym-check ${t.done ? 'checked' : ''}">${t.done ? '✓' : ''}</div>
                    <span class="daily-gym-emoji">${def.emoji}</span>
                    <span class="daily-gym-name">${def.name}</span>
                </div>`;
        }).join('');

        container.innerHTML = `
            <div class="daily-gym-header">
                <div class="daily-gym-title">
                    <span>⚡</span>
                    <h3>DAILY GYM TASKS</h3>
                    <span class="daily-gym-count">${completedCount}/${totalCount}</span>
                </div>
                <div class="daily-gym-penalty-warn">
                    ⚠️ Miss these = <strong>-${nextPenaltyXP} XP, -${nextPenaltyGold} Gold</strong> penalty tomorrow${nextPenaltyMultiplier > 1 ? ` <span style="color:#ff4444;">(${nextPenaltyMultiplier}x STREAK!)</span>` : ''}
                </div>
                ${missStreak > 0 ? `
                    <div style="background: rgba(255,68,68,0.15); border: 1px solid rgba(255,68,68,0.3); border-radius: 8px; padding: 6px 12px; margin-top: 6px; font-size: 0.78rem; color: #ff6b6b;">
                        🔥 ${missStreak} consecutive day${missStreak > 1 ? 's' : ''} missed — penalties are stacking! Complete today to reset.
                    </div>
                ` : ''}
            </div>
            <div class="daily-gym-tasks">${tasksHtml}</div>
            <div class="daily-gym-progress">
                <div class="daily-gym-bar">
                    <div class="daily-gym-fill ${allDone ? 'complete' : ''}" style="width:${progress}%"></div>
                </div>
            </div>
            ${allDone && !gym.rewardClaimed ? `
                <button class="btn btn-primary btn-glow daily-gym-claim" onclick="Quests.claimDailyGymReward()">
                    🏆 Claim Reward: +${scaledReward.xp} XP, +${scaledReward.gold} Gold
                </button>
            ` : ''}
            ${allDone && gym.rewardClaimed ? `
                <div class="daily-gym-done-badge">✅ ALL TASKS COMPLETE — Reward Claimed!</div>
            ` : ''}`;
    },

    toggleDailyGymTask(taskId) {
        const gym = Storage.getDailyGym();
        const task = gym.tasks.find(t => t.id === taskId);
        if (!task) return;

        task.done = !task.done;
        gym.allCompleted = gym.tasks.every(t => t.done);

        Storage.saveDailyGym(gym);
        this.renderDailyGym();

        if (task.done) {
            Engine.showToast(`${Engine.DAILY_GYM_TASKS.find(d => d.id === taskId)?.emoji || '💪'} Task done!`, 'success');
        }
    },

    claimDailyGymReward() {
        const gym = Storage.getDailyGym();
        if (!gym.allCompleted || gym.rewardClaimed) return;

        gym.rewardClaimed = true;
        gym.consecutiveMisses = 0; // Reset streak on completion
        Storage.saveDailyGym(gym);

        const reward = Engine.getScaledDailyReward();
        Engine.addXP(reward.xp);
        Engine.addGold(reward.gold);

        Storage.addLog({
            type: 'gym_complete',
            message: `💪 All daily gym tasks completed! +${reward.xp} XP, +${reward.gold} Gold`
        });

        Engine.showRewardPopup('Daily Gym Complete!', reward.xp, reward.gold);
        this.renderDailyGym();
        Dashboard.renderSystemMessages();
        Dashboard.renderDailyLog();
    }
};

