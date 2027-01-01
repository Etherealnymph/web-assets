<a name="top"></a>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets/tree/main/zhuhai-no1/tools"><img src="../../campus-ride/mark.svg" alt="Zhuhai No. 1 High School · 工程工具" width="96"></a>
</p>

<h1 align="center">珠海一中 · 重建和验证</h1>

<p align="center">
  <strong>用原包重建校园，检查三角面、楼梯、走廊和浏览器落点。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets/tree/main/zhuhai-no1/tools"><img src="../../.github/readme/source-cn.svg" alt="查阅资料"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets"><img src="https://img.shields.io/github/stars/Etherealnymph/web-assets?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-assets/tree/main/zhuhai-no1/tools"><img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-%E5%BC%80%E5%8F%91%E4%B8%8E%E6%9E%84%E5%BB%BA%E5%B7%A5%E5%85%B7-067998" alt="开发与构建工具"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[上级 · 凤凰山下 · 珠海一中](../README_cn.md) &nbsp;·&nbsp; [站内目录](../../README_CN.md) &nbsp;·&nbsp; [观澜首页](https://etherealnymph.github.io/web-projects/) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

## 从源模型重建

在 `web-assets/zhuhai-no1` 目录执行以下命令。游玩无需这些工具。示例把中间文件放在临时目录，不覆盖正在使用的网页。

- 本次使用 Windows、Python 3.13 和 Node.js 24。Python 包版本见 [requirements.txt](revision/requirements.txt)。Node 脚本使用内置模块和相邻目录中的 Three.js。
- [rebuild.py](revision/rebuild.py) 读取用户提供的 `zh1z.zip` 里 Blender V2.1 包中的 `campus.glb`，也能直接读取同一个 GLB。脚本校验原始文件摘要，仅读取指定数据项。楼体索引和改动坐标专用于这一版。
- 文字使用本机的 `simkai.ttf`、`timesbd.ttf`、`simhei.ttf`。可通过 `CAMPUS_SCRIPT`、`CAMPUS_SERIF` 和 `CAMPUS_FONT` 指向本机可用字库。替换字体可能改变网格和文件摘要。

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

[pack.mjs](pack.mjs) 打包模型与贴图。[ground.mjs](ground.mjs) 从三角面生成可重叠的楼层、坡道、台阶和墙体。[links.mjs](links.mjs) 连接相邻区域，并检查下车后头部附近的遮挡。[model.mjs](../tests/model.mjs) 对照重建后的 GLB 检查面、绕序、纹理、物件变换和法向。它不比较在线版模型。

正式资源是 [campus.js](../assets/campus.js)、[finishes.js](../assets/finishes.js)、[walking.js](../assets/walking.js) 和 [supports.js](../assets/supports.js)。新文件需成组使用。先核对 GLB 的 SHA-256 与 [outline.js](../outline.js) 里的 `revision`。若不同，检查源文件、字体和改动，复核房间、入口、楼梯和剖面后再更新目录和数据包。

## 复查当前网页

前四项只需要 Node.js。浏览器测试使用 Python Playwright 和 Chromium，可在开发环境运行 `python -m pip install playwright Pillow` 及 `python -m playwright install chromium`。默认不保存图片。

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

- [traverse.cjs](../tests/traverse.cjs) 使用实际步行表面，沿门内外、楼梯、连廊及走廊双向行走。`--all` 追加从南门到每一间房门的寻路。由 [report.cjs](../tests/report.cjs) 验证 [FLOORS.md](../FLOORS.md)，带 `--write` 时重建该清单。
- [guide.cjs](../tests/guide.cjs) 按三种帧间隔重放 358 条楼梯上下行路线。`--passages` 增加 491 段过道的正反向走查，合计 4,020 次。[exit.cjs](../tests/exit.cjs) 从 1,064 个普通定位点和 491 个过道入口分别步行出楼。[anchors.py](../tests/anchors.py) 检查指定取景点、座椅、床位、触屏选择器、七层楼的按钮布局和过道往返。[views.py](../tests/views.py) 逐层渲染剖面，按清单链接进入落点。后两项可加 `--photos` 和临时目录。
- 有配套的 [rooms.json](https://github.com/revalue-o/zh1z-campus/blob/main/src/rooms.json) 与 [routes.json](https://github.com/revalue-o/zh1z-campus/blob/main/src/routes.json) 时，运行 `node tests/survey.cjs 路径/rooms.json 路径/routes.json` 独立核对坐标、楼层和路线。对应版本见 [SOURCES.md](../SOURCES.md)。
- 用 SciPy 运行 `python -B tools/ride.py`，按 [控制点](ride.py) 和 [回程](return.json) 更新 `assets/ride.js`。每次改轨或重建模型后，用 [supports.mjs](supports.mjs) 重新选取支架位置，再用 [clearance.mjs](clearance.mjs) 检查视点、钢轨、横枕和柱身。检查避开柱脚与地面的预期接触部分，不能据此评估实际结构安全。
- [approaches.py](../tests/approaches.py) 逐个走过 36 个入口，模拟按键穿过双塔、从图书馆上体育馆石阶、沿路到达主楼两翼，检查各模式的轨道可见性。
- 校外街景沿用项目原有的完整 OSM 平面。要更新时，用 [plan.py](plan.py) 把完整平面写到临时目录，再执行 `python -B tools/district.py "$work/plan.js"`，自动排除校园和外伸停车区。随页面提供的 `assets/plan.js` 只包含供轨道初筛的校内轮廓。
- `python -B tools/posters.py --out "$work" --tile "$work/home.webp"` 生成实机封面、八图预览和 432 × 243 主页缩略图。原始 GLB、压缩包副本、通行报告和试拍图无需放入发布目录。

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
