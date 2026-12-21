# F-15E Strike Eagle

An interactive 3D showcase of the F-15E Strike Eagle: its airframe, performance and payload. Built with React, Three.js (React Three Fiber), GSAP and Tailwind CSS.

## Run it

```sh
npm install
npm run dev      # local dev server
npm run build    # type-check and build to dist/
npm run preview  # serve the build
```

## Deploy

Vercel detects this as a Vite project (build `npm run build`, output `dist`). No environment variables are needed.

## Credits and licence

Jet model: ["F-15E Strike Eagle - Fighter Jet - Free"](https://sketchfab.com/3d-models/f-15e-strike-eagle-fighter-jet-free-fff7d75490474e9b964d90cc031c8d01) by [bohmerang](https://sketchfab.com/bohmerang), licensed under [CC BY-NC-SA 4.0](http://creativecommons.org/licenses/by-nc-sa/4.0/). It was compressed for the web, and `public/models/f15e.glb` is shared under the same licence. Non-commercial use only.

Sources for the figures are listed in `src/data/sources.ts` and in the site footer.

An unofficial, educational project, not affiliated with or endorsed by the U.S. Air Force or the aircraft's manufacturers.
