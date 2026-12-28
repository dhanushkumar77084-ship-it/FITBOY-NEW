# FITBOY

A static game-discovery website built with HTML, CSS, JavaScript and JSON. No database or backend is required.

## Run locally
Serve this folder with a local static server (for example, VS Code Live Server or `python -m http.server 8000`) and open the local address. The game data is loaded from JSON using fetch.

## Add a game
Add a new object to `data/games.json`. Use a unique id, name, genre, description, coverImage, developer, publisher, releaseDate, platforms and an authorized official download/store URL.

## Deploy
Import this repository into Vercel. Use the repository root as the project root. No build command is needed for this static site.
