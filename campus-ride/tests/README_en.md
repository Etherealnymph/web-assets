<a name="top"></a>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets/tree/main/campus-ride/tests"><img src="../mark.svg" alt="Campus Field Guide · Checks and regressions" width="96"></a>
</p>

<h1 align="center">Campus Field Guide · Checks and regressions</h1>

<p align="center">
  <strong>Use the file list to locate interface, interaction and data checks. The parent guide describes the required environment.</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../../.github/readme/cn-off.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../../.github/readme/en-on.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets/tree/main/campus-ride/tests"><img src="../../.github/readme/source-en.svg" alt="View files"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets"><img src="https://img.shields.io/github/stars/Etherealnymph/web-assets?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-assets/tree/main/campus-ride/tests"><img src="https://img.shields.io/badge/Type-Testing%20and%20verification-067998" alt="Testing and verification"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-See%20notes-8653a4" alt="See notes"></a>
</p>

<div align="center">

[Parent · Campus Field Guide](../README_en.md) &nbsp;·&nbsp; [Site index](../../README_EN.md) &nbsp;·&nbsp; [Home](https://etherealnymph.github.io/web-projects/) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

[Source folder](https://github.com/Etherealnymph/web-assets/tree/main/campus-ride/tests)

## Checking walks and flights

Run these commands in this directory with Python, Playwright and Chromium. Screenshots are optional.

```powershell
python -B pool.py --campus uestc-shahe
node ../../zhuhai-no1/tests/traverse.cjs --all
node ../../zhuhai-no1/tests/guide.cjs --both --passages
python -B ../../zhuhai-no1/tests/anchors.py
python -B ../../zhuhai-no1/tests/views.py
python -B grounds.py --campus zhuhai-no1 --trail courts
python -B flyovers.py --campus zhuhai-no1 --full
```

The [Zhuhai floor list](../../zhuhai-no1/FLOORS.md) covers 29 buildings, 121 levels, 52 staircases, 491 passages and 15 groups of connecting walkways. For coordinate comparisons, stair replays, departures and browser checks see the [school build guide](../../zhuhai-no1/tools/README_en.md).

For the four Zhuhai walks, pass `grounds`, `courts`, `life` or `rooms` to [grounds.py](grounds.py) with `--trail`. The default campuses are Shahe, Zijingang and Yuquan.

`python -B flyovers.py --camera DIR --atlas FILE.webp` uses the in-game P key and Pillow to pack the 60 university views in flight order. Review the output in a temporary folder before replacing [flights.webp](../flights.webp). Zhuhai has a separate 24-stop flight.

<details>
<summary>Project files · 36</summary>

- [agri.py](agri.py)
- [browser.py](browser.py)
- [bunks.py](bunks.py)
- [circuits.py](circuits.py)
- [clearance.js](clearance.js)
- [clearance.py](clearance.py)
- [connections.py](connections.py)
- [courts.py](courts.py)
- [dining.py](dining.py)
- [directory.py](directory.py)
- [entries.py](entries.py)
- [flyovers.py](flyovers.py)
- [foothill.py](foothill.py)
- [forecourts.py](forecourts.py)
- [frames.py](frames.py)
- [grounds.py](grounds.py)
- [interiors.py](interiors.py)
- [itinerary.py](itinerary.py)
- [journey.py](journey.py)
- [lake.py](lake.py)
- [lectures.py](lectures.py)
- [traverse.cjs](../../zhuhai-no1/tests/traverse.cjs)
- [guide.cjs](../../zhuhai-no1/tests/guide.cjs)
- [exit.cjs](../../zhuhai-no1/tests/exit.cjs)
- [views.py](../../zhuhai-no1/tests/views.py)
- [anchors.py](../../zhuhai-no1/tests/anchors.py)
- [passage.py](passage.py)
- [patrol.py](patrol.py)
- [pool.py](pool.py)
- [ramble.py](ramble.py)
- [rare.py](rare.py)
- [residences.py](residences.py)
- [seasons.py](seasons.py)
- [stacks.py](stacks.py)
- [tours.py](tours.py)
- [trails.py](trails.py)
- [updates.py](updates.py)
- [weather.py](weather.py)
- [weixue.py](weixue.py)
- [wings.py](wings.py)

</details>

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
