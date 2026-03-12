/* ==============================
   Habits & Calendar Page Logic
   ============================== */
const Habits = {
    GYM_REST_DAYS_PER_MONTH: 6,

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
                }
            });
        });
    },

    /* ---- Miss Limit: 15% of goal days, min 2 ---- */
    getMaxMisses(goalDays) {
        return Math.max(2, Math.ceil(goalDays * 0.15));
    },

    /* ---- Count missed days since habit creation ---- */
    countMissedDays(habit) {
        const created = new Date(habit.createdAt);
        const today = new Date();
        created.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);

        let missed = 0;
        const cursor = new Date(created);
        cursor.setDate(cursor.getDate() + 1);

        while (cursor < today) {
            const dateStr = cursor.toDateString();
            // Skip excused days (gym closed / rest)
            const isExcused = habit.excusedDays && habit.excusedDays[dateStr];
            if (!habit.completionLog[dateStr] && !isExcused) {
                missed++;
            }
            cursor.setDate(cursor.getDate() + 1);
        }
        return missed;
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

        // Check monthly rest day limit
        const now = new Date();
        const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        if (!habit.restDaysUsed) habit.restDaysUsed = {};
        const used = habit.restDaysUsed[monthKey] || 0;

        if (used >= this.GYM_REST_DAYS_PER_MONTH) {
            Engine.showToast(`❌ No rest days left this month! (${used}/${this.GYM_REST_DAYS_PER_MONTH} used)`, 'error');
            return;
        }

        if (!habit.excusedDays) habit.excusedDays = {};
        habit.excusedDays[today] = 'rest';
        habit.restDaysUsed[monthKey] = used + 1;
        Storage.saveHabits(habits);

        Engine.showToast(`😴 Rest day used (${used + 1}/${this.GYM_REST_DAYS_PER_MONTH} this month) — no penalty!`, 'info');
        Storage.addLog({ type: 'gym_rest', message: `😴 ${habit.icon} Rest day taken (${used + 1}/${this.GYM_REST_DAYS_PER_MONTH} this month)` });
        this.renderHabits();
        this.renderGoals();
    },

    /* ---- Get rest days remaining this month ---- */
    getRestDaysRemaining(habit) {
        const now = new Date();
        const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const used = (habit.restDaysUsed && habit.restDaysUsed[monthKey]) || 0;
        return this.GYM_REST_DAYS_PER_MONTH - used;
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

            // Check yesterday for streak break
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toDateString();

            // Skip if yesterday was excused (gym closed or rest day)
            const wasExcused = habit.excusedDays && habit.excusedDays[yesterdayStr];

            if (yesterday > created && !habit.completionLog[yesterdayStr] && !wasExcused && habit.currentStreak > 0) {
                habit.currentStreak = 0;
                Engine.removeXP(habit.xpPenalty);
                Engine.removeGold(habit.goldPenalty);
                Storage.addLog({
                    type: 'habit_missed',
                    message: `${habit.icon} ${habit.name} streak broken! -${habit.xpPenalty} XP, -${habit.goldPenalty} Gold`
                });
                changed = true;
            }

            // Check miss limit — auto-fail if exceeded
            const missedDays = this.countMissedDays(habit);
            const maxMisses = this.getMaxMisses(habit.goalDays);

            if (missedDays > maxMisses) {
                habit.failed = true;
                habit.currentStreak = 0;

                // Penalty for failing the habit completely
                const failPenaltyXP = habit.xpPenalty * 3;
                const failPenaltyGold = habit.goldPenalty * 3;
                Engine.removeXP(failPenaltyXP);
                Engine.removeGold(failPenaltyGold);

                Engine.showPenalty(
                    `Habit "${habit.name}" FAILED! Too many missed days (${missedDays}/${maxMisses} allowed).`,
                    failPenaltyXP,
                    failPenaltyGold
                );
                Storage.addLog({
                    type: 'habit_failed',
                    message: `💀 ${habit.icon} ${habit.name} DROPPED! Exceeded miss limit (${missedDays}/${maxMisses}). -${failPenaltyXP} XP, -${failPenaltyGold} Gold`
                });
                changed = true;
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
            const missedDays = this.countMissedDays(h);
            const maxMisses = this.getMaxMisses(h.goalDays);
            const missesLeft = Math.max(0, maxMisses - missedDays);

            let statusBadge = '';
            if (h.failed) {
                statusBadge = '<span class="habit-status-badge failed">💀 DROPPED</span>';
            } else if (h.completed) {
                statusBadge = '<span class="habit-status-badge complete">🏆 COMPLETE</span>';
            } else {
                statusBadge = `<span class="habit-status-badge ${missesLeft <= 2 ? 'danger' : 'active'}">❌ ${missesLeft} miss${missesLeft !== 1 ? 'es' : ''} left</span>`;
            }

            const isExcusedToday = h.excusedDays && h.excusedDays[today];
            const restDaysLeft = h.isGymHabit ? this.getRestDaysRemaining(h) : 0;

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
                        ${h.isGymHabit ? `<span class="rest-days-badge">😴 ${restDaysLeft} rest days left</span>` : ''}
                    </div>
                    ${this.renderCalendar(h)}
                    <div class="habit-actions">
                        ${!h.failed && !h.completed ? `
                            <button class="habit-done-btn ${isDoneToday ? 'checked' : ''} ${isExcusedToday ? 'excused' : ''}" onclick="Habits.checkInHabit('${h.id}')" ${isDoneToday || isExcusedToday ? 'disabled' : ''}>
                                ${isDoneToday ? 'Done ✅' : isExcusedToday ? (h.excusedDays[today] === 'closed' ? '🔒 Gym Closed' : '😴 Rest Day') : 'Check In ☑️'}
                            </button>
                            ${h.isGymHabit && !isDoneToday && !isExcusedToday ? `
                                <button class="habit-excuse-btn gym-closed-btn" onclick="Habits.markGymClosed('${h.id}')" title="Gym is closed today">
                                    🔒 Gym Closed
                                </button>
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
            const missedDays = this.countMissedDays(h);
            const maxMisses = this.getMaxMisses(h.goalDays);
            const daysRemaining = Math.max(0, h.goalDays - h.totalCompletions);

            let statusText, statusClass;
            if (h.failed) {
                statusText = '💀 DROPPED — Too many misses';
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
                        <span class="miss-label">Misses: ${missedDays}/${maxMisses}</span>
                        <div class="miss-bar-track">
                            <div class="miss-bar-fill ${missedDays > maxMisses * 0.7 ? 'danger' : ''}" style="width: ${Math.min(100, (missedDays / maxMisses) * 100)}%"></div>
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
