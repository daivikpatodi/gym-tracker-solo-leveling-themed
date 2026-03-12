/* ==============================
   Awakening Page Logic
   ============================== */
const Awakening = {
    init() {
        this.loadData();
        this.bindEvents();
        this.showRandomQuote();
    },

    loadData() {
        const data = Storage.getAwakening();
        const visionText = document.getElementById('visionText');
        const antiVisionText = document.getElementById('antiVisionText');

        if (visionText) visionText.value = data.vision || '';
        if (antiVisionText) antiVisionText.value = data.antiVision || '';
    },

    bindEvents() {
        document.getElementById('saveVision')?.addEventListener('click', () => {
            const vision = document.getElementById('visionText').value;
            const data = Storage.getAwakening();
            data.vision = vision;
            Storage.saveAwakening(data);
            Engine.showToast('Vision saved! ✨', 'success');
            Storage.addLog({ type: 'awakening', message: 'Vision updated' });
        });

        document.getElementById('saveAntiVision')?.addEventListener('click', () => {
            const antiVision = document.getElementById('antiVisionText').value;
            const data = Storage.getAwakening();
            data.antiVision = antiVision;
            Storage.saveAwakening(data);
            Engine.showToast('Anti-Vision saved! 💀', 'error');
            Storage.addLog({ type: 'awakening', message: 'Anti-Vision updated' });
        });

        document.getElementById('newQuote')?.addEventListener('click', () => {
            this.showRandomQuote();
        });
    },

    showRandomQuote() {
        const quoteEl = document.getElementById('quoteText');
        if (quoteEl) {
            quoteEl.style.opacity = '0';
            setTimeout(() => {
                quoteEl.textContent = Engine.getRandomQuote();
                quoteEl.style.opacity = '1';
            }, 300);
        }
    },

    refresh() {
        this.loadData();
    }
};
