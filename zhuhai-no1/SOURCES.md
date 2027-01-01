# 珠海一中校园漫游的来源与差异

[打开校园](index.html) · [实机画面](assets/visit.jpg) · [逐层清单](FLOORS.md) · [重建和检查](tools/README_cn.md)

## 这次使用的三个版本

| 版本 | 用途 | 校园 GLB 的 SHA-256 |
| --- | --- | --- |
| 用户提供的 `zh1z.zip`，Blender V2.1 | 原始楼体、室内物件、校道和植被。与同包「直接打开体验版-1222.html」内的模型相同。 | `29745ccb16c05480a07e2985bb88fe756deecebe39d89c965afe9136008c5ef2` |
| [参考站](http://47.93.228.33/)及[作者地图清单](https://github.com/revalue-o/zh1z-campus/blob/main/assets/campus.map.json) | 核对时的 [V3.18.0 / Web V1.68 说明](https://github.com/revalue-o/zh1z-campus/blob/main/README.md)。本行摘要来自公开清单。 | `606a200b8b01e2d6c32593a03edcad44a33c27c5b39a2717f94c5eb074ccd350` |
| 本地漫游 2.1 | 在用户提供的模型上改建。浏览器加载本地打包数据，楼层目录与此版对应。 | `9133c29a7beab4fb8513c4fdee1ae06ffe64a64e5eb3a17ed6b5bc9349d0553e` |

原包还包含 1220 旧版。重建只读取 V2.1 的指定 GLB，未运行压缩包中的可执行文件。12 月 22 日版的房间目录只有 520 条。参考站的报告厅、教学楼、宿舍及道路后续有更新，不能用原包代替在线版的逐面比对。上表本地版的摘要和三角面检查只用来验证本地重建与浏览器解包是否一致。

## 对照方法

1. 对照[网页入口](http://47.93.228.33/)、[厚德楼②阶梯教室](http://47.93.228.33/#hd2Lecture)、[报告厅](http://47.93.228.33/#hallSeats)等第一人称视角、分层视图和鸟瞰。重点复查门、半层平台、教室分隔和跨楼路线。
2. 用作者的 [rooms.json](https://github.com/revalue-o/zh1z-campus/blob/main/src/rooms.json) 与 [routes.json](https://github.com/revalue-o/zh1z-campus/blob/main/src/routes.json) 逐项对照房间、楼梯轴线和通道。楼栋、地名、取景与版本信息参照 [site.json](https://github.com/revalue-o/zh1z-campus/blob/main/src/site.json)、[labels.json](https://github.com/revalue-o/zh1z-campus/blob/main/src/labels.json)、[公开视角](https://github.com/revalue-o/zh1z-campus/blob/main/src/viewer.js) 和 [楼栋分区说明](https://github.com/revalue-o/zh1z-campus/blob/main/maps/README.md)。上游主分支可能继续更新。
3. [坐标变换](tools/campus-input.mjs)把参考平面的东、北方向转换为本地 X、Z，楼面高程按米保留。用 [survey.cjs](tests/survey.cjs) 检查变换后的数据。549 个房间的中心和入口最大数值差分别约为 0.00153 米、0.00493 米。这个数值只反映两份坐标表的换算和舍入，不能推断真实建筑精度。
4. 对照 47 组公开楼梯的起止层、位置、踏步数、梯跑及 209 个楼层高度，检查连廊折线 207 个点、76 条楼内外廊轴线和宿舍内廊的 42 个点。本地另记棕榈园折返梯、艺体楼两部楼梯、剧场后厅折返梯和报告厅北门直梯，共 52 组。楼梯编号、落点和每层可走过道见 [FLOORS.md](FLOORS.md)。
5. [过道入口](passages.js)将公开轴线按实际楼层展开为 340 段走廊和 90 段宿舍内廊。又根据用户提供的模型及网页所见，在设施内选取 55 段通道、在报告厅选取 6 段路线。楼层图里的金线沿可走表面经过各个拐点。它们是游览路线，未在建筑上增加标牌或地面标线。
6. [通行测试](tests/traverse.cjs)从实际三角面提取的分层通行数据出发。[浏览器测试](tests/views.py)按直达地址进入各落点，检查实际所属楼层、相机位置、剖面和画面是否为空。自动检测不能判断每个物件的外观是否和参考站一致。

## 主要改建

| 地点 | 依据和本地处理 |
| --- | --- |
| [立德楼](index.html#lideCorner)、尚德楼和格致楼 | 按房间边界重新分隔教室、办公室和端头空间。补前后门、梯间窗、折返平台和楼上廊道。接合格致楼双塔南阶和门廊间的 27 厘米缝隙，北侧增加三级过渡踏步。尚德楼①首层单列 ID 机房和校团委办公室。 |
| [厚德楼②](index.html#hd2Lecture)与[三拱门](index.html#archTop) | 补斜排阶梯桌、讲台、侧门、储物间、茶水间、端头教室、上层回廊和五楼露台。 |
| [报告厅北门](index.html#hallNorth)和[东门](index.html#hallEast) | 按网页视角重排主席台、侧阶、座椅和两侧过道。由[北门直梯](index.html#pin=68/1/4)上到后廊，从两扇后门进入观众席。本地按 13 排、每排 20 席估算。旧链接 `#hallSouth` 进入北门。两座独立阶梯教室与报告厅分开。 |
| [梦想剧场](index.html#dreamStage)和[后厅](index.html#theaterRear) | 补池座、楼座、舞台、乐池、两个门厅和回转通道。模型池座 646 席、楼座 228 席。 |
| [笃行楼](index.html?mode=inside&room=笃行楼)、[博物馆](index.html#exhibit)与[艺体楼](index.html#artsHall) | 调整笃行楼 L 形房间、泳池、柱廊和校医室。重做博物馆首层展厅，去除旧版自拟陈设。艺体楼一楼分为训练、健身和乒乓球区。沿参考站[西侧楼梯](http://47.93.228.33/#artsStairs)逐层走到七层。二至六层都可见中央走廊和两侧门洞，五层进入过一间空室。[本地五层走廊](index.html#pin=36/5/c2)可从一端走到另一端。[顶楼球馆](index.html#badminton)沿木地板单排布置七片球场。 |
| [宿舍内院](index.html#quadstairs)、[至美楼](index.html#girlsCourt)和饭堂 | 补回转梯、门楼阳台、双翼宿舍连通路线、二饭堂外廊与平台。保留 ⑤、⑥ 两个入口。 |
| [南门](index.html#gateStone)、[网球场](index.html#tennisGate)及体育馆 | 按参考位置修正题字石、围栏、道路、平台高差、场地和北侧步道。题字采用本机构字，笔迹有差异。 |

## 实景交叉参考与保留范围

场景选取珠海市第一中学香洲区梅华西路 2180 号校本部，校区信息参见[珠海市政府学校介绍](https://www.zhuhai.gov.cn/zw/ggqsydw/jy/content/post_3444000.html)。[学校发布的平面图](https://zhdyzx.cn/?q=node%2F17995)、[校园文化](https://zhdyzx.cn/?q=node%2F16970)用于核对名称和校训。可结合[校门上空](https://www.720yun.com/t/40vkcl2mrpw?scene_id=59632474)、[教学楼前](https://www.720yun.com/t/40vkcl2mrpw?scene_id=59900901)、[高三庭院](https://www.720yun.com/t/40vkcl2mrpw?scene_id=60116152)、[北区航拍](https://www.720yun.com/t/40vkcl2mrpw?scene_id=59768649)、[观众席](https://www.720yun.com/t/40vkcl2mrpw?scene_id=61784354)复看整体关系。照片和航拍没有作为贴图打包。

- 本地版本追求参考校园的空间布局。29 栋按导览系统统计，121 个楼层含看台、屋面和塔楼。部分中空楼层只可进入梯间。艺体楼二至六层保留原包 75 个空室。参考站公开房间目录未逐间列出这些空室。走查能确认各层的走廊形态，无法核实全部隔墙、门位和校内门牌。本地座位数、床位和导览号仅用于模拟。
- 在线版现行 GLB 未参与此次构建。无法据此保证标牌字形、门窗、栏杆、植被、灯光和每张桌椅逐件相同。已移除旧版自行搭建的替代楼体和室内样板间。校外恢复本项目原有街景。周边住宅缺少层数记录时沿用原版估值，未调查室内。
- 本地版保留循环乘车、步行、天气、四季和无人机。双轨、横枕、支架和门廊过渡踏步为改善体验而设计。只有乘车时显示轨道。体育馆南侧上下两层铺地重叠，导览和下车取上层石阶与平台。参考站的联网角色、活动和球类规则不在校园模型里。学校没有参与本地版制作。页面不能作为现实通行、测绘或无人机飞行的依据。

## 署名与使用范围

- 原始素材来自用户提供的校园包。作者公开项目为 [revalue-o/zh1z-campus](https://github.com/revalue-o/zh1z-campus)。该项目对原创代码采用 [MIT 许可](LICENSE-zh1z.txt)，署名 © 2026 Reeeeeconer。素材和第三方数据各自适用原有条款。再分发前应分别确认模型、贴图和字体等内容的使用范围。
- [校区边界](https://www.openstreetmap.org/way/255616043)与[周边地图](https://www.openstreetmap.org/export#map=16/22.2814/113.5227)的地图数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。提取范围为 `113.5159,22.2751,113.5295,22.2878`，按经度最小值、纬度最小值、经度最大值、纬度最大值排列。[校内轮廓](assets/plan.js)和[校外街区](assets/district.js)按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。转换时对经纬度按校区纬度近似换算为米，旋转 −11.45° 对齐主轴。校内轮廓用于重建轨道时粗筛净距。[district.py](tools/district.py) 按本地模型的校园和停车区边界裁出 341 个建筑轮廓、426 段道路和 231 个地块。模型中的校园地理数据同样保留 OpenStreetMap 署名。
- [远山高程](assets/relief.js)沿用原版 [Mapzen Skadi](https://github.com/tilezen/joerd/blob/master/docs/use-service.md) 的 [N22E113](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N22/N22E113.hgt.gz) 数据。[来源署名](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) · SRTM data courtesy of the U.S. Geological Survey.
- 笃行楼墙面小地图采用 [Natural Earth 1:110m land](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/) 简化陆地轮廓，见 [coast.json](tools/revision/coast.json)。[Natural Earth 使用说明](https://www.naturalearthdata.com/about/terms-of-use/)将数据列为公有领域。
- 画面由同级 [campus-ride](../campus-ride/README_cn.md) 中的 Three.js 渲染。字体在本地生成标牌和题字时使用，目录中未附字体文件。
