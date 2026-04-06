<div align="center">
  <h1>🗡️ Solo Leveling Gym Tracker 🗡️</h1>
  <p><strong>A Gamified Fitness RPG Powered By The System</strong></p>
  <h3>🚀 <a href="https://solo-leveling.daivikpatodi9a.workers.dev/">Experience the Live Demo!</a></h3>
</div>

<br />

> **[ SYSTEM NOTIFICATION ]**  
> *Welcome, Player. The System has chosen you.*  
> *Your daily quest log has been updated.*

Are you tired of boring workout apps? Do you want to level up in real life like **Sung Jin-Woo**? 

**Solo Leveling Gym Tracker** turns your daily fitness routine, habits, and productivity tasks into an epic RPG experience. Gain XP, earn Gold, conquer Random Dungeons, and try to avoid the devastating wrath of the System's penalty zones when you skip leg day! 

It's time to arise. 🔥 

> 📱 **PWA Ready & 100% Offline!**  
> Simply open the [Live Demo](https://solo-leveling.daivikpatodi9a.workers.dev/) on your Android, iOS, or Desktop browser and tap **"Add to Home Screen"**. It will install instantly as a native app and works flawlessly **without an internet connection** ever again!

---

## ✨ Features That Bring Joy

### ⭐ Rank Up & Evolve
Start as a humble **E-Rank Hunter** and train your way up to Special Authority, Monarch, and maybe even a Transcendent Absolute Being. Your title changes as you grow.

### 💪 Daily Mandatory Gym Quests
Complete a rigorous set of daily exercises (push-ups, squats, planks) to appease The System. Miss a day? Watch out: **penalties stack cumulatively** for every single day you fail to hit the gym. 😱

### 🚪 Random Dungeon Encounters
Just like the manhwa, Gates will randomly spawn on your dashboard! Face off against the Goblin King, Lycan Alpha, or the terrifying Iron Golem. Accept the challenge before the Gate vanishes!

### 📈 Physical Evaluation Radar
Your dashboard features a beautiful, dynamic Radar Chart calculating your **FIT, SOC, INT, DIS, FOC, and FIN** stats. It automatically balances your hex-graph based *entirely* on the habits and quests you complete.

### 🔥 Habit Tracker & Streaks
Maintain long streaks to unlock epic multiplier rewards (up to 2.0x Gold and XP!). Break a streak, and you'll drop tasks with massive XP penalties!

### 💰 Reward Shop Economy
Treat yourself... but you have to earn it first. Buy a "*Cheat Meal*", a "*Skip Day*", or a "*New Workout Playlist*" using the hard-earned Gold you plundered from defeating Dungeon bosses.

---

## 🚀 How It Works

1. **Accept Your Quests:** Check your Dashboard every morning. The System will provide your mandatory daily gym tasks.
2. **Track Habits:** Drink water? Study? Code? Add habits and click the calendar to build massive multiplier streaks.
3. **Defeat Bosses:** Did a Gate spawn? Check in daily over the duration of the gate window to defeat the boss and claim a massive bounty! 
4. **Fear the Penalty:** The System is unforgiving. Missing daily gym tasks applies an escalating `-200 XP` and `-100 Gold` stackable penalty for each consecutive missed day! 
5. **Level Up:** Gain XP to advance your rank and unlock terrifying new S-Rank Dungeon bosses. 

---

## 🛠️ Tech Stack 

This is a totally local, lightning-fast app built for speed and immersion.
- **HTML5 / CSS3** with a beautiful dark-mode glassmorphic theme.
- **Vanilla JavaScript** holding the entire game engine together.
- **Chart.js** for the gorgeous, dynamic radar charts.
- **PWA Ready** — Install it directly to your phone/desktop home screen as a native-feeling app!

---

## 📂 File Structure & Architecture

For developers and Hunters looking to modify the System, here is how the codebase is structured:

```text
solo-leveling-app/
├── index.html           # The single-page application entry point
├── _headers             # Cloudflare Pages security & caching rules
├── manifest.json        # PWA configuration
├── sw.js                # Service Worker for offline PWA capabilities
│
├── css/
│   ├── base.css         # CSS Variables, global themes, and glassmorphism styling
│   └── dashboard.css    # Specific layouts for radar charts and grid panels
│
└── js/
    ├── app.js           # Core Initialization (Tabs, Modals, System Boot)
    ├── engine.js        # The RPG Math Engine (XP curve, Ranks, Gold multipliers)
    ├── storage.js       # localStorage DB Wrapper (Saves/Loads player state)
    ├── quests.js        # Daily tasks & Pomodoro logic
    ├── habits.js        # Calendar tracking, miss limits, & bonus rest days
    ├── gates.js         # Random Dungeon spawning algorithm & logic
    ├── rewards.js       # Economy purchasing and wallet management
    └── manual.js        # Logic for The Hunter's Manual
```

### 💾 Data Persistence (Local Storage)
This app **does not use a database**. It relies entirely on `localStorage` to be blistering fast and completely private. The `Storage` object inside `js/storage.js` acts as an ORM, serializing the Player object, Quests, Habits, and Gates arrays. *If you ever need to reset your character, simply wipe your browser cache or run `localStorage.clear()`.*

---

## 🏃 Getting Started & Deployment

Getting your hunter license is incredibly easy! You have two paths to enter the dungeon:

### 📱 Option 1: Play Instantly (PWA)
Simply navigate to the [Live Demo](https://solo-leveling.daivikpatodi9a.workers.dev/). Because it is a Progressive Web App (PWA), you can use your phone or desktop browser's **"Install"** or **"Add to Home Screen"** button to instantly install it as a lightning-fast native app that fully works offline!

### 💻 Option 2: Run Locally (For Developers)
If you want to view or modify the System to forge your own rules:
1. **Clone the repository:**
   ```bash
   git clone https://github.com/daivikpatodi/gym-tracker-solo-leveling-themed.git
   ```
2. **Open `index.html`** directly in any web browser!
3. *That's it!* No `npm install`, no servers, no databases. All your robust player data is saved securely and locally in your browser storage.

---

> *"There is a wall that those who have hit the limit cannot surpass. But what if breaking that limit is possible?"* 

**Now get out there and grind! Fighting! 💙**