/* ==============================
   Storage Manager — localStorage Wrapper
   ============================== */
const Storage = {
    KEYS: {
        PLAYER: 'sl_player',
        QUESTS: 'sl_quests',
        REWARDS: 'sl_rewards',
        HABITS: 'sl_habits',
        AWAKENING: 'sl_awakening',
        GATES: 'sl_gates',
        GATE_STATE: 'sl_gate_state',
        DAILY_GYM: 'sl_daily_gym',
        LOGS: 'sl_logs',
        SETTINGS: 'sl_settings'
    },

    /* ---- Boss Pool (25+ bosses for random spawning) ---- */
    BOSS_POOL: [
        // E-Rank Bosses — Beginner coding tasks
        { id: 'e1', name: 'Goblin King',     rank: 'E', emoji: '👹', days: 2, rewards: { gold: 100, xp: 80,  item: 'Rusty Sword' },      instructions: 'Solve 3 LeetCode Easy problems + 1 Codeforces Div.2 A problem', hint: 'The Goblin King tests your basics...' },
        { id: 'e2', name: 'Cave Spider',     rank: 'E', emoji: '🕷️', days: 2, rewards: { gold: 80,  xp: 60,  item: 'Spider Silk' },       instructions: 'Learn Arrays & Strings — solve 4 array problems on LeetCode (Two Sum, Valid Anagram, etc.)', hint: 'Eight legs of logic crawl towards you...' },
        { id: 'e3', name: 'Slime Lord',      rank: 'E', emoji: '🟢', days: 3, rewards: { gold: 120, xp: 100, item: 'Slime Core' },        instructions: 'Set up a GitHub repo + push 3 daily commits with meaningful code', hint: 'Version control oozes through every project...' },
        { id: 'e4', name: 'Skeleton Soldier', rank: 'E', emoji: '💀', days: 2, rewards: { gold: 90,  xp: 70,  item: 'Bone Shield' },       instructions: 'Complete 2 Codeforces Div.2 A problems + learn basic I/O in C++/Python', hint: 'The skeleton knows only binary — 0 or 1...' },

        // D-Rank Bosses — Intermediate fundamentals
        { id: 'd1', name: 'Lycan Alpha',     rank: 'D', emoji: '🐺', days: 4, rewards: { gold: 200, xp: 180, item: 'Silver Claws' },      instructions: 'Learn Linked Lists + Stacks — solve 6 problems on LeetCode (Reverse LL, Valid Parentheses, etc.)', hint: 'The Lycan hunts through data structures...' },
        { id: 'd2', name: 'Orc Chieftain',   rank: 'D', emoji: '👺', days: 3, rewards: { gold: 180, xp: 150, item: 'War Axe' },           instructions: 'Participate in 1 Codeforces contest (Div.2/3/4) + solve at least 2 problems during the round', hint: 'The Orc believes only in battle-tested code...' },
        { id: 'd3', name: 'Wraith',          rank: 'D', emoji: '👻', days: 4, rewards: { gold: 220, xp: 200, item: 'Spirit Cloak' },       instructions: 'Learn SQL basics — complete 8 LeetCode SQL Easy problems (SELECT, JOIN, WHERE)', hint: 'The Wraith queries from beyond the void...' },
        { id: 'd4', name: 'Stone Golem',     rank: 'D', emoji: '🪨', days: 3, rewards: { gold: 170, xp: 140, item: 'Granite Fist' },       instructions: 'Build a basic HTML/CSS landing page + deploy it on GitHub Pages', hint: 'Stone by stone, build your foundation...' },

        // C-Rank Bosses — Solid DSA + projects
        { id: 'c1', name: 'Shadow Serpent',   rank: 'C', emoji: '🐍', days: 7, rewards: { gold: 500, xp: 400,  item: 'Venom Blade' },     instructions: 'Master Binary Search + Sorting — solve 10 LeetCode Medium problems + 3 Codeforces Div.2 B problems', hint: 'The Serpent slithers through sorted arrays...' },
        { id: 'c2', name: 'Demon Knight',     rank: 'C', emoji: '⚔️', days: 5, rewards: { gold: 400, xp: 350,  item: 'Demon Sword' },     instructions: 'Learn Trees (BST, Traversals) — solve 8 tree problems on LeetCode + implement BST from scratch', hint: 'The Knight guards the binary tree kingdom...' },
        { id: 'c3', name: 'Ice Queen',        rank: 'C', emoji: '❄️', days: 6, rewards: { gold: 450, xp: 380,  item: 'Frost Crown' },     instructions: 'Build a Todo App with HTML/CSS/JS + add localStorage persistence + responsive design', hint: 'Every snowflake is a feature waiting to freeze...' },
        { id: 'c4', name: 'Minotaur',         rank: 'C', emoji: '🐂', days: 5, rewards: { gold: 420, xp: 360,  item: 'Labyrinth Map' },   instructions: 'Learn Recursion + Backtracking — solve 8 problems (N-Queens, Subset, Permutations) on LeetCode', hint: 'The Minotaur awaits in the recursive maze...' },

        // B-Rank Bosses — Advanced DSA + full projects
        { id: 'b1', name: 'Iron Golem',       rank: 'B', emoji: '🗿', days: 10, rewards: { gold: 1000, xp: 800,  item: 'Titan Shield' },  instructions: 'Master Graph Algorithms (BFS, DFS, Dijkstra) — solve 15 LeetCode Medium/Hard graph problems', hint: 'The Golem blocks every unvisited node...' },
        { id: 'b2', name: 'Hydra',            rank: 'B', emoji: '🐲', days: 8,  rewards: { gold: 900,  xp: 750,  item: 'Hydra Fang' },   instructions: 'Participate in 2 Codeforces rounds + upsolve 3 problems you couldn\'t solve during contest + solve 5 Codeforces Div.2 C/D problems', hint: 'Cut one bug and two more appear...' },
        { id: 'b3', name: 'Phoenix King',     rank: 'B', emoji: '🔥', days: 10, rewards: { gold: 1100, xp: 850,  item: 'Phoenix Feather'}, instructions: 'Build a full-stack project: React/HTML frontend + Node.js/Express backend + MongoDB/SQL database', hint: 'From stack traces it rises again...' },
        { id: 'b4', name: 'Necromancer',      rank: 'B', emoji: '☠️', days: 7,  rewards: { gold: 850,  xp: 700,  item: 'Death Staff' },   instructions: 'Learn Dynamic Programming — solve 12 DP problems on LeetCode (Climbing Stairs to Edit Distance)', hint: 'The Necromancer optimizes overlapping subproblems...' },

        // A-Rank Bosses — Expert level challenges
        { id: 'a1', name: 'Dragon Lord',      rank: 'A', emoji: '🐉', days: 14, rewards: { gold: 2000, xp: 1500, item: 'Dragon Flame' },  instructions: 'Solve 25 LeetCode problems (10 Medium + 5 Hard) + reach/maintain a 200-day streak OR raise rating 100+ on Codeforces', hint: 'The Dragon Lord breathes competitive fire...' },
        { id: 'a2', name: 'Demon King',       rank: 'A', emoji: '😈', days: 12, rewards: { gold: 1800, xp: 1400, item: 'Demon Crown' },   instructions: 'Master OS concepts: implement a process scheduler simulator + solve 5 OS-related coding problems', hint: 'The Demon King controls all processes...' },
        { id: 'a3', name: 'Titan',            rank: 'A', emoji: '⚡', days: 14, rewards: { gold: 2200, xp: 1600, item: 'Thunder Spear' },  instructions: 'Complete a DBMS mini-project: design schema + write 20 complex SQL queries + normalization exercises', hint: 'The Titan stores infinite knowledge in tables...' },
        { id: 'a4', name: 'Leviathan',        rank: 'A', emoji: '🌊', days: 10, rewards: { gold: 1700, xp: 1300, item: 'Ocean Heart' },    instructions: 'Learn Networking: implement a client-server chat app using sockets + study TCP/IP, HTTP protocols', hint: 'The Leviathan swims through packets...' },

        // S-Rank Bosses — Legendary marathon challenges
        { id: 's1', name: 'Shadow Monarch',   rank: 'S', emoji: '👑', days: 30, rewards: { gold: 5000, xp: 4000, item: 'Monarch\'s Authority' }, instructions: 'Complete 100 LeetCode problems (30 Easy + 50 Medium + 20 Hard) in 30 days — the ultimate DSA marathon', hint: 'The throne awaits the one who codes daily...' },
        { id: 's2', name: 'Antares',          rank: 'S', emoji: '🔴', days: 21, rewards: { gold: 4000, xp: 3500, item: 'Destruction Orb' },      instructions: 'Reach Expert (1600+) on Codeforces OR solve 30 Codeforces problems (mix of Div.2 B/C/D) in 21 days', hint: 'The King of competitive programming stirs...' },
        { id: 's3', name: 'Ashborn',          rank: 'S', emoji: '🖤', days: 25, rewards: { gold: 4500, xp: 3800, item: 'Shadow Sovereign' },      instructions: 'Build a complete portfolio project: full-stack app with auth, CRUD, API integration, deployment on Vercel/Netlify', hint: 'The original developer awakens...' },
        { id: 's4', name: 'Absolute Being',   rank: 'S', emoji: '✨', days: 30, rewards: { gold: 6000, xp: 5000, item: 'Creation Fragment' },     instructions: 'Master System Design: study 10 design patterns + implement 3 real systems (URL shortener, rate limiter, chat system)', hint: 'The architect of all systems observes...' }
    ],

    defaultPlayer() {
        return {
            name: 'Hunter',
            level: 1,
            xp: 0,
            xpToNext: 100,
            totalXP: 0,
            gold: 0,
            totalGold: 0,
            streak: 0,
            bestStreak: 0,
            lastLogin: null,
            loginCount: 0,
            rank: 'E-Rank Hunter',
            title: 'The Awakening',
            stats: { fit: 1, soc: 1, int: 1, dis: 1, foc: 1, fin: 1 },
            createdAt: new Date().toISOString()
        };
    },

    defaultRewards() {
        return [
            { id: 'r1', name: 'Cheat Meal', icon: '🍔', cost: 1000, claimed: 0 },
            { id: 'r2', name: 'Rest Day (No Gym)', icon: '😴', cost: 2000, claimed: 0 }
        ];
    },

    defaultGates() {
        return [
            {
                id: 'boss1',
                name: 'Goblin King',
                rank: 'E',
                emoji: '👹',
                kanji: ['ゴ','ブ','リ','ン','キ','ン','グ'],
                days: 2,
                daysChecked: [],
                losses: 0,
                unlocked: true,
                completed: false,
                rewards: { gold: 100, item: 'Rusty Sword' },
                instructions: 'Use the system productively for 3+ hours for 2 days + do 30 push-ups each day',
                hint: 'The Goblin King senses your hesitation...'
            },
            {
                id: 'boss2',
                name: 'Lycan Alpha',
                rank: 'D',
                emoji: '🐺',
                kanji: ['ラ','イ','カ','ン','ア','ル','フ','ア'],
                days: 4,
                daysChecked: [],
                losses: 0,
                unlocked: false,
                completed: false,
                rewards: { gold: 200, item: 'Silver Claws' },
                instructions: 'Focus 4+ hrs/day + hit the gym at least 3 of the 4 days',
                hint: 'The Lycan Alpha is watching you from the darkness...'
            },
            {
                id: 'boss3',
                name: 'Shadow Serpent',
                rank: 'C',
                emoji: '🐍',
                kanji: ['シ','ャ','ド','ウ','サ','ー','ペ','ン','ト'],
                days: 7,
                daysChecked: [],
                losses: 0,
                unlocked: false,
                completed: false,
                rewards: { gold: 500, item: 'Venom Blade' },
                instructions: 'Complete all daily quests for 7 consecutive days',
                hint: 'The Shadow Serpent coils in the abyss...'
            },
            {
                id: 'boss4',
                name: 'Iron Golem',
                rank: 'B',
                emoji: '🗿',
                kanji: ['ア','イ','ア','ン','ゴ','ー','レ','ム'],
                days: 10,
                daysChecked: [],
                losses: 0,
                unlocked: false,
                completed: false,
                rewards: { gold: 1000, item: 'Titan Shield' },
                instructions: 'Maintain all habits and complete all quests for 10 days',
                hint: 'The Iron Golem stands guard, immovable...'
            },
            {
                id: 'boss5',
                name: 'Dragon Lord',
                rank: 'A',
                emoji: '🐉',
                kanji: ['ド','ラ','ゴ','ン','ロ','ー','ド'],
                days: 14,
                daysChecked: [],
                losses: 0,
                unlocked: false,
                completed: false,
                rewards: { gold: 2000, item: 'Dragon Flame' },
                instructions: 'Achieve S-Rank consistency for 14 days straight',
                hint: 'The Dragon Lord descends from the heavens...'
            },
            {
                id: 'boss6',
                name: 'Shadow Monarch',
                rank: 'S',
                emoji: '👑',
                kanji: ['シ','ャ','ド','ウ','モ','ナ','ー','ク'],
                days: 30,
                daysChecked: [],
                losses: 0,
                unlocked: false,
                completed: false,
                rewards: { gold: 5000, item: 'Monarch\'s Authority' },
                instructions: 'Become the ultimate version of yourself. Complete everything for 30 days.',
                hint: 'The throne awaits its true king...'
            }
        ];
    },

    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Storage get error:', e);
            return null;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.error('Storage set error:', e);
        }
    },

    getPlayer() {
        return this.get(this.KEYS.PLAYER) || this.defaultPlayer();
    },

    savePlayer(player) {
        this.set(this.KEYS.PLAYER, player);
    },

    getQuests() {
        return this.get(this.KEYS.QUESTS) || [];
    },

    saveQuests(quests) {
        this.set(this.KEYS.QUESTS, quests);
    },

    getRewards() {
        return this.get(this.KEYS.REWARDS) || this.defaultRewards();
    },

    saveRewards(rewards) {
        this.set(this.KEYS.REWARDS, rewards);
    },

    getHabits() {
        return this.get(this.KEYS.HABITS) || [];
    },

    saveHabits(habits) {
        this.set(this.KEYS.HABITS, habits);
    },

    getAwakening() {
        return this.get(this.KEYS.AWAKENING) || { vision: '', antiVision: '' };
    },

    saveAwakening(data) {
        this.set(this.KEYS.AWAKENING, data);
    },

    getGates() {
        return this.get(this.KEYS.GATES) || this.defaultGates();
    },

    saveGates(gates) {
        this.set(this.KEYS.GATES, gates);
    },

    getGateState() {
        return this.get(this.KEYS.GATE_STATE) || {
            currentGate: null,      // The active/spawned gate object
            defeated: [],           // Array of defeated boss IDs
            history: [],            // Array of { bossId, result, date }
            nextSpawnDate: null,    // ISO date string for when next gate appears
            lastChecked: null       // Last date the system checked for spawns
        };
    },

    saveGateState(state) {
        this.set(this.KEYS.GATE_STATE, state);
    },

    getDailyGym() {
        const today = new Date().toDateString();
        const data = this.get(this.KEYS.DAILY_GYM);
        // Reset if it's a new day
        if (!data || data.date !== today) {
            return {
                date: today,
                tasks: Engine.DAILY_GYM_TASKS.map(t => ({ id: t.id, done: false })),
                allCompleted: false,
                rewardClaimed: false,
                consecutiveMisses: data ? (data.consecutiveMisses || 0) : 0
            };
        }
        return data;
    },

    saveDailyGym(data) {
        this.set(this.KEYS.DAILY_GYM, data);
    },

    /* Check if yesterday's (or previous days') gym was missed and apply penalty (stacking) */
    checkDailyGymPenalty() {
        const data = this.get(this.KEYS.DAILY_GYM);
        if (!data) return false;
        
        const now = new Date();
        const todayStr = now.toDateString();
        if (data.date === todayStr) return false; // Same day, no penalty

        const lastDate = new Date(data.date);
        const todayDate = new Date(todayStr); // Only date, time is 00:00:00

        const diffTime = todayDate.getTime() - lastDate.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 3600 * 24));
        
        if (diffDays <= 0) return false;

        let totalPenaltyXP = 0;
        let totalPenaltyGold = 0;
        let currentStreak = data.consecutiveMisses || 0;
        let daysPenalized = 0;

        // Check if the last recorded day was completed
        if (!data.allCompleted) {
            currentStreak++;
            totalPenaltyXP += Engine.DAILY_GYM_PENALTY.xp * currentStreak;
            totalPenaltyGold += Engine.DAILY_GYM_PENALTY.gold * currentStreak;
            daysPenalized++;
        } else {
            currentStreak = 0;
        }

        // Add penalties for completely missed days in between
        const completelyMissedDays = diffDays - 1;
        for (let i = 0; i < completelyMissedDays; i++) {
            currentStreak++;
            totalPenaltyXP += Engine.DAILY_GYM_PENALTY.xp * currentStreak;
            totalPenaltyGold += Engine.DAILY_GYM_PENALTY.gold * currentStreak;
            daysPenalized++;
        }

        if (daysPenalized > 0) {
            Engine.removeXP(totalPenaltyXP);
            Engine.removeGold(totalPenaltyGold);
            this.addLog({
                type: 'gym_penalty',
                message: `⚠️ DAILY GYM MISSED (${daysPenalized} day${daysPenalized > 1 ? 's' : ''})! -${totalPenaltyXP} XP, -${totalPenaltyGold} Gold. The System punishes laziness.`
            });
            Engine.showPenalty(`Daily gym missed! (${daysPenalized} days missed, penalties stacked)`, totalPenaltyXP, totalPenaltyGold);
        }

        // Reset for today, carrying the consecutive miss count forward
        const todayData = this.getDailyGym();
        todayData.consecutiveMisses = currentStreak;
        this.saveDailyGym(todayData);
        
        return daysPenalized > 0;
    },

    getLogs() {
        return this.get(this.KEYS.LOGS) || [];
    },

    addLog(entry) {
        const logs = this.getLogs();
        logs.unshift({
            ...entry,
            timestamp: new Date().toISOString()
        });
        // Keep last 100 logs
        if (logs.length > 100) logs.length = 100;
        this.set(this.KEYS.LOGS, logs);
    },

    getSettings() {
        return this.get(this.KEYS.SETTINGS) || {
            pomoDuration: 50,
            shortBreak: 5,
            longBreak: 15
        };
    },

    saveSettings(settings) {
        this.set(this.KEYS.SETTINGS, settings);
    },

    /* ---- GOD RESET: Wipe all data and reload ---- */
    godReset() {
        // Remove every key we manage
        Object.values(this.KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
        // Also clear any stray keys with our prefix
        const toRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('sl_')) toRemove.push(key);
        }
        toRemove.forEach(k => localStorage.removeItem(k));
        // Hard reload — fresh start
        window.location.reload();
    }
};
