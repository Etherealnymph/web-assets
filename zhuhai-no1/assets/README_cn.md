<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-assets/zhuhai-no1/"><img src="../../campus-ride/mark.svg" alt="凤凰山下 · 珠海一中 · 路线与场景" width="96"></a>
</p>

<h1 align="center">凤凰山下 · 珠海一中 · 路线与场景</h1>

<p align="center">
  <strong>行走、乘车、航拍和楼层剖面共用同一份校园几何。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-assets/zhuhai-no1/"><img src="../../.github/readme/open-cn.svg" alt="打开网站"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets"><img src="https://img.shields.io/github/stars/Etherealnymph/web-assets?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-assets/zhuhai-no1/"><img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-Web-067998" alt="Web"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[上级 · 凤凰山下 · 珠海一中](../README_cn.md) &nbsp;·&nbsp; [站内目录](../../README_CN.md) &nbsp;·&nbsp; [观澜首页](https://etherealnymph.github.io/web-projects/) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

## 打开校园

从上一级的 [index.html](../index.html) 进入。这里的 JS 是浏览器直接读取的数据包。电脑本地打开时无需启动服务器。

| 文件 | 内容 |
| --- | --- |
| [campus.js](campus.js) | 校园模型、材质表、物件变换和按距离选择的三角面范围。近距离保留完整网格。 |
| [finishes.js](finishes.js) | 99 张嵌入图片，供 [finishing.js](../finishing.js) 读取。 |
| [walking.js](walking.js) | 从模型表面计算的分层高度、可走区域连接及下车时的视野避让数据。 |
| [ride.js](ride.js) | 24 Hz 的 14 站闭合路径，包含坐标、朝向、速度和累计距离。 |
| [supports.js](supports.js) | 固定 118 个支架的轨道位置和基座高程。与模型和行车路径配套。 |
| [district.js](district.js) | 围墙外 341 个建筑轮廓、道路和地块，沿用旧版住宅层数规则。© OpenStreetMap contributors，ODbL 1.0。 |
| [relief.js](relief.js) | 远山高程，来自 Mapzen Skadi。SRTM data courtesy of the U.S. Geological Survey. |
| [plan.js](plan.js) | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。重建轨道时初筛建筑净距。 |
| [cover.jpg](cover.jpg) · [visit.jpg](visit.jpg) | 从实际浏览器中生成的封面和八处室内外视角。 |

模型、材质、通行数据和 [楼层目录](../outline.js) 需要使用同一版。原始压缩包、展开后的 GLB 和测试截图不随网页分发。参见[重建流程](../tools/README_cn.md)、[楼层直达](../FLOORS.md)和[来源说明](../SOURCES.md)。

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
