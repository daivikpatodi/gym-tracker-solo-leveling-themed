/* ==============================
   Rewards Page Logic
   ============================== */
const Rewards = {
    init() {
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
        document.querySelectorAll('#page-rewards .rewards-tabs .tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#page-rewards .rewards-tabs .tab-btn').forEach(b => b.classList.remove('active'));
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

    renderRewards() {
        const rewards = Storage.getRewards();
        const player = Storage.getPlayer();

        // Available rewards
        const rewardGrid = document.getElementById('rewardGrid');
        if (rewardGrid) {
            rewardGrid.innerHTML = rewards.map(r => {
                const canAfford = player.gold >= r.cost;
                return `
                    <div class="reward-card" style="position:relative;">
                        <button class="delete-reward-btn" onclick="Rewards.deleteReward('${r.id}')" title="Delete">✕</button>
                        <div class="reward-card-banner">${r.icon}</div>
                        <div class="reward-card-body">
                            <div class="reward-card-name">
                                <span class="reward-dot ${canAfford ? '' : 'unavailable'}"></span>
                                ${r.name}
                            </div>
                            <p class="reward-availability ${canAfford ? 'available' : 'unavailable'}">${canAfford ? 'Available' : 'Not Available'}</p>
                            <span class="reward-cost-badge">${r.cost} Credits required</span>
                            <button class="claim-reward-btn" onclick="Rewards.claimReward('${r.id}')" ${!canAfford ? 'disabled' : ''}>
                                Claim Reward 🎁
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
                claimedGrid.innerHTML = claimedItems.map(r => `
                    <div class="reward-card claimed">
                        <div class="reward-card-banner">${r.icon}</div>
                        <div class="reward-card-body">
                            <div class="reward-card-name">${r.name}</div>
                            <p class="reward-availability" style="color:var(--text-muted)">Claimed ${r.claimed} time${r.claimed > 1 ? 's' : ''}</p>
                            <span class="reward-cost-badge">${r.cost} Credits each</span>
                        </div>
                    </div>
                `).join('');
            }
        }

        Engine.updateAllUI();
    },

    renderTaskLog() {
        const container = document.getElementById('taskLogGrid');
        if (!container) return;

        const quests = Storage.getQuests().filter(q => q.completed && !q.failed);

        if (quests.length === 0) {
            container.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:20px; grid-column:1/-1;">Complete quests to see them here.</p>';
            return;
        }

        container.innerHTML = quests.slice(0, 12).map(q => `
            <div class="task-log-card">
                <div class="task-log-name">
                    ${q.emoji} ${q.name}
                </div>
                <p class="task-log-date">${q.completedAt ? Engine.formatDate(q.completedAt) : '—'}</p>
                <div class="task-log-rewards">
                    <p>Task XP: <span class="highlight-blue">${q.xp} XP</span></p>
                    <p>Task's Credits: <span class="highlight-gold">${q.gold} Credits</span></p>
                </div>
            </div>
        `).join('');
    },

    refresh() {
        this.renderRewards();
        this.renderTaskLog();
    }
};
