# Atmos Weather Console

A full-featured weather app dressed in three film-inspired FUI skins, switchable live:

- **Ops**: LCARS-style pastel blocks and elbows on black
- **Targeting**: amber vector displays in the spirit of the Battle of Yavin
- **Mainframe**: green phosphor CRT terminal in the spirit of the Nostromo

**Live app:** https://hal54.github.io/atmos-weather/
On iPhone, open it in Safari and choose Share → Add to Home Screen to run it full-screen like an app.

## Features

- Animated wind-particle map with 7 layers (temperature, wind, gusts, precipitation, clouds, pressure, humidity), 48-hour scrubber and playback, three zoom levels, tap-anywhere readouts and "Forecast here"
- 8 selectable forecast models (ECMWF, GFS, ICON, GEM, JMA, UKMO, Météo-France, best match) plus a model-agreement chart
- 15-minute precipitation nowcast, 48-hour meteogram, 14-day outlook
- Sensor tiles: wind and Beaufort force, humidity and dew point, pressure trend, UV, visibility, cloud layers, sun, moon, air quality and pollen, CAPE and freezing level, marine conditions on the coast
- US National Weather Service alerts, saved locations, imperial/metric units, optional interface sounds

## Project layout

- `index.html`: the complete app (single self-contained file)
- `source/src.html`: app source with data placeholders
- `source/build.js`: injects map data and writes `index.html` (`node build.js`)
- `source/geo.js`: regenerates `geo.json` and `cities.txt` from Natural Earth and GeoNames packages (`npm install && node geo.js`)

## Data and credits

Weather, air quality and marine data from [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0), using models from ECMWF, NOAA, DWD, CMC, JMA, the UK Met Office and Météo-France. US alerts from the National Weather Service. Coastlines and borders from Natural Earth via world-atlas and us-atlas. City list from GeoNames via all-the-cities.

Open-Meteo's free API is for non-commercial use; a commercial release needs an Open-Meteo API subscription or another provider.

The interface styles are fan homages for personal, non-commercial testing. LCARS, Star Trek, Star Wars and Alien are trademarks of their respective owners; this project is not affiliated with or endorsed by them.
