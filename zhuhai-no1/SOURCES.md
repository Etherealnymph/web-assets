# 凤凰山下 · 实景依据

[进入校园](index.html) · [线路与操作](README_cn.md)

场景选取珠海市第一中学香洲区梅华西路 2180 号校本部，校区信息参见[珠海市政府学校介绍](https://www.zhuhai.gov.cn/zw/ggqsydw/jy/content/post_3444000.html)。以[学校发布的平面图](https://zhdyzx.cn/?q=node%2F17995)核对楼名和庭院关系，地图截取范围还包括校外街区。下表左侧是虚拟轨道的原速进度。

## 画面对照

| 片段 | 参考与改动 |
| --- | --- |
| [00:00 梅华西路](index.html?mode=ride&t=0) | 对照[校方活动照片](https://zhdyzx.cn/?q=node%2F17990)及[入口实景](https://zhdyzx.cn/sites/zhedu/files/inserted_image/640%20%2814%29_131.jpg)，补红色校名墙、两侧伸缩门、墙柱和门前行道。步行从校门外出发，绕过校名墙进入。 |
| [00:04.9 格致楼](index.html?mode=ride&t=4.9) | [校本部创美营](https://zhdyzx.cn/?q=node%2F17768)的[双塔正面](https://zhdyzx.cn/sites/zhedu/files/inserted_image/640%20%281%29_166.jpg)用于核对左侧“从善创美”、右侧“乐学求真”的竖排位置、浅拱、顶部格栅和棕榈树。中央装饰以简化圆形浮雕表示。 |
| [00:15.3 教学区](index.html?mode=ride&t=15.3) | 依据[远处三孔连廊实拍](https://www.xiaohongshu.com/explore/69820638000000002103e226)、[校方校园活动报道](https://zhdyzx.cn/?q=node%2F18251)和[教学空间照片](https://www.sohu.com/a/313606116_401391)调整连廊、窗洞与黑板。立德楼和尚德楼的教室共用示意布局，窗景与出楼落点分别设置。 |
| [00:20.6 创美园](index.html?mode=ride&t=20.6) | [夏日校园实拍](https://www.xiaohongshu.com/explore/69e3115b000000001a035068)可见深色四面亭顶、水边踏石和教学楼外廊，按相对位置修整池岸与亭顶。 |
| [01:09 田径场](index.html?mode=ride&t=69) | [校园运动会 00:05](https://www.bilibili.com/video/BV1LS4y1R7jG/?t=5) 与 [01:07](https://www.bilibili.com/video/BV1LS4y1R7jG/?t=67) 对照体育馆、跑道分道、树列和看台。战机陈列为独立简化模型。 |
| [02:01.5 胜券在握广场](index.html?mode=ride&t=121.5) | 用[校方报道](https://zhdyzx.cn/?q=node%2F18246)核对广场名称。依据 [JULIANISME 的实拍](https://commons.wikimedia.org/wiki/File:珠海一中“胜券在握”雕塑.jpg)和[校运会 03:00](https://www.bilibili.com/video/BV1LS4y1R7jG/?t=180)重绘手握书卷的概略轮廓，补白色弧廊、棕榈和粉色台阶。 |

## 还原边界

平面数据含校外街区，共有 367 组建筑数据、256 个地面要素与 456 段道路。部分主体楼另建模型。楼高、附属用房、树冠、围墙样式及局部开口是估计值，门、课室、桌椅与板书按游览需要安排。参考影像跨越多个年份，不能据此判断现实中的校门开放情况。

## 数据与使用范围

- [校区边界](https://www.openstreetmap.org/way/255616043)与[周边地图](https://www.openstreetmap.org/export#map=16/22.2814/113.5227)的地图数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。提取范围为 `113.5159,22.2751,113.5295,22.2878`，按经度最小值、纬度最小值、经度最大值、纬度最大值排列。[衍生数据库](assets/plan.js)按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。转换时对经纬度按校区纬度近似换算为米，旋转 −11.45° 对齐主轴。道路、建筑、地面和树木保留独立数据表，转换规则见 [plan.py](tools/plan.py)。
- [Esri World Imagery 对照范围](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=113.5159,22.2751,113.5295,22.2878&bboxSR=4326&imageSR=4326&size=1680,1680&format=jpg&f=image)用于目视交叉核对校区朝向、楼群、水面和球场相对位置。公开影像和航拍画面没有作为贴图打包。视频与图文可能因权限、地区和登录状态而无法直接打开。
- 远景山脊来自 [Mapzen Skadi](https://github.com/tilezen/joerd/blob/master/docs/use-service.md) 的 [N22E113.hgt.gz](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N22/N22E113.hgt.gz)，保留[来源署名](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。SRTM data courtesy of the U.S. Geological Survey. 远山简化后与校园平面平滑衔接。
- 页面上的学校名称仅用于说明地点。过山车、无人机、沿途人物与活动均为虚构。学校没有参与制作。场景适合观景，不能作为测绘成果、通行或现实飞行依据。
