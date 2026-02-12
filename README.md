# Bonus & Wagering Calculator

A lightweight, static bonus/wagering calculator tailored to BetFury users. It helps estimate wagering volume, the *expected* cost based on RTP, and how long it may take to complete wagering at a given pace.

Useful entry points:
- Main website: https://betfury.com/
- Bonus section: https://betfury.com/bonus-cabinet
- Casino: https://betfury.com/casino
- Sports: https://betfury.com/sports

## What this calculator does

- **Bonus amount**
  - Percent mode: `deposit × (bonusPercent / 100)`
  - Fixed mode: a direct bonus amount
- **Wagering required**
  - `wageringBase × wageringMultiplier`
  - Base can be **bonus only** or **deposit + bonus**
- **Expected loss (estimate)**
  - `wagering × (1 − RTP)`
- **Pace estimate**
  - Bets needed: `ceil(wagering / avgBet)`
  - Time: `bets / betsPerMinute`

> Note: This is an estimate for planning and transparency only. Actual outcomes vary by game volatility, wagering rules, and variance.


## Separate repository requirement (Support Message Builder)

The Support Message Builder must be developed in a **different repository** and should not be added to this calculator project.

Beginner-friendly steps to create that separate repo:

1. Create a new folder on your computer, for example `support-message-builder`.
2. Open terminal in that folder and run:
   ```bash
   git init
   ```
3. Create three files for a static app:
   - `index.html`
   - `styles.css`
   - `app.js`
4. Test locally with:
   ```bash
   python3 -m http.server 5173
   ```
   then open `http://localhost:5173`.
5. Create a new GitHub repository named `support-message-builder` and push:
   ```bash
   git add .
   git commit -m "Initial Support Message Builder"
   git branch -M main
   git remote add origin <YOUR_NEW_REPO_URL>
   git push -u origin main
   ```

This keeps `betfury-bonus-wagering-calculator` and Support Message Builder fully independent.

## Run locally

No build tools required.

```bash
# from the project folder:
python3 -m http.server 5173
# then open http://localhost:5173
```

## Tests (calculation logic)

```bash
node tests/test.js
```

## Deploy to GitHub Pages

1. Push this project to a GitHub repo.
2. In the repo settings: **Pages → Build and deployment → Source: Deploy from a branch**
3. Select branch `main` and folder `/ (root)`.
4. Save — GitHub Pages will publish the static site.

## License

MIT
