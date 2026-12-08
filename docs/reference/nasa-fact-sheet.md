# Physical data sources (fetched 2026-12-08)

The body catalogue (`src/data/bodies.ts`) takes its figures from these pages:

| Data | Source |
| --- | --- |
| Planet mass, diameter, rotation, day length, orbital period, moons, mean temperature, obliquity | NASA NSSDCA Planetary Fact Sheet (metric), https://nssdc.gsfc.nasa.gov/planetary/factsheet/ (last updated 13 Nov 2026) |
| Sun mass, radius, sidereal rotation (609.12 h), obliquity (7.25°), effective temperature (5772 K) | NASA Sun Fact Sheet, https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html |
| Moon sidereal period (27.3217 d) | NASA Moon Fact Sheet, https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html |
| Moon mean elements (a, e, ω, M, i, Ω, apsidal and nodal periods) | JPL Planetary Satellite Mean Elements, https://ssd.jpl.nasa.gov/sats/elem/ (row "Moon", ecliptic, epoch J2000) |
| Saturn ring edges (C inner 1.239, B 1.526–1.950, A 2.030–2.270, Encke gap 2.214 equatorial radii) | NASA Saturnian Rings Fact Sheet, https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html |
| Planet orbital elements (1800–2050) | JPL Approximate Positions of the Planets, Table 1, https://ssd.jpl.nasa.gov/planets/approx_pos.html (copy: `jpl-approx-pos-table1.txt`) |
| Test fixtures | JPL Horizons API, https://ssd.jpl.nasa.gov/api/horizons.api (queries in `src/ephemeris/__fixtures__/horizons.ts`) |

Planet mean radii (e.g. Earth 6,371 km) are the volumetric mean radii; the
diameters shown in the info panel are the fact sheet's equatorial diameters.
