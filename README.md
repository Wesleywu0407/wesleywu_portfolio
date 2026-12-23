# Wesley Wu, portfolio

One page made of a single soft, inflatable material, and three quiet pages to
read. React and Vite, with the material written by hand in WebGL2. No other
dependencies.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

A push to `main` publishes to Vercel and to GitHub Pages.

## Where things are

| To change | Open |
| --- | --- |
| The words on the home page | `src/home.js` |
| Projects, jobs, awards, skills, email | `src/data.js` |
| The colour of each project | `src/tones.js`, and `TONES` in `src/soft/homeScenes.js` for the home page |
| Type and spacing | `src/site.css` |
| Pictures and clips | `public/work/<project>/` |
| The picture shown when the link is shared | `public/og.jpg` |

## How the soft page works (`src/soft`)

1. `field.js` takes any flat black drawing and inflates it. It measures how far
   every point is from the outline, then solves for the shape a stretched skin
   would take between those edges. This runs in a worker.
2. `stage.js` holds the canvas. A small membrane simulation carries dents,
   pulls and ripples, and scrolling melts one scene into the next.
3. `shader.js` turns height into light.
4. `homeScenes.js` decides where everything goes in any window, `letters.js`
   sets the balloon lettering, and `fingers.js` reads mouse, pen and touch.

It draws fewer pixels on a machine that cannot keep up, stands still for
readers who ask for less motion, and becomes an ordinary page without WebGL2.
All text is real HTML on top of the canvas.
