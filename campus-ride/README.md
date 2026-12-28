# 校园过山车与步行导览

[七处景点](https://etherealnymph.github.io/web-projects/portal/sights.html) · [画境漫游](../virworld/paintings.html) · [总入口](https://etherealnymph.github.io/web-projects/index.html) · [实景核对方法](../.agents/skills/campus-scout/SKILL.md)

用支持 WebGL 2 的浏览器双击各校的 `index.html` 即可游览。请保留校园目录与同级的 `campus-ride`，无需安装客户端。运行时不下载地块或视频。外部资料和手动检查更新需要联网。

| 目的地 | 停靠点 | 虚拟轨道 | 1× 每圈约 | 地标 |
| --- | ---: | ---: | ---: | --- |
| [电子科技大学 · 清水河校区](../uestc-campus/index.html) | 26 | 8.62 km | 05:13 | [沿途入口与资料](../uestc-campus/README.md) |
| [珠海市第一中学 · 梅华西路校本部](../zhuhai-no1/index.html) | 14 | 2.61 km | 02:33 | [沿途入口与资料](../zhuhai-no1/README.md) |
| [华中科技大学 · 主校区](../hust-coaster/index.html) | 17 | 7.34 km | 03:55 | [沿途入口与资料](../hust-coaster/README.md) |

## 乘车和下车

1. 选择上车，用 **空格** 或开始按钮发车。再按一次暂停。速度面板可选 **0.25–2 倍随坡变速** 或 **5–160 km/h 目标时速**。按 + / − 微调。开启弯道缓速时，急转弯前会临时降速。左右方向键跳转五秒。
2. 默认一直循环，**N** 切换到单圈。在循环模式下，经过起点后圈数加一，镜头沿相同方向继续前进。**X** 结束并返回封面。
3. 按 **G** 预约前方最近的可停车站，按钮会显示站名和剩余距离。到站前逐渐减速，停稳约半秒后自动下车。再次按 G 可以取消预约。离站点过近、来不及平稳刹车时，会预约下一处。接近圈末时，起点同样要留出制动距离。预约到下一圈后若在跨圈前切成单圈，改在终点下车。暂停在站点可直接下车。
4. **Shift + G** 或速度面板的“就地下车”会在附近寻找安全落点。步行时按 G 回到列车。乘车时可拖动环顾、双指或滚轮变焦，按 **R** 回正。常规视角保持地平线水平，速度面板可另选电影运镜。
5. 点天气图标或按 **Y** 切换晴朗、多云、晨雾、小雨、飘雪、晚霞、星夜。雨雪会随视角移动，屋盖挡住降水。天气与照明是场景模拟。

## 走进校园

| 场合 | 操作 |
| --- | --- |
| 步行 | WASD 或左摇杆移动，Shift 快走，拖动转向。围墙和建筑阻止穿行，从开口进出。 |
| 地图 | M 打开地图。选择地标或地面，点“指路”查看路径。点方向提示可转向下一处路标。也可以直接到访、从附近乘车或用无人机观察。 |
| 室内 | 找到有门图标的教学楼，按 I 进出。E 就座和起身，K 开关灯，L 换板书。进阅览室坐下，点书页或按 L 翻页，M 查看相关地标。 |
| 空中 | 在室外或列车上按 U 放飞，WASD 平移，E / Q 升降，Shift 加速，T 俯视，O 环绕。移动或拖动可恢复手动飞行。U 返航，G 在附近可走的地面降落。 |
| 留影 | P 保存 JPEG，可选原始尺寸、长边 1920 或 3840 像素，尺寸受显卡上限和总像素数约束。Z 隐藏或恢复界面，B 配乐，F 全屏，? 帮助。 |

**可以直接打开的位置**　[北部宿舍区步行](../uestc-campus/index.html?mode=walk&stop=17) · [西南角乘车](../uestc-campus/index.html?mode=ride&t=267&play=1) · [环绕图书馆](../uestc-campus/index.html?mode=air&stop=12&orbit=1) · [尚德楼教室](../zhuhai-no1/index.html?mode=inside&room=尚德楼) · [东九楼](../hust-coaster/index.html?mode=inside&stop=11)

校园链接里的 `stop` 从 0 开始，表示各校 `site.js` 的地标序号。从链接直接步行或进楼时，列车会停在同一站等你。乘车用 `t` 指定原速时间轴的秒数。用 `weather=0` 至 `weather=6` 指定上表顺序的天气，如[晚霞下看学知苑](../uestc-campus/index.html?mode=air&stop=17&weather=5&orbit=1)。只有明确传入 `play=1` 的车票链接会直接发车。

## 场景与资料

清水河与珠海一中按校方资料、地图、卫星影像及实拍交叉核对，具体证据和偏差见[清水河](../uestc-campus/SOURCES.md)与[珠海一中](../zhuhai-no1/SOURCES.md)。地标、教学空间、植被和围墙均有建模近似。华科版沿用[原作](https://github.com/WangXizhe-dev/HUST-Campus-Coaster)的主体几何和前段线路，重建网页材质，增加返程段。其步行范围集中于轨道约 186 米内，围栏只覆盖南侧一段，详见[华科说明](../hust-coaster/README.md)。全部轨道与无人机均为虚拟体验，不能用于现实导航或飞行。

### 程序结构

- [journey.js](journey.js) 管理乘车、下车、步行、室内及无人机间的切换。[carriage.js](carriage.js) 处理时间与路程，结合前方转角控制车速。[service.js](service.js) 管理跨圈、预约、制动和停车，四幅画也使用这份逻辑。
- [renderer.js](renderer.js)、[geometry.js](geometry.js)、[grove.js](grove.js) 和 [life.js](life.js) 负责渲染、几何、植被和动态景物。[weather.js](weather.js) 提供天气与降水。[Three.js](three.min.js) 依照 [MIT](THREE-LICENSE.txt) 随附。
- [map.js](map.js)、[guide.js](guide.js)、[perimeter.js](perimeter.js)、[flight.js](flight.js)、[indoors.js](indoors.js) 分别服务于地图、指路、围墙、飞行和教学楼。各校的站名、步行落脚点和朝向集中在各自 `site.js`。
- [autumn-line.mp3](autumn-line.mp3) 为本项目用 Sound 生成的原创器乐，播放由用户控制。保留可交互场景、轻量封面和导出脚本，仓库中不附校园成片。

### 复现和检查

从仓库根目录运行。开发工具使用 Python、NumPy、SciPy、Shapely 2、Playwright Chromium 与 Node.js。仅玩游戏无需这些工具。地图转换和轨道生成会写入对应校园的 `assets` 目录。先按各校资料中的范围准备 OSM XML 及 Mapzen Skadi 高程文件。

```powershell
python -B uestc-campus/tools/plan.py qingshuihe.osm
python -B zhuhai-no1/tools/plan.py zhuhai.osm
python -B campus-ride/tools/relief.py N22E113.hgt.gz N30E103.hgt.gz
python -B uestc-campus/tools/ride.py
python -B zhuhai-no1/tools/ride.py
```

返程控制点在各校 `tools/return.json` 中，依次为局部 X、Z、轨高和速度。[circuit.py](tools/circuit.py) 将返程曲线与前段拼接，并重采样时间、位置和朝向。更换路线后同步核对站点、时长和碰撞边界。华科几何层的生成方法见[单独说明](../hust-coaster/README.md#重建网页资产)。

```powershell
python -B campus-ride/tests/browser.py
python -B campus-ride/tests/entries.py
python -B campus-ride/tests/weather.py
python -B campus-ride/tests/circuits.py
python -B campus-ride/tests/clearance.py
python -B campus-ride/tests/journey.py
python -B portal/tests/sights.py --guides
python -B portal/tests/sights.py --mobile
```

[景点直达测试](https://github.com/Etherealnymph/web-projects/blob/main/portal/tests/sights.py) 从真实的本地卡片读取入口。`--guides` 同时遍历校区和画卷的逐站链接，`--mobile` 使用手机触屏视窗。

[浏览器测试](tests/browser.py) 和 [直达测试](tests/entries.py) 覆盖键鼠、触屏、教室、阅览室、拍照与模式切换。[天气测试](tests/weather.py) 包含小屏横竖屏。[线路测试](tests/circuits.py) 覆盖 57 个站点、5 档速度与 3 种镜头设置，共 855 次停车模拟。另测 90 组在圈末约 1 米处预约、保持循环或改为单圈的情况。[通行测试](tests/clearance.py) 检查轨道净空、步行、墙体碰撞与无人机环绕。[全程测试](tests/journey.py) 使用浏览器的真实动画帧，对单圈各段检查时间推进、水平视野与镜头变化。

| 本机 1440 × 900 原速实测 | 渲染帧数 | 平均帧率 | 95% 帧间隔不超过 | 最长帧间隔 |
| --- | ---: | ---: | ---: | ---: |
| 清水河 | 50,489 | 161.2 fps | 7.3 ms | 18.3 ms |
| 珠海一中 | 25,169 | 165.0 fps | 6.2 ms | 9.9 ms |
| 华科 | 37,967 | 161.8 fps | 7.2 ms | 13.9 ms |

该组数据来自本机 RTX 5060 Laptop 的 Chromium 测试，反映实际渲染阶段。显示器刷新率、后台负载、分辨率和手机散热都会影响帧率。

可选的[离线渲染脚本](tools/render.py) 需要 FFmpeg 或 imageio-ffmpeg。支持清水河与珠海一中。默认渲染 2560 × 1440、30 fps，配乐按原速循环。`--preview` 生成 768 × 432、10 fps 样片，`--start` 和 `--seconds` 可限制片段。

```powershell
python -B campus-ride/tools/render.py uestc-campus "$env:TEMP\campus-preview.mp4" --preview --start 225 --seconds 3
```
