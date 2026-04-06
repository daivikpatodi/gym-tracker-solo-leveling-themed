/* ==============================
   Game Engine — XP, Gold, Levels, Ranks
   ============================== */
const Engine = {
    RANKS: [
        { minLevel: 1,    maxLevel: 10,    name: 'E-Rank Hunter',     title: 'The Awakening' },
        { minLevel: 11,   maxLevel: 25,    name: 'D-Rank Hunter',     title: 'The Rising' },
        { minLevel: 26,   maxLevel: 45,    name: 'C-Rank Hunter',     title: 'The Warrior' },
        { minLevel: 46,   maxLevel: 70,    name: 'B-Rank Hunter',     title: 'The Elite' },
        { minLevel: 71,   maxLevel: 100,   name: 'A-Rank Hunter',     title: 'The Legend' },
        { minLevel: 101,  maxLevel: 140,   name: 'S-Rank Hunter',     title: 'The Sovereign' },
        { minLevel: 141,  maxLevel: 180,   name: 'National Level',    title: 'The Nation\'s Might' },
        { minLevel: 181,  maxLevel: 230,   name: 'Special Authority', title: 'The Authority' },
        { minLevel: 231,  maxLevel: 300,   name: 'Monarch',           title: 'The Ruler' },
        { minLevel: 301,  maxLevel: 400,   name: 'Shadow Monarch',    title: 'The Shadow King' },
        { minLevel: 401,  maxLevel: 500,   name: 'Absolute Being',    title: 'Beyond Mortality' },
        { minLevel: 501,  maxLevel: 650,   name: 'Celestial',         title: 'The Cosmic' },
        { minLevel: 651,  maxLevel: 850,   name: 'Transcendent',      title: 'Beyond The System' },
        { minLevel: 851,  maxLevel: 999,   name: 'Architect',         title: 'The Creator' },
        { minLevel: 1000, maxLevel: 99999, name: '???',               title: 'The Unknown' }
    ],

    DIFFICULTY_REWARDS: {
        E: { xp: 10, gold: 5 },
        D: { xp: 25, gold: 15 },
        C: { xp: 50, gold: 30 },
        B: { xp: 100, gold: 60 },
        A: { xp: 200, gold: 120 },
        S: { xp: 500, gold: 300 }
    },

    DIFFICULTY_NAMES: {
        E: 'Easy',
        D: 'D-Rank',
        C: 'Normal',
        B: 'B-Rank',
        A: 'A-Rank',
        S: 'Legendary'
    },

    QUEST_EMOJIS: ['⚔️', '📚', '💪', '🧠', '💻', '🎯', '📖', '🏋️', '🧪', '🎨', '🏃', '🦵', '🤸'],

    /* ---- Pre-built gym quest suggestions ---- */
    GYM_QUEST_SUGGESTIONS: [
        // Push-ups
        { name: '20 Push-ups', difficulty: 'E', emoji: '💪' },
        { name: '50 Push-ups', difficulty: 'D', emoji: '💪' },
        { name: '100 Push-ups', difficulty: 'C', emoji: '💪' },
        { name: '200 Push-ups Challenge', difficulty: 'B', emoji: '💪' },
        // Pull-ups
        { name: '5 Pull-ups', difficulty: 'E', emoji: '🏋️' },
        { name: '10 Pull-ups', difficulty: 'D', emoji: '🏋️' },
        { name: '20 Pull-ups', difficulty: 'C', emoji: '🏋️' },
        { name: 'Pull-ups: 5 Sets Max Reps', difficulty: 'B', emoji: '🏋️' },
        // Squats
        { name: '30 Squats', difficulty: 'E', emoji: '🦵' },
        { name: '50 Squats', difficulty: 'D', emoji: '🦵' },
        { name: '100 Squats', difficulty: 'C', emoji: '🦵' },
        { name: '200 Squats Challenge', difficulty: 'B', emoji: '🦵' },
        // Core
        { name: '30 Sit-ups', difficulty: 'E', emoji: '🔥' },
        { name: '50 Crunches + 1 min Plank', difficulty: 'D', emoji: '🔥' },
        { name: 'Core & Abs Workout (20 min)', difficulty: 'C', emoji: '🔥' },
        { name: 'Plank: Hold 5 Minutes Total', difficulty: 'C', emoji: '🤸' },
        // Cardio
        { name: '1 km Run/Walk', difficulty: 'E', emoji: '🏃' },
        { name: '3 km Run', difficulty: 'D', emoji: '🏃' },
        { name: '5 km Run', difficulty: 'C', emoji: '🏃' },
        { name: '10 km Run', difficulty: 'A', emoji: '🏃' },
        { name: '30 min HIIT Cardio', difficulty: 'C', emoji: '🔥' },
        // Other exercises
        { name: '30 Burpees', difficulty: 'D', emoji: '🤸' },
        { name: '50 Lunges (each leg)', difficulty: 'D', emoji: '🦵' },
        { name: '20 Dips', difficulty: 'D', emoji: '💪' },
        { name: '50 Mountain Climbers', difficulty: 'D', emoji: '🤸' },
        { name: '30 Jump Squats', difficulty: 'C', emoji: '🦵' },
        { name: '100 Jumping Jacks', difficulty: 'E', emoji: '🤸' },
        // Full workouts
        { name: 'Full Chest Workout', difficulty: 'C', emoji: '🏋️' },
        { name: 'Full Back Workout', difficulty: 'C', emoji: '🏋️' },
        { name: 'Full Leg Day', difficulty: 'B', emoji: '🦵' },
        { name: 'Full Shoulder Workout', difficulty: 'C', emoji: '🏋️' },
        { name: 'Full Arms Workout', difficulty: 'C', emoji: '💪' },
        { name: 'Full Body Gym Session (90 min)', difficulty: 'A', emoji: '🏋️' },
        // Beast mode
        { name: 'Deadlift PR Attempt', difficulty: 'S', emoji: '🏋️' },
        { name: '1000 Push-ups in 24 Hours', difficulty: 'S', emoji: '💪' },
        { name: 'Marathon Training: 15 km Run', difficulty: 'S', emoji: '🏃' },
    ],

    /* ---- Mandatory Daily Gym Tasks ---- */
    DAILY_GYM_TASKS: [
        { id: 'dg1', name: '10 Push-ups',    emoji: '💪' },
        { id: 'dg2', name: '50 Squats',      emoji: '🦵' },
        { id: 'dg3', name: '30 Sit-ups',     emoji: '🔥' },
        { id: 'dg4', name: '20 Lunges (each leg)', emoji: '🤸' },
        { id: 'dg5', name: '1 min Plank',    emoji: '⏱️' },
        { id: 'dg6', name: '10 min Cardio (run/walk/jump rope)', emoji: '🏃' }
    ],

    DAILY_GYM_REWARD: { xp: 100, gold: 50 },
    DAILY_GYM_PENALTY: { xp: 200, gold: 100 },

    /* Level-based scaling for daily task rewards/penalties */
    getLevelScale(level) {
        // Starts at 1.0x at level 1, grows smoothly
        // Level 10 → ~1.45x, Level 25 → ~2x, Level 50 → ~2.8x, Level 100 → ~4x
        return 1 + (level - 1) * 0.03;
    },

    getScaledDailyReward() {
        const player = Storage.getPlayer();
        const scale = this.getLevelScale(player.level);
        return {
            xp: Math.floor(this.DAILY_GYM_REWARD.xp * scale),
            gold: Math.floor(this.DAILY_GYM_REWARD.gold * scale)
        };
    },

    QUOTES: [
        '"I alone level up." — Sung Jin-Woo',
        '"If I don\'t fight, I can\'t win." — Sung Jin-Woo',
        '"No man has the right to be an amateur in the matter of physical training." — Socrates',
        '"Fear is not evil. It tells you what your weakness is." — Sung Jin-Woo',
        '"The pain you feel today will be the strength you feel tomorrow."',
        '"Arise." — Shadow Monarch',
        '"Your body can stand almost anything. It\'s your mind you have to convince."',
        '"The iron never lies. 200 pounds is always 200 pounds." — Henry Rollins',
        '"Discipline is choosing between what you want now and what you want most."',
        '"The system doesn\'t care about your excuses."',
        '"Suffer the pain of discipline, or suffer the pain of regret."',
        '"The last three or four reps is what makes the muscle grow." — Arnold Schwarzenegger',
        '"Heroes are not born. They are forged through struggle."',
        '"In the darkest dungeon, the brightest light is found within."',
        '"Level up or get left behind."'
    ],

    calcXPToNext(level) {
        return Math.floor(100 * Math.pow(1.15, level - 1));
    },

    getRankForLevel(level) {
        for (const rank of this.RANKS) {
            if (level >= rank.minLevel && level <= rank.maxLevel) {
                return rank;
            }
        }
        return this.RANKS[this.RANKS.length - 1];
    },

    addXP(amount) {
        const player = Storage.getPlayer();
        player.xp += amount;
        player.totalXP += amount;

        let leveledUp = false;
        let oldRank = player.rank;
        let newRank = oldRank;

        // Level up loop
        while (player.xp >= player.xpToNext) {
            player.xp -= player.xpToNext;
            player.level++;
            player.xpToNext = this.calcXPToNext(player.level);
            leveledUp = true;

            const rankInfo = this.getRankForLevel(player.level);
            player.rank = rankInfo.name;
            player.title = rankInfo.title;
            newRank = rankInfo.name;
        }

        Storage.savePlayer(player);

        if (leveledUp) {
            this.showLevelUp(player.level, oldRank !== newRank ? newRank : null);
        }

        this.updateAllUI();
        return { leveledUp, player };
    },

    removeXP(amount) {
        const player = Storage.getPlayer();
        player.xp = Math.max(0, player.xp - amount);
        Storage.savePlayer(player);
        this.updateAllUI();
    },

    addGold(amount) {
        const player = Storage.getPlayer();
        player.gold += amount;
        player.totalGold += amount;
        Storage.savePlayer(player);
        this.updateAllUI();
    },

    removeGold(amount) {
        const player = Storage.getPlayer();
        player.gold = Math.max(0, player.gold - amount);
        Storage.savePlayer(player);
        this.updateAllUI();
    },

    getStreakMultiplier(streak) {
        if (streak >= 30) return 2.0;
        if (streak >= 14) return 1.5;
        if (streak >= 7) return 1.2;
        return 1.0;
    },

    getDailyLoginReward(loginCount) {
        const base = 10;
        const bonus = Math.min(loginCount * 2, 50);
        return base + bonus;
    },

    checkDailyLogin() {
        const player = Storage.getPlayer();
        const now = new Date();
        const today = now.toDateString();

        if (player.lastLogin === today) {
            return { alreadyLoggedIn: true, player };
        }

        const lastLogin = player.lastLogin ? new Date(player.lastLogin) : null;
        let missedDays = 0;

        if (lastLogin) {
            const diffTime = now.getTime() - new Date(lastLogin).getTime();
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            missedDays = diffDays - 1;
        }

        return {
            alreadyLoggedIn: false,
            missedDays,
            player
        };
    },

    performDailyLogin() {
        const player = Storage.getPlayer();
        const now = new Date();
        const today = now.toDateString();
        const lastLogin = player.lastLogin ? new Date(player.lastLogin) : null;

        let wasConsecutive = false;
        if (lastLogin) {
            const yesterday = new Date(now);
            yesterday.setDate(yesterday.getDate() - 1);
            wasConsecutive = lastLogin.toDateString() === yesterday.toDateString();
        }

        if (wasConsecutive || !lastLogin) {
            player.streak++;
        } else {
            // Streak broken
            player.streak = 1;
        }

        if (player.streak > player.bestStreak) {
            player.bestStreak = player.streak;
        }

        player.loginCount++;
        player.lastLogin = today;

        const goldReward = this.getDailyLoginReward(player.loginCount);
        player.gold += goldReward;
        player.totalGold += goldReward;

        Storage.savePlayer(player);

        Storage.addLog({
            type: 'login',
            message: `Daily login: +${goldReward} Gold | Streak: ${player.streak} days`
        });

        this.updateAllUI();

        return { goldReward, streak: player.streak, multiplier: this.getStreakMultiplier(player.streak) };
    },

    showLevelUp(level, newRank) {
        const modal = document.getElementById('levelUpModal');
        document.getElementById('newLevelNum').textContent = level;

        const rankText = document.getElementById('rankUpText');
        if (newRank) {
            rankText.textContent = `🏆 Rank Up! You are now: ${newRank}`;
            rankText.style.display = 'block';
        } else {
            rankText.style.display = 'none';
        }

        modal.style.display = 'flex';
    },

    showRewardPopup(title, xp, gold) {
        const modal = document.getElementById('rewardModal');
        document.getElementById('rewardTitle').textContent = title;
        document.getElementById('rewardXP').textContent = `+${xp}`;
        document.getElementById('rewardGold').textContent = `+${gold}`;
        modal.style.display = 'flex';
    },

    showPenalty(text, xp, gold) {
        const modal = document.getElementById('penaltyModal');
        document.getElementById('penaltyText').textContent = text;
        document.getElementById('penaltyXP').textContent = `-${xp}`;
        document.getElementById('penaltyGold').textContent = `-${gold}`;
        modal.style.display = 'flex';
    },

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    },

    getRandomQuote() {
        return this.QUOTES[Math.floor(Math.random() * this.QUOTES.length)];
    },

    getRandomEmoji() {
        return this.QUEST_EMOJIS[Math.floor(Math.random() * this.QUEST_EMOJIS.length)];
    },

    updateAllUI() {
        const player = Storage.getPlayer();

        // Top bar
        const topLevel = document.getElementById('topLevel');
        const topXPBar = document.getElementById('topXPBar');
        const topGold = document.getElementById('topGold');
        const topStreak = document.getElementById('topStreak');
        const topPlayerName = document.getElementById('topPlayerName');

        if (topLevel) topLevel.textContent = player.level;
        if (topXPBar) topXPBar.style.width = `${(player.xp / player.xpToNext) * 100}%`;
        if (topGold) topGold.textContent = player.gold;
        if (topStreak) topStreak.textContent = player.streak;
        if (topPlayerName) topPlayerName.textContent = player.name;

        // Dashboard elements (if they exist)
        const playerName = document.getElementById('playerName');
        const playerTitle = document.getElementById('playerTitle');
        const playerRank = document.getElementById('playerRank');
        const xpBarFill = document.getElementById('xpBarFill');
        const xpText = document.getElementById('xpText');
        const xpNeeded = document.getElementById('xpNeeded');
        const totalXP = document.getElementById('totalXP');
        const totalGold = document.getElementById('totalGold');

        if (playerName) playerName.textContent = player.name;
        if (playerTitle) playerTitle.textContent = `Level ${player.level} ⚔️ | ${player.title}`;
        if (playerRank) playerRank.textContent = player.rank;
        if (xpBarFill) xpBarFill.style.width = `${(player.xp / player.xpToNext) * 100}%`;
        if (xpText) xpText.textContent = `${player.xp}/${player.xpToNext} XP`;
        if (xpNeeded) xpNeeded.textContent = `${player.xpToNext} XP`;
        if (totalXP) totalXP.textContent = `${player.totalXP} XP`;
        if (totalGold) totalGold.textContent = `${player.totalGold} Credits`;

        // Rewards gold display
        const rewardsGold = document.getElementById('rewardsGold');
        if (rewardsGold) rewardsGold.textContent = player.gold;

        // Quest page level badge
        const questPageLevel = document.getElementById('questPageLevel');
        if (questPageLevel) questPageLevel.textContent = `LVL ${player.level}`;
    },

    formatDate(isoString) {
        const d = new Date(isoString);
        return d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    },

    formatTime(isoString) {
        const d = new Date(isoString);
        return d.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit'
        });
    },

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    }
};
