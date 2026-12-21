# Ryan Kappil’s interactive portfolio

Open `index.html` in a browser. No install or build step is required.
The gym and garage use WebGL. Music previews and remote album artwork
need an internet connection.

## Layout

- `index.html` contains the main room and its interactive panels.
- `features/premiere/` contains the opening catalog, original cover art, and
  simulated startup sequence. The silent trailer uses local screenshots in
  `assets/images/trailer/`. Open `index.html#room` to bypass the catalog.
  Select the TV in the room to reopen RYANFLIX without repeating the startup sequence.
- `garage.html` and `gym.html` are standalone scenes linked from the room.
- `features/room/` handles navigation, the main scene, and the coffee mug.
- `features/experience/` contains the bookshelf, book-opening animation, and
  five books covering six roles in `library.js`. The TAMU SEC book has two chapters.
- `features/projects/`, `features/music/`, `features/gym/`, and
  `features/garage/` hold each scene’s scripts, styles, and data.
- `features/travel/` contains the globe and destination list. The Blue Marble
  [Earth texture](https://github.com/vasturiano/three-globe/blob/master/example/img/earth-blue-marble.jpg)
  is stored as a JPEG data URL in `assets/images/earth.js` so WebGL can use
  it when opening the site directly from disk. It loads only on entering Travel.
- `features/sports/` contains the tunnel and shared sports styles.
  Its `basketball/` and `soccer/` folders contain the games and side rooms.
- `assets/` holds images, fonts, and the résumé PDF.
- `vendor/three/` includes Three.js and its license.
- `tools/` holds the optional IronSight data builder.

Keep the HTML pages at the root. Script and image paths in HTML and
JavaScript resolve from the page. CSS URLs resolve from the stylesheet.
Preserve the deferred script order when adding new features.

## Refreshing the squat demo

The generated data is included in `features/gym/squats.js`. To regenerate
it, run this from the portfolio root with the IronSight dependencies installed.
Pass the directory containing `kinematics.py` and `squat.py`.

```sh
python -B tools/build-squats.py "path/to/iron-sight"
```
