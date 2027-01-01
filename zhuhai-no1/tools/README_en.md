<a name="top"></a>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets/tree/main/zhuhai-no1/tools"><img src="../../campus-ride/mark.svg" alt="Zhuhai No. 1 High School · Project tools" width="96"></a>
</p>

<h1 align="center">Zhuhai No. 1 · Build and verification</h1>

<p align="center">
  <strong>Rebuild the supplied school and test its geometry, walking routes and browser views.</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../../.github/readme/cn-off.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../../.github/readme/en-on.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets/tree/main/zhuhai-no1/tools"><img src="../../.github/readme/source-en.svg" alt="View files"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets"><img src="https://img.shields.io/github/stars/Etherealnymph/web-assets?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-assets/tree/main/zhuhai-no1/tools"><img src="https://img.shields.io/badge/Type-Development%20tools-067998" alt="Development tools"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-See%20notes-8653a4" alt="See notes"></a>
</p>

<div align="center">

[Parent · Zhuhai No. 1 High School](../README_en.md) &nbsp;·&nbsp; [Site index](../../README_EN.md) &nbsp;·&nbsp; [Home](https://etherealnymph.github.io/web-projects/) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

## Rebuild from the supplied model

Run the commands from `web-assets/zhuhai-no1`. The tour already contains its runtime assets. The example builds a separate copy in a new temporary directory.

The build was tested on Windows with Python 3.13 and Node.js 24. See [requirements.txt](revision/requirements.txt). [rebuild.py](revision/rebuild.py) reads the designated GLB inside the Blender V2.1 archive in `zh1z.zip`, or the identical GLB supplied directly. It checks the source hash because the edits depend on that file's mesh indices. Lettering uses local `simkai.ttf`, `timesbd.ttf` and `simhei.ttf` fonts. Set `CAMPUS_SCRIPT`, `CAMPUS_SERIF` and `CAMPUS_FONT` for alternate local paths. Font changes can affect the mesh and digest.

```powershell
$work = Join-Path $env:TEMP ("zh1z-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $work | Out-Null
$src = Join-Path $env:USERPROFILE 'Downloads\zh1z.zip'
$glb = Join-Path $work 'school.glb'
$out = Join-Path $work 'assets'
python -m pip install -r tools/revision/requirements.txt
python -B tools/revision/rebuild.py $src $glb
node tools/pack.mjs $glb "--out=$out"
node tests/model.mjs $glb $out
node tools/supports.mjs $glb assets/ride.js "$out/supports.js"
node tools/clearance.mjs $glb assets/ride.js "$out/supports.js"
Get-FileHash -Algorithm SHA256 -LiteralPath $glb
```

[pack.mjs](pack.mjs) writes geometry and materials. [ground.mjs](ground.mjs) samples stacked surfaces. [links.mjs](links.mjs) connects regions and identifies obstructions near landing positions. [model.mjs](../tests/model.mjs) compares winding, faces, textures, transforms and normals against the rebuilt GLB. It cannot establish identity with the online edition.

Keep [campus.js](../assets/campus.js), [finishes.js](../assets/finishes.js), [walking.js](../assets/walking.js) and [supports.js](../assets/supports.js) together. Check the GLB hash against `revision` in [outline.js](../outline.js). If it differs, review source changes and fonts, then recheck the room, door, stair and section data before replacing a set.

## Verify the local tour

The first four commands use Node. Browser tests use Python Playwright and Chromium. Install them with `python -m pip install playwright Pillow` and `python -m playwright install chromium` in the development environment.

```powershell
$log = Join-Path $env:TEMP 'zh1z-traversal.json'
node tests/traverse.cjs --all "--report=$log"
node tests/report.cjs $log
node tests/guide.cjs --both --passages
node tests/exit.cjs --all
python -B tests/approaches.py
python -B tests/approaches.py --touch
python -B tests/anchors.py
python -B tests/views.py
python -B ../campus-ride/tests/clearance.py zhuhai-no1
python -B ../campus-ride/tests/browser.py zhuhai-no1
python -B ../campus-ride/tests/journey.py zhuhai-no1
```

- [traverse.cjs](../tests/traverse.cjs) exercises doors, stairs, bridges and corridors in both directions. The full pass also walks from the south gate to each room door. [report.cjs](../tests/report.cjs) verifies [FLOORS.md](../FLOORS.md) and writes it with `--write`.
- [guide.cjs](../tests/guide.cjs) replays stairs at three time steps. With `--passages` it also follows all 491 passages in both directions, for a combined 4,020 runs. [exit.cjs](../tests/exit.cjs) leaves each destination on foot. [anchors.py](../tests/anchors.py) checks viewpoints, seating, bunks, the floor selector and passage controls on desktop and touch screens. [views.py](../tests/views.py) renders each section and opens every floor link. Both browser tests accept `--photos DIR`.
- With the matching public [room](https://github.com/revalue-o/zh1z-campus/blob/main/src/rooms.json) and [route](https://github.com/revalue-o/zh1z-campus/blob/main/src/routes.json) files, run `node tests/survey.cjs /path/to/rooms.json /path/to/routes.json` for the independent coordinate checks. See [sources](../SOURCES.md).
- Install SciPy and run `python -B tools/ride.py` to rebuild `assets/ride.js` from [ride.py](ride.py) and [return.json](return.json). After changing the track or mesh, rebuild [supports.js](../assets/supports.js) with [supports.mjs](supports.mjs). Run [clearance.mjs](clearance.mjs) to check the camera, running surfaces, ties and columns. The test excludes intentional footing contact and does not assess real structural safety.
- [approaches.py](../tests/approaches.py) replays all 36 entrance paths, crosses the arch in both directions, climbs to the sports hall from the library, and checks the two wings and track visibility with browser controls.
- The district uses the original full OSM plan. Use [plan.py](plan.py) to write a complete plan to a temporary directory, then run `python -B tools/district.py "$work/plan.js"`. This clips the school and the two parking aprons. The packaged `assets/plan.js` holds only the in-school footprints for preliminary clearance checks.
- `python -B tools/posters.py --out "$work" --tile "$work/home.webp"` renders the cover, eight-view preview and home thumbnail. Keep the source archive, GLB files, reports and trial pictures outside the published directory.

<a name="stars"></a>

## ⭐ Star history & acknowledgements

If this project helped you, [⭐ Star web-assets on GitHub](https://github.com/Etherealnymph/web-assets).

The chart and portraits below cover the main web-projects repository. [This repository’s history](https://www.star-history.com/#Etherealnymph/web-assets&Date) · [Local contributors](https://github.com/Etherealnymph/web-assets/graphs/contributors)

<p align="center">
  <a href="https://www.star-history.com/#Etherealnymph/web-projects&amp;Date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date&amp;theme=dark">
      <img src="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date" width="660" alt="Star history of the main repository">
    </picture>
  </a>
</p>

### Thanks to the contributors

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/graphs/contributors"><img src="https://contrib.rocks/image?repo=Etherealnymph/web-projects" alt="Guanlan contributors"></a>
</p>

[Contributors](https://github.com/Etherealnymph/web-projects/graphs/contributors) · [Report an issue](https://github.com/Etherealnymph/web-assets/issues) · [Maintainer](https://github.com/Etherealnymph)

<a name="license"></a>

## 📄 License

This directory has no blanket open-source license. Check individual file notices and ask the author before reusing material without stated terms.

[↑ Back to top](#top)
