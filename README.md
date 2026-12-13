# Astrid Living Planet

A miniature 3D world built with Three.js and GLSL. Drag the planet through a full day, follow a traveler along the cliff path, or watch an eagle catch a thermal above the windmill.

![The village in afternoon light, with a red bridge, cherry blossoms, a waterfall and the artist’s studio](docs/screenshots/village.jpg)

## Run locally

Use Node.js 22, npm and a browser with WebGL 2 enabled.

```sh
git clone https://github.com/xliry/astrid-living-planet.git
cd astrid-living-planet
npm ci
npm start
```

Open [the planet](http://127.0.0.1:4387/). The server listens on the local machine only. After installation, the scene runs without an internet connection. Press Ctrl+C to stop the server.

## A day on the planet

| Dawn on the western ridge | Midday in the meadow |
| --- | --- |
| [![The sage and the windmill at dawn](docs/screenshots/ridge.jpg)](docs/screenshots/ridge.jpg) | [![The waterfall, deer and sheep in daylight](docs/screenshots/meadow.jpg)](docs/screenshots/meadow.jpg) |
| **Sunset at the fishing pier** | **The campsite after dark** |
| [![The fishing pier and orchard at sunset](docs/screenshots/harbor.jpg)](docs/screenshots/harbor.jpg) | [![The campfire and illuminated treehouse at night](docs/screenshots/campfire.jpg)](docs/screenshots/campfire.jpg) |

These images come from the live WebGL scene with the controls hidden. Once the server is running, try [dawn](http://127.0.0.1:4387/?angle=300&hour=7), [midday](http://127.0.0.1:4387/?angle=106&hour=13), [sunset](http://127.0.0.1:4387/?angle=135&hour=19) or [night](http://127.0.0.1:4387/?angle=180&night).

## Things to try

Press **E** to reveal the visible markers. There are 16 places and characters to discover.

- Tap the blue bird on the red bridge. It skims the water and returns to its perch. Tap the pond near the koi to see them dive.
- Visit the artist’s studio. Each keystroke draws one ray of a star. At the market, two makers light up a glass cube together.
- Look for the robin near the windmill and the owl by the treehouse window. Seven birds share the planet, including an eagle and three swallows.
- Join the stargazer at the telescope to see a shooting star. At night, look for fireflies, glowing mushrooms and the aurora.

## Controls

| Input | Action |
| --- | --- |
| Drag sideways | Turn the planet and advance or rewind time. One full turn takes one day. |
| Drag vertically or use ↑ and ↓ | Tilt the view. |
| 1–8 or ← and → | Switch between eight viewpoints without changing the time. |
| Scroll, pinch or use + and − | Zoom in and out. |
| Clock, sun or moon | Set the time or jump to day or night. |
| E, Tab, Enter | Show markers, move between them and explore a selection. |
| K | Compare the current view with the closest of eight concept drawings. |
| Space | Pause or resume animation when the scene has focus. |
| Esc, Home | Close a panel or reset the view. |
| ? | Open the keyboard guide. |

The scene is silent. It starts paused if your system requests reduced motion.

## Development

The geometry is generated in JavaScript. The eight drawings in [references](references/) appear in comparison mode. All viewing angles share a single model, so some silhouettes and overlaps differ from the drawings.

- [World geometry](src/terrain.js) and [stone paths](src/approach.js) use a Y-up coordinate system with the village facing +Z.
- [Bird flight](src/flight.js), [the pond crossing](src/skim.js) and [the robin’s visit](src/spring.js) animate the wings, feet and flight paths.
- [Water](src/flow.js), [reflections](src/reflections.js), [koi](src/koi.js) and [lilies](src/lily.js) share surface events.
- [Rendering](src/renderer.js), [atmosphere](src/air.js) and [materials](src/finishes.js) control light, shadows and surface detail.
- [Interaction](src/main.js), [picking](src/picking.js) and [markers](src/guide.js) handle navigation and discovery.

Run `npm test` for syntax checks and 38 test groups. Use `node work/verify.mjs --verbose` for measurements. The tests sample geometry, animation, contact, input and timing. Check shader compilation and visual output in a WebGL 2 browser. The [diagnostic view](http://127.0.0.1:4387/?stats) shows frame timing and draw calls.

## Credits

Built with [Three.js](https://threejs.org/). The Sakura Garden study and [GLSL Studies](https://github.com/gokayfem/glsl-studies) inspired the water, foliage and atmospheric effects. See the [GLSL Studies license](licenses/glsl-studies-MIT.txt) and [Three.js license](licenses/three-MIT.txt).
