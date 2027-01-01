<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-assets/zhuhai-no1/"><img src="../../campus-ride/mark.svg" alt="Zhuhai No. 1 High School · Route and scene" width="96"></a>
</p>

<h1 align="center">Zhuhai No. 1 High School · Route and scene</h1>

<p align="center">
  <strong>Walking, aerial views, the ride and storey cutaways use the same school geometry.</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../../.github/readme/cn-off.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../../.github/readme/en-on.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-assets/zhuhai-no1/"><img src="../../.github/readme/open-en.svg" alt="Open website"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets"><img src="https://img.shields.io/github/stars/Etherealnymph/web-assets?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-assets/zhuhai-no1/"><img src="https://img.shields.io/badge/Type-Web-067998" alt="Web"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-See%20notes-8653a4" alt="See notes"></a>
</p>

<div align="center">

[Parent · Zhuhai No. 1 High School](../README_en.md) &nbsp;·&nbsp; [Site index](../../README_EN.md) &nbsp;·&nbsp; [Home](https://etherealnymph.github.io/web-projects/) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

## Open the campus

Open [index.html](../index.html) one directory above. JavaScript data blocks allow the browser to load the campus directly from disk.

| File | Contents |
| --- | --- |
| [campus.js](campus.js) | Geometry, materials, instance transforms and detail ranges. Nearby surfaces use the full mesh. |
| [finishes.js](finishes.js) | The 99 images used by [finishing.js](../finishing.js). |
| [walking.js](walking.js) | Layered elevations, connected regions and a mask for finding unobstructed landing positions. |
| [ride.js](ride.js) | Positions, orientation, speed and distance along the 14-stop loop at 24 Hz. |
| [supports.js](supports.js) | Track indices and base elevations for 118 supports, tied to this mesh and route. |
| [district.js](district.js) | The 341 exterior footprints, streets and parcels use the original neighbourhood height rules. © OpenStreetMap contributors, ODbL 1.0. |
| [relief.js](relief.js) | Distant terrain from Mapzen Skadi. SRTM data courtesy of the U.S. Geological Survey. |
| [plan.js](plan.js) | Preliminary building checks for the track builder. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). |
| [cover.jpg](cover.jpg) · [visit.jpg](visit.jpg) | The cover and eight in-game views rendered by a browser. |

Keep the model, materials, walking data and [directory](../outline.js) together. The browser needs no source archive, raw GLB or test captures. See [rebuild instructions](../tools/README_en.md), the [floor index](../FLOORS.md) and [sources](../SOURCES.md).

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
