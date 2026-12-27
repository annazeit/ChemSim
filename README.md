# ChemSim
simple chemical molecule simulation

## Run the app

In this folder, run:

```bash
python -m http.server
```

Then open http://localhost:8000 in a browser. (On some computers the command is
`python3` instead of `python`.) You need an internet connection, because the page
downloads Three.js.

Double-clicking `index.html` no longer works. The code is now split into
JavaScript modules, and browsers refuse to load modules from a page opened
straight from a folder (`file://`). They only load them from a web server.

## Run the tests

You need Node.js, but there is nothing to install:

```bash
npm test
```

## What each file does

| File | Job |
|---|---|
| `index.html` | Page layout and the Three.js import map |
| `style.css` | All the styling |
| `package.json` | Turns on modules in Node and sets up `npm test` |
| `js/main.js` | Starts everything and connects the page to the 3D model |
| `js/page.js` | Text box, results and electronegativity scale |
| `js/chemistry/data.js` | Elements, shapes, known molecules, exception lists and messages |
| `js/chemistry/formula.js` | Subscripts and counting atoms |
| `js/chemistry/rules.js` | Bond type, giant structures, polarity and forces |
| `js/chemistry/analyse.js` | Uses the rules to work out the answer |
| `js/model/geometry.js` | Vector tools, atom positions, lone pair directions, arc points and starting views |
| `js/model/scene.js` | Scene, camera, renderer, controls, resizing and rendering |
| `js/model/parts.js` | Balls, sticks and lone pair lobes |
| `js/model/angle.js` | Bond angle arc and its label |
| `js/model/draw.js` | Draws a whole molecule and runs the two switches |
| `tests/chemistry.test.js` | Tests for shapes, messages, polarity and forces |
| `tests/geometry.test.js` | Tests for arcs, starting views and lone pair directions |
