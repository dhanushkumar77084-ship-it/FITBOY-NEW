# FITBOY

A static game-discovery website built with HTML, CSS, JavaScript and JSON. No database or backend is required.

## Add a game

Open `data/games.json` and add a new object inside the array. Example:

```json
{
  "id": "unique-game-id",
  "name": "Game title",
  "genre": "Action",
  "coverImage": "https://example.com/cover.jpg",
  "description": "A short and accurate description.",
  "developer": "Developer name",
  "publisher": "Publisher name",
  "releaseDate": "YYYY-MM-DD",
  "platforms": ["PC", "PlayStation"],
  "screenshots": ["https://example.com/screenshot.jpg"],
  "officialUrl": "https://official-publisher-or-authorized-store.example"
}
```

- Give every game a unique lowercase `id`; use hyphens instead of spaces.
- Paste the direct, publicly accessible cover image URL between the quotes after `coverImage`.
- Paste optional screenshot URLs inside the `screenshots` array.
- Put the official publisher page or an authorized store page in `officialUrl`.
- When adding another game, put a comma between the JSON objects. Keep the outer square brackets.
- Do not paste an ordinary webpage URL into `coverImage`; it must be a direct image URL.

## Where to paste the links

- Cover image: `"coverImage": "PASTE_IMAGE_URL_HERE"`
- Screenshots: `"screenshots": ["PASTE_SCREENSHOT_URL_HERE"]`
- Official game page: `"officialUrl": "PASTE_OFFICIAL_PAGE_URL_HERE"`

## Project structure

- `index.html` — homepage
- `games.html` — searchable and filterable game library
- `game.html` — individual game details
- `css/style.css` — layout, floating symbols animation and responsive styling
- `js/` — website behaviour
- `data/games.json` — game information
- `images/fitboy-logo.png` — FITBOY logo

## Run and deploy

Serve the folder with VS Code Live Server or another static server because the site loads JSON using `fetch`. For Vercel, import this repository, set the project root to the repository root, and leave the build command empty for this plain static site.
