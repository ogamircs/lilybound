# Lilybound

A little frog, a pond full of fireflies, and a route that disappears behind you. Find your way to the lotus in 24 puzzles across Dusk Pond, Echo Marsh, and Starfall Fen.

![Lilybound's opening puzzle: a frog on a moonlit pond, with two glowing pads to choose from](docs/first-hop.png)

## Play offline

Open [Lilybound.html](Lilybound.html) on GitHub, choose **Download raw file**, then open the downloaded file in your browser. Everything you need is inside: no server, installation, or internet connection required.

Hop to the first pad in a straight line. You can jump over water, but not another pad. Each leaf sinks when you leave it. Gather all the fireflies before landing on the lotus, and remember to visit stacked leaves twice.

| Action | Controls |
| --- | --- |
| Hop | Tap or click a glowing pad, swipe, or use the arrow keys or WASD |
| Undo / restart | Z / R |
| Show a hint | H |
| Choose a level | L |
| Toggle sound | M |
| How to play | ? |

There’s no timer. If you get stuck, a hint can help you rewind to a solvable position. Progress stays in your browser when local storage is available.

## Build and test

Edit `source.html`, `style.css`, `panel.css`, or the JavaScript files, then rebuild the standalone game with Python 3. The build uses only the standard library. Run the engine tests with a recent Node.js version.

```sh
python3 build.py
node --test engine.test.js
```

`engine.js` holds the boards, rules, and solver. `game.js` connects them to the controls, animation, and sound. `scene.js` draws the pond, and `sprites.js` contains the SVG artwork.

Optional browser tests use [uv](https://docs.astral.sh/uv/), Playwright, and an installed copy of Google Chrome:

```sh
uv run --no-project --with playwright python qa.py opening controls
uv run --no-project --with playwright python campaign.py
uv run --no-project --with playwright python gestures.py
uv run --no-project --with playwright python screens.py
uv run --no-project --with playwright python edge.py
```

## Fonts

The game embeds Lilita One and Nunito under the SIL Open Font License. See [Lilita One](Lilita-OFL.txt) and [Nunito](Nunito-OFL.txt) for their respective notices.
