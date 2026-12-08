# Solar System 3D

Interactive 3D solar system with real Keplerian orbits tied to real dates (1800–2050).

Stack: Vite, React, TypeScript, React Three Fiber, drei, Tailwind v4, Zustand, Vitest.

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # ephemeris tests vs JPL Horizons
npm run build   # static site in dist/
```

- Orbital elements: JPL "Approximate Positions of the Planets", Table 1 (`docs/reference/`)
- Test fixtures: JPL Horizons (`src/ephemeris/__fixtures__/`)
- Textures: [Solar System Scope](https://www.solarsystemscope.com/textures/), CC BY 4.0 (`public/textures/CREDITS.md`)
- Work plan: `docs/tickets/`
