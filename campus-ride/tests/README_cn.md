<a name="top"></a>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets/tree/main/campus-ride/tests"><img src="../mark.svg" alt="Campus Field Guide · 验证与回归" width="96"></a>
</p>

<h1 align="center">Campus Field Guide · 验证与回归</h1>

<p align="center">
  <strong>按文件名查找界面、交互或数据验证用例，结合所属工程的运行说明查看测试前提。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets/tree/main/campus-ride/tests"><img src="../../.github/readme/source-cn.svg" alt="查阅资料"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets"><img src="https://img.shields.io/github/stars/Etherealnymph/web-assets?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-assets/tree/main/campus-ride/tests"><img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-%E6%B5%8B%E8%AF%95%E4%B8%8E%E9%AA%8C%E8%AF%81-067998" alt="测试与验证"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[上级 · 校园取景与步行导览](../README_cn.md) &nbsp;·&nbsp; [站内目录](../../README_CN.md) &nbsp;·&nbsp; [观澜首页](https://etherealnymph.github.io/web-projects/) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

[查看目录](https://github.com/Etherealnymph/web-assets/tree/main/campus-ride/tests)

## 复查步行与航拍

从本目录运行。需要 Python、Playwright 和 Chromium。默认不保存截图。

```powershell
python -B pool.py --campus uestc-shahe
node ../../zhuhai-no1/tests/traverse.cjs --all
node ../../zhuhai-no1/tests/guide.cjs --both --passages
python -B ../../zhuhai-no1/tests/anchors.py
python -B ../../zhuhai-no1/tests/views.py
python -B grounds.py --campus zhuhai-no1 --trail courts
python -B flyovers.py --campus zhuhai-no1 --full
```

[珠海一中逐层清单](../../zhuhai-no1/FLOORS.md)覆盖 29 栋建筑、121 个楼层、52 组楼梯、491 段过道和 15 组连廊。模型采用独立的多层通行表。完整的坐标、双向引路、实际浏览器落点和场景检查见[本校验证说明](../../zhuhai-no1/tools/README_cn.md)。

[grounds.py](grounds.py) 可用 `--trail grounds`、`courts`、`life` 或 `rooms` 分别走完四条回路。未指定校区时沿用沙河、紫金港、玉泉三校区。

`python -B flyovers.py --camera DIR --atlas FILE.webp` 会用游戏的 P 键拍完三校区 60 个机位，并用 Pillow 按巡航顺序拼成一张 WebP 图。请先在临时目录检查结果，再替换 [flights.webp](../flights.webp)。珠海一中的 24 个机位在本校单独巡航。

<details>
<summary>工程文件 · 36</summary>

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

## ⭐ Star 趋势与认可

如果这个项目对你有用，欢迎[⭐ 给 web-assets 点 Star](https://github.com/Etherealnymph/web-assets)。

下图和头像来自主站 web-projects，统计范围为整个仓库。 [本仓库趋势](https://www.star-history.com/#Etherealnymph/web-assets&Date) · [本仓库贡献者](https://github.com/Etherealnymph/web-assets/graphs/contributors)

<p align="center">
  <a href="https://www.star-history.com/#Etherealnymph/web-projects&amp;Date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date&amp;theme=dark">
      <img src="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date" width="660" alt="主站仓库 Star 历史">
    </picture>
  </a>
</p>

### 感谢贡献者

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/graphs/contributors"><img src="https://contrib.rocks/image?repo=Etherealnymph/web-projects" alt="观澜主站贡献者"></a>
</p>

[贡献记录](https://github.com/Etherealnymph/web-projects/graphs/contributors) · [提交反馈](https://github.com/Etherealnymph/web-assets/issues) · [项目维护者](https://github.com/Etherealnymph)

<a name="license"></a>

## 📄 许可证

本目录未声明统一的开源许可证。复用前请核对各文件的授权，未注明的部分请先联系作者。

[↑ 回到顶部](#top)
