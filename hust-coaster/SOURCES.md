# 华中科技大学 · 主校区实景对照

[返回游览](index.html) · [项目说明](README_cn.md)

## 范围和底图

[WangXizhe-dev 的环华科过山车](https://github.com/WangXizhe-dev/HUST-Campus-Coaster) 提供原始校园模型、地面、道路和乘车段。网页修改记录和许可见 [README](README_cn.md#原作与改动) 与 [NOTICE](NOTICE.md)。

- 取 [OSM 主校区关系 10717498](https://www.openstreetmap.org/relation/10717498) 的主区域，利用原作球场、楼角和轮廓在本地 X/Z 系中校正旋转与比例。使用 [OSM XML 范围](https://api.openstreetmap.org/api/0.6/map?bbox=114.392,30.502,114.445,30.536)。[grounds.py](tools/grounds.py) 和 [walking.cjs](tools/walking.cjs) 生成 [地物](assets/hust-grounds.js) 及 [地面高度与通行栅格](assets/paths.js)。
- 地面游览扩展到主校区的可行走陆地。围墙沿边界拟合，遇水面、桥、车行路口、门区等留出开口。原作的南侧围栏单独保留。模型包含 66 段新增围护，中心线合计约 11.28 公里。这个数字不能用作现实校墙长度。
- 南门中轴的白色石雕在轻量网格中有局部缺面。保留原有基座与衣褶，用简化几何补足侧边和顶部外轮廓，面部未作写实刻画。
- 从[东九楼湖边](index.html?mode=walk&stop=11)正对楼前台阶按 W 行走，可越过平台边沿并到达 C 区前庭。场景中平台约高 2.26 米。地面层按模型的台阶、坡道和上表面计算。自动选择落点时剔除与南门主轴无地面连通的封闭区域。手动走动仍由地面、坡度和物体碰撞决定。
- 通过 [体育场地介绍](https://pe.hust.edu.cn/tyss/cdjs.htm)、[校方交通路线](https://freshman.hust.edu.cn/yjsszyxw/rxgl/jtlx.htm)、[韵苑建设记录](https://news.hust.edu.cn/info/1004/22620.htm) 与 [东校区图书馆报道](https://news.hust.edu.cn/info/1004/23016.htm) 校对分区、场馆与图书馆。参照 [喻家山绿道](https://xgh.hust.edu.cn/info/1148/5532.htm) 和 [喻家湖健步行](https://civil.hust.edu.cn/info/1351/16751.htm) 复查山湖间的步行联通。
- [喻家湖畔](index.html?mode=air&stop=25)朝南能看到[白色球馆](https://www.openstreetmap.org/way/1040244817)、[足球场](https://www.openstreetmap.org/way/1023929903)和室外篮球场。树木避开顶棚和场地，球场标线按蓝色跑道弯道缩放。向西看，按[光谷大道高架](https://www.openstreetmap.org/way/607689466)、[隧道口前的路段](https://www.openstreetmap.org/way/388433251)和[喻家湖路](https://www.openstreetmap.org/way/425879765)的走向接续原模型的断面。桥面起伏、隧道口、林带和路灯为示意。校外段仅作远景。
- [华中大电信学院的校园建筑导览](https://www.sohu.com/a/334911573_781998)和[学校风景图集](https://www.thepaper.cn/newsDetail_forward_28494834)用于核对[韵苑爱因斯坦广场](index.html?mode=walk&stop=28)的朝向、石铺地面、彩柱、深色基座与北侧白色长廊。实景为肖像雕塑，游戏以铜色能量环及质能方程表达主题。西一楼南侧入口对齐 [OSM 建筑轮廓](https://www.openstreetmap.org/way/103495754)，门廊、窗格与教室为示意。
- [学生宿舍 EPC 答疑第 57 问](https://www.hbbidcloud.cn/hubei/jyxx/004003/004003006/20220308/8039081a-036f-43b9-afff-686d5635eb3f.html) 列明部分宿舍层数。紫菘 8 栋参考七层。未标注楼层的同类建筑按相邻体量估算。山麓住宅依据 OSM 的西一区、西二区、东一区、东二区轮廓，按低层成排住宅与西侧高层小区区别建模。

## 实景与复查位置

| 依据 | 对照内容 | 查看 |
| --- | --- | --- |
| [华科秋季航拍](https://www.bilibili.com/video/BV1Vc411D7t7/) 00:11、00:24、00:34 | 浅色楼翼、分格窗、林荫层次、红灰屋面和远山水岸 | [喻家山上空](index.html?mode=air&stop=23&season=autumn) |
| [校园树荫下的道路](https://www.xiaohongshu.com/explore/6b0b9984000000002a00fe0e) 第 1 至 3 张 | 行道树冠相接、树干白段、单弯臂路灯 | [西侧步行](index.html?mode=walk&stop=20) |
| [世界影像底图](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) | 西端宿舍和操场、山麓低层住宅、韵苑球场与斜放的体育馆、东校园河岸及图书馆 | [韵苑体育馆](index.html?mode=walk&stop=27) |

[地面复查](../campus-ride/tests/ramble.py) 从南门下车，经西区、喻家山与湖畔到东区再回到中轴，实际行走距离随角色停靠点、转向和路况略有变化。[航拍复查](../campus-ride/tests/patrol.py) 从地面放飞，检查两侧围墙、山脊、湖岸和体育场，最后返航。

## 资料范围

核对日期为 2026 年 12 月 28 日。[Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) 用于目视比对道路、建筑相对体量和植被，影像采集日期未逐地块确认。地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，地图衍生数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。上述外部实拍、卫星图和视频仅作参考。项目内的封面来自游戏实时画面。

本项目以地标辨识和行走体验为目标。未核实的细部、分隔墙开口、室内布局、花木、四季和灯光为推演。轨道和校际换场属于游戏设计。校园名称仅用于地点说明，场景不能作为实地导航、出入许可或无人机飞行依据。
