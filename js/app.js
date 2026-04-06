/* ==============================
   App Controller — Navigation & Initialization
   ============================== */
const App = {
    currentPage: 'dashboard',
    pages: ['dashboard', 'quests', 'rewards', 'habits', 'gates', 'manual'],

    init() {
        this.initNavigation();
        this.initModalDismissals();

        // Initialize particles
        Particles.init();

        // Initialize all pages
        Dashboard.init();
        Quests.init();
        Rewards.init();

        Habits.init();
        Gates.init();
        Manual.init();

        // Check if daily login needed — show sync modal only if not logged in
        const loginStatus = Engine.checkDailyLogin();
        if (!loginStatus.alreadyLoggedIn) {
            this.showSyncModal(loginStatus.missedDays);
        }

        // Check if yesterday's daily gym was missed → penalty
        Storage.checkDailyGymPenalty();

        // Show initial page
        this.navigateTo('dashboard');

        // Update UI
        Engine.updateAllUI();
    },

    initNavigation() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;
                if (page) this.navigateTo(page);
            });
        });

        // Dashboard nav grid cards
        document.querySelectorAll('.dash-nav-card').forEach(card => {
            card.addEventListener('click', () => {
                const page = card.dataset.nav;
                if (page) this.navigateTo(page);
            });
        });
    },

    navigateTo(page) {
        if (!this.pages.includes(page)) return;

        this.currentPage = page;

        // Update nav active state
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.page === page);
        });

        // Show page
        document.querySelectorAll('.page').forEach(p => {
            p.classList.toggle('active', p.id === `page-${page}`);
        });

        // Refresh page data
        switch (page) {
            case 'dashboard': Dashboard.refresh(); break;
            case 'quests': Quests.refresh(); break;
            case 'rewards': Rewards.refresh(); break;

            case 'habits': Habits.refresh(); break;
            case 'gates': Gates.refresh(); break;
            case 'manual': Manual.refresh(); break;
        }
    },

    showSyncModal(missedDays) {
        const modal = document.getElementById('syncModal');
        const missedText = document.getElementById('missedDaysText');

        if (missedDays > 0 && missedText) {
            missedText.textContent = `☠️ You were absent for ${missedDays} day${missedDays > 1 ? 's' : ''}.`;
            missedText.style.color = 'var(--red-400)';
        } else if (missedText) {
            missedText.textContent = 'Are you ready to synchronize? ⚡';
            missedText.style.color = 'var(--gold-400)';
        }

        if (modal) modal.style.display = 'flex';
    },

    confirmSync() {
        const result = Engine.performDailyLogin();
        document.getElementById('syncModal').style.display = 'none';

        // Also check the daily login checkbox
        const checkbox = document.getElementById('dailyLoginCheckbox');
        if (checkbox) {
            checkbox.checked = true;
            checkbox.disabled = true;
        }

        Engine.showToast(
            `Daily Login! +${result.goldReward} Gold | Streak: ${result.streak} 🔥`,
            'gold'
        );

        Dashboard.refresh();
    },

    initModalDismissals() {
        // Close modals by clicking overlay
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.style.display = 'none';
                }
            });
        });

        // Level up modal
        document.getElementById('levelUpClose')?.addEventListener('click', () => {
            document.getElementById('levelUpModal').style.display = 'none';
        });

        // Reward modal
        document.getElementById('rewardClose')?.addEventListener('click', () => {
            document.getElementById('rewardModal').style.display = 'none';
        });

        // Penalty modal
        document.getElementById('penaltyClose')?.addEventListener('click', () => {
            document.getElementById('penaltyModal').style.display = 'none';
        });

        // Sync modal button
        document.getElementById('syncBtn')?.addEventListener('click', () => {
            this.confirmSync();
        });

        // ---- Profile Dropdown ----
        this.initProfileDropdown();
    },

    /* ---- Profile Button & Dropdown ---- */
    initProfileDropdown() {
        const btn = document.getElementById('profileBtn');
        const dropdown = document.getElementById('profileDropdown');
        if (!btn || !dropdown) return;

        // Toggle dropdown
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = dropdown.style.display === 'block';
            dropdown.style.display = isOpen ? 'none' : 'block';
        });

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.profile-wrapper')) {
                dropdown.style.display = 'none';
            }
        });

        // God Reset button opens modal
        document.getElementById('godResetBtn')?.addEventListener('click', () => {
            dropdown.style.display = 'none';
            this.openGodResetModal();
        });

        // God Reset input validation
        const resetInput = document.getElementById('godResetInput');
        const resetConfirm = document.getElementById('godResetConfirm');
        if (resetInput && resetConfirm) {
            resetInput.addEventListener('input', () => {
                resetConfirm.disabled = resetInput.value.trim() !== 'RESET';
            });
        }

        // God Reset confirm
        resetConfirm?.addEventListener('click', () => {
            if (resetInput && resetInput.value.trim() === 'RESET') {
                Storage.godReset();
            }
        });

        // God Reset cancel
        document.getElementById('godResetCancel')?.addEventListener('click', () => {
            document.getElementById('godResetModal').style.display = 'none';
            if (resetInput) resetInput.value = '';
            if (resetConfirm) resetConfirm.disabled = true;
        });
    },

    openGodResetModal() {
        const modal = document.getElementById('godResetModal');
        const input = document.getElementById('godResetInput');
        const confirm = document.getElementById('godResetConfirm');
        if (input) input.value = '';
        if (confirm) confirm.disabled = true;
        if (modal) modal.style.display = 'flex';
    }
};

// Boot the app
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
