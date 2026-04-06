/* ==============================
   Rewards Page Logic
   ============================== */
const Rewards = {
    init() {
        // Enforce updated reward costs
        let rewards = Storage.getRewards();
        let changed = false;
        rewards.forEach(r => {
            if (r.name.includes('Cheat Meal') && r.cost !== 1000) { r.cost = 1000; changed = true; }
            if ((r.name.includes('Rest Day') || r.name.toLowerCase().includes('skip day')) && r.cost !== 2000) { r.cost = 2000; changed = true; }
        });
        if (changed) Storage.saveRewards(rewards);

        this.renderRewards();
        this.renderTaskLog();
        this.bindEvents();
        this.initTabs();
    },

    bindEvents() {
        document.getElementById('addRewardBtn')?.addEventListener('click', () => {
            document.getElementById('rewardFormModal').style.display = 'flex';
        });

        document.getElementById('cancelReward')?.addEventListener('click', () => {
            document.getElementById('rewardFormModal').style.display = 'none';
        });

        document.getElementById('rewardForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addReward();
        });
    },

    initTabs() {
        document.querySelectorAll('#page-rewards .reward-tabs .reward-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#page-rewards .reward-tabs .reward-tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const tab = btn.dataset.tab;
                if (tab === 'available') {
                    document.getElementById('rewardGrid').style.display = 'grid';
                    document.getElementById('claimedRewards').style.display = 'none';
                } else {
                    document.getElementById('rewardGrid').style.display = 'none';
                    document.getElementById('claimedRewards').style.display = 'grid';
                }
            });
        });
    },

    addReward() {
        const name = document.getElementById('rewardName').value.trim();
        const cost = parseInt(document.getElementById('rewardCost').value) || 50;
        const icon = document.getElementById('rewardIcon').value || '🎮';

        if (!name) return;

        const rewards = Storage.getRewards();
        rewards.push({
            id: Engine.generateId(),
            name,
            icon,
            cost,
            claimed: 0
        });
        Storage.saveRewards(rewards);

        document.getElementById('rewardForm').reset();
        document.getElementById('rewardFormModal').style.display = 'none';
        Engine.showToast(`Reward "${name}" added!`, 'success');
        this.renderRewards();
    },

    claimReward(id) {
        const player = Storage.getPlayer();
        const rewards = Storage.getRewards();
        const reward = rewards.find(r => r.id === id);

        if (!reward) return;

        if (player.gold < reward.cost) {
            Engine.showToast('Not enough Gold! Complete more quests.', 'error');
            return;
        }

        // Feature: Automatically trigger Gym Rest Day
        if (reward.name.toLowerCase().includes('rest day')) {
            const habits = Storage.getHabits();
            const gymHabit = habits.find(h => h.isGymHabit);
            if (gymHabit) {
                // Actually add a bonus rest day to the limit!
                const added = Habits.addBonusRestDay(gymHabit.id);
                if (!added) {
                    Engine.showToast('Failed to add rest day. Gym habit missing or dropped.', 'error');
                    return;
                }
            }
        }

        Engine.removeGold(reward.cost);
        reward.claimed++;
        Storage.saveRewards(rewards);

        Storage.addLog({
            type: 'reward_claimed',
            message: `Reward claimed: ${reward.name} (-${reward.cost} Gold)`
        });

        Engine.showToast(`🎁 Claimed: ${reward.name}!`, 'gold');
        this.renderRewards();
        Dashboard.renderDailyLog();
    },

    deleteReward(id) {
        let rewards = Storage.getRewards();
        rewards = rewards.filter(r => r.id !== id);
        Storage.saveRewards(rewards);
        Engine.showToast('Reward deleted', 'info');
        this.renderRewards();
    },

    // Map reward names to material icons
    getRewardIcon(name) {
        const lower = name.toLowerCase();
        if (lower.includes('cheat') || lower.includes('meal') || lower.includes('food')) return 'restaurant';
        if (lower.includes('rest') || lower.includes('sleep') || lower.includes('nap')) return 'bed';
        if (lower.includes('game') || lower.includes('play')) return 'sports_esports';
        if (lower.includes('movie') || lower.includes('episode') || lower.includes('watch')) return 'movie';
        if (lower.includes('music') || lower.includes('listen')) return 'headphones';
        if (lower.includes('social') || lower.includes('phone')) return 'smartphone';
        if (lower.includes('shop') || lower.includes('buy')) return 'shopping_bag';
        if (lower.includes('snack') || lower.includes('treat')) return 'cake';
        if (lower.includes('walk') || lower.includes('outdoor')) return 'park';
        if (lower.includes('read') || lower.includes('book')) return 'menu_book';
        return 'redeem';
    },

    renderRewards() {
        const rewards = Storage.getRewards();
        const player = Storage.getPlayer();

        // Available rewards
        const rewardGrid = document.getElementById('rewardGrid');
        if (rewardGrid) {
            rewardGrid.innerHTML = rewards.map(r => {
                const canAfford = player.gold >= r.cost;
                const matIcon = this.getRewardIcon(r.name);
                return `
                    <div class="reward-card ${canAfford ? 'affordable' : 'locked'}" style="position:relative;">
                        <button class="delete-reward-btn" onclick="Rewards.deleteReward('${r.id}')" title="Delete">
                            <span class="material-symbols-outlined" style="font-size:14px;">close</span>
                        </button>
                        <div class="reward-card-icon-wrap ${canAfford ? 'glow-available' : ''}">
                            <span class="material-symbols-outlined reward-card-mat-icon">${matIcon}</span>
                        </div>
                        <div class="reward-card-body">
                            <div class="reward-card-name">${r.name}</div>
                            <div class="reward-card-status ${canAfford ? 'available' : 'unavailable'}">
                                <span class="material-symbols-outlined" style="font-size:12px;">${canAfford ? 'check_circle' : 'lock'}</span>
                                ${canAfford ? 'Available' : 'Locked'}
                            </div>
                            <div class="reward-card-cost">
                                <span class="material-symbols-outlined" style="font-size:14px;">monetization_on</span>
                                ${r.cost} Gold
                            </div>
                            <button class="claim-reward-btn" onclick="Rewards.claimReward('${r.id}')" ${!canAfford ? 'disabled' : ''}>
                                <span class="material-symbols-outlined" style="font-size:16px;">redeem</span>
                                Claim
                            </button>
                        </div>
                    </div>`;
            }).join('');
        }

        // Claimed rewards history
        const claimedGrid = document.getElementById('claimedRewards');
        if (claimedGrid) {
            const claimedItems = rewards.filter(r => r.claimed > 0);
            if (claimedItems.length === 0) {
                claimedGrid.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:40px;">No rewards claimed yet. Earn Gold by completing quests!</p>';
            } else {
                claimedGrid.innerHTML = claimedItems.map(r => {
                    const matIcon = this.getRewardIcon(r.name);
                    return `
                    <div class="reward-card claimed">
                        <div class="reward-card-icon-wrap claimed-glow">
                            <span class="material-symbols-outlined reward-card-mat-icon">${matIcon}</span>
                        </div>
                        <div class="reward-card-body">
                            <div class="reward-card-name">${r.name}</div>
                            <div class="reward-card-status" style="color:var(--text-muted);">
                                <span class="material-symbols-outlined" style="font-size:12px;">verified</span>
                                Claimed ${r.claimed} time${r.claimed > 1 ? 's' : ''}
                            </div>
                            <div class="reward-card-cost">
                                <span class="material-symbols-outlined" style="font-size:14px;">monetization_on</span>
                                ${r.cost} Gold each
                            </div>
                        </div>
                    </div>`;
                }).join('');
            }
        }

        Engine.updateAllUI();
    },

    renderTaskLog() {
        const container = document.getElementById('taskLogGrid');
        if (!container) return;

        const quests = Storage.getQuests().filter(q => q.completed && !q.failed);

        if (quests.length === 0) {
            container.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:20px;">Complete quests to see them here.</p>';
            return;
        }

        container.innerHTML = quests.slice(0, 12).map(q => `
            <div class="task-log-card">
                <div class="task-log-name">
                    <span class="material-symbols-outlined" style="font-size:16px;color:var(--purple-400);">task_alt</span>
                    ${q.name}
                </div>
                <p class="task-log-date">${q.completedAt ? Engine.formatDate(q.completedAt) : '—'}</p>
                <div class="task-log-rewards">
                    <span class="highlight-blue">+${q.xp} XP</span>
                    <span class="highlight-gold">+${q.gold} Gold</span>
                </div>
            </div>
        `).join('');
    },

    refresh() {
        this.renderRewards();
        this.renderTaskLog();
    }
};
