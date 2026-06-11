# From Student to Master — The Mansion

An interactive web game based on the book **“From Student to Master: An Inspiring
Journey to Wealth and Success”** by Chante Earl.

Players walk Richard's journey through Uncle Stewart's mansion: nine rooms, one
per chapter, each with its own mini-game and a Key to collect. Collecting all
nine keys unlocks a personalized **Mastery Certificate** with the player's own
name and dream (printable — great as a keepsake or social share).

## The rooms

| Room | Chapter | Mini-game | Key |
|---|---|---|---|
| 🪞 The Mirror Room | 1 · Awaking Ambition | Vision builder — see your future self | Key of Ambition |
| 📚 The Library | 2 · Make It Personal | Find the 4 lessons in the failed restaurant + choose a book | Key of Learning |
| 🌹 The Garden | 3 · Power in Wishing | Uncle Stewart's three desire questions, about YOUR dream | Key of Desire |
| 💼 The Study | 4 · Time to Work | Money simulator: passive income vs. trading time for money | Key of Action |
| 🌳 The Park | 5 · Focus and Clarity | 30-second focus game: catch goals, dodge distractions | Key of Focus |
| 🌇 The Porch | 6 · Owner, Not a Loaner | Sort 10 choices: owner moves vs. loaner traps | Key of Ownership |
| 🛋️ The Living Room | 7 · Specialized Knowledge | Guide Goldie through the Cousin Cash story | Key of Knowledge |
| 🛤️ The Open Road | 8 · Richard's Journey | Resilience scenarios | Key of Resilience |
| 🏛️ The Legacy Hall | 9 · Building a Legacy | Allocate $10,000 and fast-forward 10 years | Key of Legacy |

Progress is saved automatically in the browser (localStorage), so players can
leave and come back.

## Running it

It's a plain static site — no build step, no dependencies. Three files:
`index.html`, `style.css`, `game.js`.

**Locally:** open `index.html` in a browser, or run any static server, e.g.:

```bash
npx serve .
```

**Publish for free (pick one):**
- **Netlify Drop** — drag this folder onto https://app.netlify.com/drop → instant URL
- **GitHub Pages** — push the folder to a repo, enable Pages in settings
- **Vercel** — `npx vercel` in this folder

Once it has a URL, generate a QR code to that URL and print it in the book —
readers scan it and start playing.

## Customizing

- **Dreams list** — `DREAMS` array at the top of `game.js`
- **Difficulty** — `SIM_TARGET` / `SIM_ROUNDS` (Study), `FOCUS_TARGET` / `FOCUS_TIME` (Park)
- **Colors & fonts** — CSS variables at the top of `style.css`
- **All story text** — lives in `game.js`, plain strings, easy to edit
