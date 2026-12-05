# Sluggers website concept

A concept redesign for Sluggers World Class Sports Bar & Grill, 3540 N Clark St, Chicago.
Built by Jason Kemp as a pitch. It is not the business's live site. Nothing here books or charges.

Every page shows a concept note and the site is set to `noindex` until launch.

## What is in the concept

- Home with the week's hours shown as a line score, today highlighted
- Parties: a request form built around how Sluggers sells events (occasion, date, pre-game, post-game or non-game day, headcount, add-ons)
- Cages and games
- Dueling pianos schedule
- Food menu in tabs
- Story
- Visit: address, phones, hours, directions
- A staff inbox demo at `#/admin` (not linked in the navigation)
- An "About this concept" panel with the audit, what changed, the plan and questions for the owner

## Folder map

```
index.html      all pages, shown one at a time by hash routes (#/parties, #/menu, ...)
css/site.css    all styles, color and type tokens at the top
js/site.js      routing, hours, tabs, the party form and the demo inbox
img/            photos and screenshots (webp)
.nojekyll       tells GitHub Pages to serve the files as they are
README.md       this file
```

No framework and no build step. Open `index.html` in a browser, or serve the folder.

## How to edit

**Hours.** Three places:
1. `js/site.js`, the `HOURS` list near the top (drives the open or closed status).
2. `index.html`, the line score table in the home section (`id="linescore"`).
3. `index.html`, the hours table in the visit section (`id="hours-table"`).

**Piano nights.** `js/site.js`, the `pianoLine` function, and the list in the pianos section of `index.html`.

**Phone numbers and links.** Search `index.html` for `tel:`, `events@sluggersbar.com`, `google.com/maps`, `bigcartel` and `_files/ugd` (the two menu PDFs).

**Menu.** Each item is one `<li>` inside the menu section of `index.html`: name, price, one line of description.

**Colors and fonts.** The `:root` block at the top of `css/site.css`.

## Where the facts came from

Everything on the site was read from sluggersbar.com on December 5, 2026, and the address, phone and hours were checked against MapQuest and Enjoy Illinois listings. Confirm these with the owner before launch:

- Saturday closing time. The site says 3:00 am. A listing says 2:00 am.
- Menu items and prices.
- Piano nights and door times.
- The press list on the home page (taken from the press page on the current site).
- Party details: 25 guest minimum, five party rooms, 2 hour and 3 hour drink packages.

## Photos to replace before launch

All photos came from Sluggers' own public pages and are here for the preview only. Each one needs an owner-supplied photo, or the owner's written OK to reuse it, before launch.

| File | Shows | Action |
| --- | --- | --- |
| `img/storefront.webp` | The building from across Clark Street | replace with owner-supplied photo before launch |
| `img/main-bar.webp` | The main bar and TVs | replace with owner-supplied photo before launch |
| `img/batting-cage.webp` | An indoor batting cage | replace with owner-supplied photo before launch |
| `img/game-room.webp` | The upstairs game room | replace with owner-supplied photo before launch |
| `img/skee-ball.webp` | Skee-ball lanes | replace with owner-supplied photo before launch |
| `img/piano-bar.webp` | The piano bar room | replace with owner-supplied photo before launch |
| `img/party-room-screens.webp` | A party room with big screens | replace with owner-supplied photo before launch |
| `img/party-room-bar.webp` | A party room with its own bar | replace with owner-supplied photo before launch |

The three `img/before-*.webp` files are screenshots of the current site for the "Today" tab. Delete them, and the "About this concept" panel, at launch.

The Sluggers logo is not used. The name is set in type. If the owner wants the script logo on the site, ask for the original file.

## What is a demo

- The party form saves to the browser's local storage and shows up in the demo inbox at `#/admin`. It does not send email.
- The demo inbox has no login. In production it sits behind a real staff login (Supabase auth has worked for this before) and the form also emails events@sluggersbar.com.
- No prices for events and no availability are shown, because Sluggers quotes each event.

## Put it on GitHub Pages

1. Create a new public repository, for example `sluggers-wrigleyville`.
2. Push these files to the `main` branch. Keep the empty `.nojekyll` file.
3. In the repository, open Settings, then Pages.
4. Under "Build and deployment", choose "Deploy from a branch", pick `main` and `/ (root)`, and save.
5. The site appears at `https://<account>.github.io/sluggers-wrigleyville/` in a minute or two.

All paths are relative, so it works from a project URL.

## Launch checklist

- [ ] Owner has checked every fact, price and hour
- [ ] Preview photos replaced or cleared for use
- [ ] Remove `<meta name="robots" content="noindex, nofollow">` from `index.html`
- [ ] Remove the concept note, the footer concept line, the "About this concept" panel and the `before-*` screenshots
- [ ] Add LocalBusiness (BarOrPub) schema with name, address, phone, hours and geo
- [ ] Swap the demo form for a real backend: email to the events team, saved requests, staff login for the inbox
- [ ] Add a spam check to the form
- [ ] Decide what happens with the Big Cartel store and the menu PDFs
- [ ] Point the domain at the new host and redirect the old page addresses (`/events`, `/games`, `/dueling-pianos`, `/menu`, `/about`, `/press`)
- [ ] Test on a phone over a cellular connection
