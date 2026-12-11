# Two Moves 🐱&🐺

> A tiny workout check-in tracker for two friends: one shared calendar, a streak counter, and a chart that climbs together.

![Two Moves screenshot](docs/screenshot.png)

## ✨ Features

- **Two roles**: 🐱 Little Owl / 🐺 Little Wolf. Pick who you are when you open the page, and switch any time
- **Monthly calendar**: browse month by month; days with a check-in are highlighted and today is outlined in red. Hover over a day to see each person's workout type and duration
- **Workout check-in**: choose a workout type (running / HIIT / boxing / walking / other) and enter the duration. You can re-check in to edit today's entry, or withdraw it
- **Streaks**: a day only counts when **both** people check in. The streak 🔥 is calculated automatically and isn't broken before today's check-in is done
- **Line chart**: daily workout minutes for both people, drawn with [Chart.js](https://www.chartjs.org/); hover to see type and minutes
- **Data export**: one-click CSV export that opens cleanly in Excel, Numbers or WPS (Chinese text included)
- **Consistent dates**: all dates use Beijing time (UTC+8), so "today" is the same day no matter which timezone the device is in
- Mobile-friendly layout

> The interface is in Chinese.

## 🚀 Getting Started

No dependencies, no build step. It's a plain static site.

**Option 1: open the file directly**

```bash
git clone https://github.com/yuxuanm1ao/two-moves.git
cd two-moves
open index.html        # on Windows: start index.html
```

**Option 2: run a local server** (recommended, behaves the same as when deployed)

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

**Option 3: deploy to GitHub Pages**

In the repo, go to Settings → Pages, set Source to `Deploy from a branch`, choose branch `main` and folder `/ (root)`, then save. A few minutes later the site is live at
`https://yuxuanm1ao.github.io/two-moves/`.

## 📖 How to Use

1. On the home page, click **创建你们的打卡** (Create your check-in) to enter the room
2. Choose your role: 🐱 Little Owl or 🐺 Little Wolf
3. Click **打卡** (Check in), pick a workout type, enter the duration and confirm
4. Made a mistake? Click **撤回今天打卡** (Withdraw today's check-in), or simply check in again to overwrite it
5. Use ◀ ▶ to move between months and review past records
6. Click **导出数据** (Export data) in the top right to download a CSV backup

## 💾 Data Storage

All data is currently stored in the browser's `localStorage` (key `room1`). There is **no backend**, which means:

- Data lives only in **this browser on this device**. Switching phones or browsers starts from scratch
- For both people to see each other's check-ins, you need to check in **on the same device** and switch roles
- Clearing the browser cache deletes the data, so **export a CSV** regularly as a backup

To let two people sync in real time from their own phones, see the cloud sync item in the Roadmap.

## 🗂 Project Structure

```
two-moves/
├── index.html      # Home page: welcome card + feature preview
├── room.html       # Check-in room: role picker, calendar, check-in modal, chart
├── room.js         # All logic: dates, check-ins, streaks, chart, export
├── style.css       # Styles (including mobile layout)
└── docs/
    └── screenshot.png
```

## 🛠 Tech Stack

- Vanilla HTML / CSS / JavaScript, no framework and no build step
- [Chart.js](https://www.chartjs.org/), loaded from the jsDelivr CDN
- Browser `localStorage` for persistence

## 🗺 Roadmap

- [ ] Cloud sync (e.g. Firebase / Supabase) so each person can check in from their own phone and see the other's progress live
- [ ] Multiple rooms with invite links, one room per friend
- [ ] Custom nicknames, avatars and workout types
- [ ] Import a CSV to restore data
- [ ] Photo check-ins
- [ ] Weekly / monthly stats: total minutes and workout type breakdown

## 🤝 Contributing

Issues and pull requests are welcome!
