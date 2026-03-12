/* ==============================
   Manual / Guide Page Logic
   ============================== */
const Manual = {
    init() {
        this.initTabs();
    },

    initTabs() {
        document.querySelectorAll('#page-manual .manual-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('#page-manual .manual-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                const section = tab.dataset.section;
                document.querySelectorAll('#page-manual .manual-section').forEach(s => s.classList.remove('active'));
                document.getElementById(`manual-${section}`)?.classList.add('active');
            });
        });
    },

    refresh() {
        // Static content, nothing to refresh
    }
};
