/* ==============================
   Habits & Calendar Page Logic
   ============================== */
const Habits = {
    REST_DAYS_PER_MONTH: 6,

    init() {
        this.ensureDefaultGymHabit();
        this.checkForMissedDays();
        this.renderHabits();
        this.renderGoals();
        this.bindEvents();
        this.initTabs();
    },

    /* ---- Ensure default Gym habit exists on first load ---- */
    ensureDefaultGymHabit() {
        const habits = Storage.getHabits();
        const hasGym = habits.some(h => h.isGymHabit);
        if (!hasGym) {
            habits.push({
                id: 'gym_default',
                name: 'Gym Workout',
                icon: '🏋️',
                xp: 30,
                gold: 15,
                xpPenalty: 40,
                goldPenalty: 25,
                goalDays: 365,
                currentStreak: 0,
                bestStreak: 0,
                completionLog: {},  // { dateStr: true }
                excusedDays: {},    // { dateStr: 'closed' | 'rest' }
                restDaysUsed: {},   // { 'YYYY-MM': count }
                createdAt: new Date().toISOString(),
                totalCompletions: 0,
                failed: false,
                completed: false,
                isGymHabit: true
            });
            Storage.saveHabits(habits);
        }
    },

    bindEvents() {
        document.getElementById('addHabitBtn')?.addEventListener('click', () => {
            document.getElementById('habitModal').style.display = 'flex';
        });

        document.getElementById('cancelHabit')?.addEventListener('click', () => {
            document.getElementById('habitModal').style.display = 'none';
        });

        document.getElementById('habitForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addHabit();
        });
    },

    initTabs() {
        document.querySelectorAll('#page-habits .habits-view-tabs .tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#page-habits .habits-view-tabs .tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const tab = btn.dataset.tab;
                if (tab === 'agenda') {
                    document.getElementById('habitGrid').style.display = 'grid';
                    document.getElementById('habitSettings').style.display = 'none';
                } else {
                    document.getElementById('habitGrid').style.display = 'none';
                    document.getElementById('habitSettings').style.display = 'block';
                    Habits.renderHabitSettings();
                }
            });
        });
    },

    /* ---- Add Habit ---- */
    addHabit() {
        const name = document.getElementById('habitName').value.trim();
        const icon = document.getElementById('habitIcon').value || '💪';
        const xp = parseInt(document.getElementById('habitXP').value) || 20;
        const gold = parseInt(document.getElementById('habitGold').value) || 10;
        const xpPenalty = parseInt(document.getElementById('habitXPPenalty').value) || 30;
        const goldPenalty = parseInt(document.getElementById('habitGoldPenalty').value) || 20;
        const goalDays = parseInt(document.getElementById('habitGoalDays').value) || 30;

        if (!name) return;

        const habits = Storage.getHabits();
        habits.push({
            id: Engine.generateId(),
            name,
            icon,
            xp,
            gold,
            xpPenalty,
            goldPenalty,
            goalDays,
            currentStreak: 0,
            bestStreak: 0,
            completionLog: {},
            createdAt: new Date().toISOString(),
            totalCompletions: 0,
            failed: false,
            completed: false
        });
        Storage.saveHabits(habits);

        document.getElementById('habitForm').reset();
        document.getElementById('habitModal').style.display = 'none';

        Engine.showToast(`Habit "${name}" created!`, 'success');
        Storage.addLog({ type: 'habit_created', message: `New habit: ${name}` });
        this.renderHabits();
        this.renderGoals();
    },

    /* ---- Check-In Today ---- */
    checkInHabit(id) {
        const habits = Storage.getHabits();
        const habit = habits.find(h => h.id === id);
        if (!habit || habit.failed || habit.completed) return;

        const today = new Date().toDateString();
        if (habit.completionLog[today]) {
            Engine.showToast('Already checked in today!', 'info');
            return;
        }

        // Remove any excused status if checking in
        if (habit.excusedDays && habit.excusedDays[today]) {
            delete habit.excusedDays[today];
        }

        habit.completionLog[today] = true;
        habit.currentStreak++;
        habit.totalCompletions++;
        if (habit.currentStreak > habit.bestStreak) {
            habit.bestStreak = habit.currentStreak;
        }

        // Check if habit goal is complete
        if (habit.totalCompletions >= habit.goalDays) {
            habit.completed = true;
            const bonusXP = habit.goalDays * 10;
            const bonusGold = habit.goalDays * 5;
            Engine.addXP(bonusXP);
            Engine.addGold(bonusGold);
            Engine.showToast(`🏆 Habit "${habit.name}" complete! +${bonusXP} XP, +${bonusGold} Gold`, 'gold');
            Storage.addLog({
                type: 'habit_complete',
                message: `🏆 ${habit.icon} ${habit.name} COMPLETED! +${bonusXP} XP, +${bonusGold} Gold`
            });
        }

        Storage.saveHabits(habits);

        // Award daily rewards
        Engine.addXP(habit.xp);
        Engine.addGold(habit.gold);

        Storage.addLog({
            type: 'habit_done',
            message: `${habit.icon} ${habit.name}: +${habit.xp} XP, +${habit.gold} Gold | Streak: ${habit.currentStreak}`
        });

        // Streak milestones
        const milestones = [7, 14, 30, 60, 90];
        if (milestones.includes(habit.currentStreak)) {
            const bonusXP = habit.currentStreak * 5;
            const bonusGold = habit.currentStreak * 3;
            Engine.addXP(bonusXP);
            Engine.addGold(bonusGold);
            Engine.showToast(`🏆 ${habit.currentStreak}-day milestone! +${bonusXP} XP, +${bonusGold} Gold`, 'gold');
        }

        Engine.showToast(`${habit.icon} ${habit.name} done! +${habit.xp} XP`, 'success');
        this.renderHabits();
        this.renderGoals();
        Dashboard.renderSystemMessages();
        Dashboard.renderDailyLog();
    },

    /* ---- Mark Today as Gym Closed (excused, no penalty) ---- */
    markGymClosed(id) {
        const habits = Storage.getHabits();
        const habit = habits.find(h => h.id === id);
        if (!habit || habit.failed || habit.completed) return;

        const today = new Date().toDateString();
        if (habit.completionLog[today]) {
            Engine.showToast('Already checked in today — can\'t mark as closed!', 'info');
            return;
        }

        if (!habit.excusedDays) habit.excusedDays = {};
        habit.excusedDays[today] = 'closed';
        Storage.saveHabits(habits);

        Engine.showToast('🔒 Gym marked as closed today — no penalty!', 'info');
        Storage.addLog({ type: 'gym_closed', message: `🔒 ${habit.icon} Gym closed today — day excused` });
        this.renderHabits();
        this.renderGoals();
    },

    /* ---- Use a Rest Day (6 per month, no penalty) ---- */
    useRestDay(id) {
        const habits = Storage.getHabits();
        const habit = habits.find(h => h.id === id);
        if (!habit || habit.failed || habit.completed) return;

        const today = new Date().toDateString();
        if (habit.completionLog[today]) {
            Engine.showToast('Already checked in today!', 'info');
            return;
        }

        // Check monthly rest day limit (base + bonus)
        const now = new Date();
        const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        
        if (!habit.restDaysUsed) habit.restDaysUsed = {};
        const used = habit.restDaysUsed[monthKey] || 0;
        
        const bonusTokens = habit.bonusRestDays?.[monthKey] || 0;
        const totalAllowed = this.REST_DAYS_PER_MONTH + bonusTokens;

        if (used >= totalAllowed) {
            Engine.showToast(`❌ No rest days left this month! (${used}/${totalAllowed} used)`, 'error');
            return;
        }

        if (!habit.excusedDays) habit.excusedDays = {};
        habit.excusedDays[today] = 'rest';
        habit.restDaysUsed[monthKey] = used + 1;
        Storage.saveHabits(habits);

        Engine.showToast(`😴 Rest day used (${used + 1}/${totalAllowed} this month) — no penalty!`, 'info');
        Storage.addLog({ type: 'gym_rest', message: `😴 ${habit.icon} Rest day taken (${used + 1}/${totalAllowed} this month)` });
        this.renderHabits();
        this.renderGoals();
    },

    /* ---- Add a Bonus Rest Day ---- */
    addBonusRestDay(id) {
        const habits = Storage.getHabits();
        const habit = habits.find(h => h.id === id);
        if (!habit || habit.failed || habit.completed) return false;

        const now = new Date();
        const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        
        if (!habit.bonusRestDays) habit.bonusRestDays = {};
        habit.bonusRestDays[monthKey] = (habit.bonusRestDays[monthKey] || 0) + 1;
        
        Storage.saveHabits(habits);
        Engine.showToast(`🎉 Extra rest day granted! You now have ${this.getRestDaysRemaining(habit)} left this month.`, 'success');
        Storage.addLog({ type: 'gym_rest_bonus', message: `🎉 ${habit.icon} Bonus Rest Day acquired for this month!` });
        this.renderHabits();
        this.renderGoals();
        return true;
    },

    /* ---- Get rest days remaining this month ---- */
    getRestDaysRemaining(habit) {
        const now = new Date();
        const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const used = (habit.restDaysUsed && habit.restDaysUsed[monthKey]) || 0;
        const bonus = (habit.bonusRestDays && habit.bonusRestDays[monthKey]) || 0;
        return (this.REST_DAYS_PER_MONTH + bonus) - used;
    },

    /* ---- Check for missed days + auto-fail ---- */
    checkForMissedDays() {
        const habits = Storage.getHabits();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        let changed = false;

        habits.forEach(habit => {
            if (habit.failed || habit.completed) return;

            const created = new Date(habit.createdAt);
            created.setHours(0, 0, 0, 0);
            if (created >= today) return;

            // Go through any dates that might not have been evaluated yet
            let cursor = new Date(created);
            cursor.setDate(cursor.getDate() + 1); // skip creation day

            while (cursor < today) {
                const dateStr = cursor.toDateString();
                const isExcused = habit.excusedDays && habit.excusedDays[dateStr];

                if (!habit.completionLog[dateStr] && !isExcused) {
                    // This day was missed
                    const monthKey = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`;
                    if (!habit.restDaysUsed) habit.restDaysUsed = {};
                    let usedThisMonth = habit.restDaysUsed[monthKey] || 0;
                    const bonusTokens = habit.bonusRestDays?.[monthKey] || 0;
                    const totalAllowed = this.REST_DAYS_PER_MONTH + bonusTokens;

                    if (usedThisMonth < totalAllowed) {
                        // Auto-excuse as a rest day
                        if (!habit.excusedDays) habit.excusedDays = {};
                        habit.excusedDays[dateStr] = 'rest';
                        usedThisMonth++;
                        habit.restDaysUsed[monthKey] = usedThisMonth;
                        
                        Storage.addLog({
                            type: 'habit_rest_auto',
                            message: `😴 Auto-used Rest Day for ${habit.icon} ${habit.name} (${usedThisMonth}/${totalAllowed} used this month) to save streak!`
                        });
                        changed = true;
                    } else {
                        // Failed to catch the miss (no rest days left)
                        habit.currentStreak = 0;
                        habit.failed = true;

                        const failPenaltyXP = habit.xpPenalty * 3;
                        const failPenaltyGold = habit.goldPenalty * 3;
                        Engine.removeXP(failPenaltyXP);
                        Engine.removeGold(failPenaltyGold);

                        Engine.showPenalty(
                            `Habit "${habit.name}" FAILED! Exceeded ${totalAllowed} rest days this month.`,
                            failPenaltyXP,
                            failPenaltyGold
                        );
                        Storage.addLog({
                            type: 'habit_failed',
                            message: `💀 ${habit.icon} ${habit.name} DROPPED! Exceeded rest limit (${usedThisMonth}/${totalAllowed}). -${failPenaltyXP} XP, -${failPenaltyGold} Gold`
                        });
                        changed = true;
                        break; // Habit failed, stop evaluating remaining days
                    }
                }
                cursor.setDate(cursor.getDate() + 1);
            }
        });

        if (changed) {
            Storage.saveHabits(habits);
        }
    },

    /* ---- Delete Habit ---- */
    deleteHabit(id) {
        let habits = Storage.getHabits();
        habits = habits.filter(h => h.id !== id);
        Storage.saveHabits(habits);
        Engine.showToast('Habit deleted', 'info');
        this.renderHabits();
        this.renderGoals();
    },

    /* ---- Render All Habit Cards ---- */
    renderHabits() {
        const habits = Storage.getHabits();
        const container = document.getElementById('habitGrid');
        if (!container) return;

        if (habits.length === 0) {
            container.innerHTML = `
                <div class="habit-card" style="text-align:center; padding:40px; opacity:0.6;">
                    <p style="font-size:2rem; margin-bottom:12px;">🔥</p>
                    <p>No habits yet. Start building your discipline!</p>
                </div>`;
            return;
        }

        const today = new Date().toDateString();
        container.innerHTML = habits.map(h => {
            const isDoneToday = h.completionLog[today];
            const restDaysLeft = this.getRestDaysRemaining(h);

            let statusBadge = '';
            if (h.failed) {
                statusBadge = '<span class="habit-status-badge failed">💀 DROPPED</span>';
            } else if (h.completed) {
                statusBadge = '<span class="habit-status-badge complete">🏆 COMPLETE</span>';
            } else {
                statusBadge = `<span class="habit-status-badge ${restDaysLeft <= 2 ? 'danger' : 'active'}">😴 ${restDaysLeft} rest days left</span>`;
            }

            const isExcusedToday = h.excusedDays && h.excusedDays[today];

            return `
                <div class="habit-card ${h.failed ? 'habit-failed' : ''} ${h.completed ? 'habit-complete' : ''} ${h.isGymHabit ? 'gym-habit' : ''}">
                    <div class="habit-card-header">
                        <div class="habit-card-name">
                            <span class="habit-emoji">${h.icon}</span>
                            ${h.name}
                            ${h.isGymHabit ? '<span class="gym-badge">GYM</span>' : ''}
                        </div>
                        <span class="habit-streak">🔥 ${h.currentStreak} days</span>
                    </div>
                    <div class="habit-meta">
                        ${statusBadge}
                        <span class="habit-progress-text">${h.totalCompletions}/${h.goalDays} days done</span>
                    </div>
                    ${this.renderCalendar(h)}
                    <div class="habit-actions">
                        ${!h.failed && !h.completed ? `
                            <button class="habit-done-btn ${isDoneToday ? 'checked' : ''} ${isExcusedToday ? 'excused' : ''}" onclick="Habits.checkInHabit('${h.id}')" ${isDoneToday || isExcusedToday ? 'disabled' : ''}>
                                ${isDoneToday ? 'Done ✅' : isExcusedToday ? (h.excusedDays[today] === 'closed' ? '🔒 Gym Closed' : '😴 Rest Day') : 'Check In ☑️'}
                            </button>
                            ${!isDoneToday && !isExcusedToday ? `
                                ${h.isGymHabit ? `
                                <button class="habit-excuse-btn gym-closed-btn" onclick="Habits.markGymClosed('${h.id}')" title="Gym is closed today">
                                    🔒 Gym Closed
                                </button>` : ''}
                                <button class="habit-excuse-btn rest-day-btn" onclick="Habits.useRestDay('${h.id}')" title="Use a rest day (${restDaysLeft} left)">
                                    😴 Rest Day
                                </button>
                            ` : ''}
                        ` : ''}
                        ${!h.isGymHabit ? `<button class="habit-delete-btn" onclick="Habits.deleteHabit('${h.id}')">🗑️</button>` : ''}
                    </div>
                </div>`;
        }).join('');
    },

    /* ---- Render Habit Settings ---- */
    renderHabitSettings() {
        const habits = Storage.getHabits();
        const container = document.getElementById('habitSettings');
        if (!container) return;

        if (habits.length === 0) {
            container.innerHTML = '<p style="color:var(--text-muted); padding:20px;">No habits available to edit.</p>';
            return;
        }

        container.innerHTML = `
            <div class="habit-settings-list" style="display: flex; flex-direction: column; gap: 16px;">
                ${habits.map(h => `
                    <div class="glass-panel" style="padding: 16px; border-radius: 12px; border: 1px solid rgba(157, 0, 255, 0.2);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                            <h4 style="margin:0; color: var(--text-color);">${h.icon} ${h.name}</h4>
                            ${h.isGymHabit ? '<span class="gym-badge" style="font-size:0.7rem;">GYM</span>' : ''}
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                            <div class="form-group" style="margin:0;">
                                <label style="font-size:0.75rem;">XP Reward</label>
                                <input type="number" id="editXP_${h.id}" value="${h.xp}" min="1" style="width:100%; padding:6px; font-size:0.9rem;">
                            </div>
                            <div class="form-group" style="margin:0;">
                                <label style="font-size:0.75rem;">Gold Reward</label>
                                <input type="number" id="editGold_${h.id}" value="${h.gold}" min="1" style="width:100%; padding:6px; font-size:0.9rem;">
                            </div>
                            <div class="form-group" style="margin:0;">
                                <label style="font-size:0.75rem;">XP Penalty</label>
                                <input type="number" id="editXPPenalty_${h.id}" value="${h.xpPenalty}" min="0" style="width:100%; padding:6px; font-size:0.9rem;">
                            </div>
                            <div class="form-group" style="margin:0;">
                                <label style="font-size:0.75rem;">Gold Penalty</label>
                                <input type="number" id="editGoldPenalty_${h.id}" value="${h.goldPenalty}" min="0" style="width:100%; padding:6px; font-size:0.9rem;">
                            </div>
                        </div>
                        <div style="margin-top: 12px; text-align: right;">
                            <button class="btn btn-primary" style="padding: 6px 12px; font-size: 0.8rem;" onclick="Habits.updateHabit('${h.id}')">Save Settings</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },

    /* ---- Update Habit ---- */
    updateHabit(id) {
        const habits = Storage.getHabits();
        const habit = habits.find(h => h.id === id);
        if (!habit) return;

        habit.xp = parseInt(document.getElementById(`editXP_${id}`).value) || 20;
        habit.gold = parseInt(document.getElementById(`editGold_${id}`).value) || 10;
        habit.xpPenalty = parseInt(document.getElementById(`editXPPenalty_${id}`).value) || 30;
        habit.goldPenalty = parseInt(document.getElementById(`editGoldPenalty_${id}`).value) || 20;

        Storage.saveHabits(habits);
        Engine.showToast('Habit settings saved!', 'success');
        this.renderGoals();
    },

    /* ---- Real Calendar View ---- */
    renderCalendar(habit) {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startDow = firstDay.getDay(); // 0=Sun

        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'];
        const dayHeaders = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

        const created = new Date(habit.createdAt);
        created.setHours(0, 0, 0, 0);

        let html = `<div class="habit-calendar">`;
        html += `<div class="cal-header">${monthNames[month]} ${year}</div>`;
        html += `<div class="cal-grid">`;

        // Day-of-week headers
        dayHeaders.forEach(d => {
            html += `<div class="cal-day-label">${d}</div>`;
        });

        // Empty cells before first day
        for (let i = 0; i < startDow; i++) {
            html += `<div class="cal-cell empty"></div>`;
        }

        // Day cells
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            date.setHours(0, 0, 0, 0);
            const dateStr = date.toDateString();
            const isToday = date.getTime() === today.getTime();
            const isBefore = date < created;
            const isFuture = date > today;
            const isDone = habit.completionLog[dateStr];
            const excuseType = habit.excusedDays && habit.excusedDays[dateStr];

            let cellClass = 'cal-cell';
            let icon = '';

            if (isToday) cellClass += ' today';

            if (isBefore || isFuture) {
                cellClass += ' inactive';
            } else if (isDone) {
                cellClass += ' done';
                icon = '✅';
            } else if (excuseType === 'closed') {
                cellClass += ' excused-closed';
                icon = '🔒';
            } else if (excuseType === 'rest') {
                cellClass += ' excused-rest';
                icon = '😴';
            } else if (date < today) {
                cellClass += ' missed';
                icon = '❌';
            }

            if (habit.failed) cellClass += ' disabled';

            html += `<div class="${cellClass}" title="${dateStr}">${icon || day}</div>`;
        }

        html += `</div></div>`;
        return html;
    },

    /* ---- Goals Sidebar ---- */
    renderGoals() {
        const habits = Storage.getHabits();
        const container = document.getElementById('habitGoalsList');
        if (!container) return;

        if (habits.length === 0) {
            container.innerHTML = '<p style="color:var(--text-muted); font-size:0.85rem;">Add habits to see goals here.</p>';
            return;
        }

        container.innerHTML = habits.map(h => {
            const now = new Date();
            const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
            const restDaysUsed = h.restDaysUsed?.[monthKey] || 0;
            const bonusTokens = h.bonusRestDays?.[monthKey] || 0;
            const maxRestDays = this.REST_DAYS_PER_MONTH + bonusTokens;
            const daysRemaining = Math.max(0, h.goalDays - h.totalCompletions);

            let statusText, statusClass;
            if (h.failed) {
                statusText = '💀 DROPPED — Too many rest days used';
                statusClass = 'lost';
            } else if (h.completed) {
                statusText = '🏆 Complete!';
                statusClass = 'won';
            } else if (h.currentStreak > 0) {
                statusText = `🔥 Active (${h.currentStreak} day streak)`;
                statusClass = 'active';
            } else {
                statusText = h.totalCompletions > 0 ? '⏸ Streak broken' : 'Not Started';
                statusClass = 'neutral';
            }

            return `
                <div class="habit-goal-card ${h.failed ? 'goal-failed' : ''}">
                    <div class="habit-goal-name">${h.icon} ${h.name}</div>
                    <p class="habit-goal-days">${h.failed ? 'FAILED' : `${daysRemaining} Days Remaining`} 🔥</p>
                    <div class="habit-goal-rewards">
                        <p>Win <span class="highlight-blue">${h.xp * h.goalDays} XP</span> and <span class="highlight-gold">${h.gold * h.goalDays} Gold</span></p>
                        <p>Lose <span class="highlight-red">${h.xpPenalty} XP</span> and <span class="highlight-red">${h.goldPenalty} Gold</span> per miss</p>
                    </div>
                    <div class="habit-goal-miss-bar">
                        <span class="miss-label">Rest Days Used: ${restDaysUsed}/${maxRestDays} (This Month)</span>
                        <div class="miss-bar-track">
                            <div class="miss-bar-fill ${restDaysUsed > maxRestDays * 0.7 ? 'danger' : ''}" style="width: ${Math.min(100, (restDaysUsed / maxRestDays) * 100)}%"></div>
                        </div>
                    </div>
                    <div class="habit-goal-status ${statusClass}">
                        ${statusText}
                    </div>
                </div>`;
        }).join('');
    },

    refresh() {
        this.checkForMissedDays();
        this.renderHabits();
        this.renderGoals();
    }
};
