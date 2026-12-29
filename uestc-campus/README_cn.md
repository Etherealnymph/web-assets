<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-assets/uestc-campus/"><img src="../campus-ride/mark.svg" alt="清水河上空 · 电子科技大学" width="106"></a>
</p>

<h1 align="center">清水河上空 · 电子科技大学</h1>

<p align="center">
  <strong>从校门到图书馆，乘车看清水河校区的 26 个站点。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-assets/uestc-campus/"><img src="../.github/readme/open-cn.svg" alt="打开网站"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets"><img src="https://img.shields.io/github/stars/Etherealnymph/web-assets?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-assets/uestc-campus/"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-WebGL-067998" alt="WebGL"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [四站总览](https://github.com/Etherealnymph/web-projects/blob/main/README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-assets/tree/main/uestc-campus) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<p align="center">
  <a href="https://etherealnymph.github.io/web-assets/uestc-campus/"><img src="assets/cover.jpg" alt="清水河上空 · 电子科技大学 · 界面预览" width="860"></a><br>
  <sub>清水河上空 · 电子科技大学 · 界面预览</sub>
</p>

## 从这里开始

先坐一圈熟悉校区，再到图书馆上空环绕。按 M 查看指路，按 U 换无人机视角。原速一圈约 5 分 13 秒。

[步行](https://etherealnymph.github.io/web-assets/uestc-campus/index.html?mode=walk) · [无人机](https://etherealnymph.github.io/web-assets/uestc-campus/index.html?mode=air) · [原项目说明](#reference)

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **UESTC · Qingshuihe · 工程工具<br>`tools`** | 根据脚本名称找到资源准备、构建与检查入口。运行前核对输入文件和输出目录。 | [中文](tools/README_cn.md) · [EN](tools/README_en.md) | [文件](https://github.com/Etherealnymph/web-assets/tree/main/uestc-campus/tools) |
| **清水河上空 · 电子科技大学 · 路线与场景** | 对照路线、校园布局与地形文件，沿途核对站点和转弯位置。 | [中文](assets/README_cn.md) · [EN](assets/README_en.md) | [打开](https://etherealnymph.github.io/web-assets/uestc-campus/) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

[开始参观](index.html) · [校门步行](index.html?mode=walk) · [放飞无人机](index.html?mode=air) · [环绕图书馆](index.html?mode=air&stop=12&orbit=1) · [品学楼](index.html?mode=inside&stop=3) · [立人楼](index.html?mode=inside&stop=4) · [全部景点](https://etherealnymph.github.io/web-projects/portal/sights.html)

[![清水河上空实机画面](assets/cover.jpg)](index.html)

从南门穿过主楼和银杏大道，沿两湖到图书馆。继续北上，经过思学苑、博翰苑、硕丰苑和学知苑。沿西门桥与水杉路折向西南，从格拉斯哥学院、科创餐厅和自动化工程学院返回南门。全线 **26 站，约 8.62 公里**，原速每圈约 5 分 13 秒。

**直达新增路段**　[从科研楼向宿舍区发车](index.html?mode=ride&t=159&play=1) · [在学知苑下车](index.html?mode=walk&stop=17) · [从西门桥前往西南角](index.html?mode=ride&t=241&play=1) · [环绕格拉斯哥学院](index.html?mode=air&stop=23&orbit=1)

## 怎么玩

点“上车”，再点“开始”或按空格发车。空格也能暂停，**N** 在默认循环和单圈之间切换，**X** 结束。点速度选择随坡变速或目标时速，按 **+ / −** 调整。弯道缓速会在急转前减速，关闭后可严格定速。拖动环顾，**R** 回正。

- **停站**　行驶中按 **G** 预约下一站，再按一次取消。到站前逐渐减速，停稳后自动切到步行。步行时按 G 回到列车。**Shift + G** 可在附近就地下车。
- **线路**　C 选本校区、全部六区或按顺序自选跨校区环线。可选同校双区接续沙河。各校区行驶一圈后虚拟换乘。跨区时保留所选校区的同级目录。
- **天气与季节**　点天气图标组合时段、季节和天气。J 选清晨、白天、黄昏或夜晚，H 换季，Y 轮换七种天气。晚霞和星夜会一并切换时段。
- **步行**　WASD 移动，Shift 快走。触屏用左侧摇杆和右侧拖动。按 M 选地标或任意可走的地面，可请求指路、直接步行或从附近乘车。指路后按 V 沿路走，WASD 或摇杆随时接管。
- **室内**　走近品学楼或立人楼按 I，或用上方链接进入。E 就座，L 换板书，K 开关灯。阅览室可坐下翻阅导览册，点左页回看，点右页或按 L 往后翻。起身后按 I 出楼。
- **空中**　按 U 放飞或返航。E / Q 升降，T 俯视，G 在下方可步行区域落地。打开地图选择地标，点无人机图标可对准建筑。按 O 开关环绕，拖动或推杆接管。
- **留影**　P 保存照片，Z 隐藏界面，B 开关配乐，? 查看设置和帮助。可在设置中切换拍照分辨率。

## 沿线地标

点击时间可以在该段上车，打开后按空格出发。点击地名可以直接步行。地图采用本地坐标，方向随建筑主轴调整。

| 乘车时间 | 步行入口 | 看点 |
| --- | --- | --- |
| [00:00](index.html?mode=ride&t=0) | [清水河南门](index.html?mode=walk&stop=0) | 从南门沿校道前行，主楼位于视线尽头。 |
| [00:10](index.html?mode=ride&t=10) | [主楼广场](index.html?mode=walk&stop=1) | 五个拱形开间面向广场，两边翼楼逐级降低。 |
| [00:23](index.html?mode=ride&t=23) | [银杏大道](index.html?mode=walk&stop=2) | 穿过主楼东侧连廊，沿着双臂路灯和银杏树列向前。 |
| [00:37.5](index.html?mode=ride&t=37.5) | [品学楼](index.html?mode=walk&stop=3) | 折线走廊把三座庭院连在一起。 |
| [00:45.2](index.html?mode=ride&t=45.2) | [立人楼](index.html?mode=walk&stop=4) | 站在东湖边，回望围合的教学庭院。 |
| [00:51.5](index.html?mode=ride&t=51.5) | [东湖](index.html?mode=walk&stop=5) | 沿岸步道绕过小岛，东侧是宣邦楼。 |
| [01:00.5](index.html?mode=ride&t=60.5) | [体育场](index.html?mode=walk&stop=6) | 跑道沿球场延展，西南侧的弧形看台遮住午后的阳光。 |
| [01:11.5](index.html?mode=ride&t=71.5) | [体育馆与游泳馆](index.html?mode=walk&stop=7) | 两座场馆分别采用圆形和椭圆形屋盖。 |
| [01:25](index.html?mode=ride&t=85) | [主楼背面](index.html?mode=walk&stop=8) | 从庭院中的喷泉看主楼背面，沿西侧可去西湖。 |
| [01:41](index.html?mode=ride&t=101) | [西湖与湖心岛](index.html?mode=walk&stop=9) | 从湖心岛沿小桥回到岸边。 |
| [01:48.2](index.html?mode=ride&t=108.2) | [电子科技博物馆](index.html?mode=walk&stop=10) | 圆形展馆立在西湖水岸，北边紧邻图书馆。 |
| [01:58](index.html?mode=ride&t=118) | [时间广场](index.html?mode=walk&stop=11) | 广场西望可以看到图书馆的折面屋顶。 |
| [02:16](index.html?mode=ride&t=136) | [图书馆](index.html?mode=walk&stop=12) | 沿台阶走到图书馆门前，下一段向北前往学生公寓。 |
| [02:39](index.html?mode=ride&t=159) | [科研楼](index.html?mode=walk&stop=13) | 北上经过科研楼，前方是通往生活区的道路。 |
| [02:48](index.html?mode=ride&t=168) | [思学苑](index.html?mode=walk&stop=14) | 走到思学苑门前，可以看到学子、思源与家园餐厅所在的生活区。 |
| [02:57.2](index.html?mode=ride&t=177.2) | [博翰苑](index.html?mode=walk&stop=15) | 沿博翰苑的宿舍道路穿过林荫，往北是磨底河。 |
| [03:12](index.html?mode=ride&t=192) | [硕丰苑东侧](index.html?mode=walk&stop=16) | 折向西南，俯瞰北侧成组布置的研究生公寓。 |
| [03:26](index.html?mode=ride&t=206) | [学知苑](index.html?mode=walk&stop=17) | 从生活区道路望向学知苑一栋。 |
| [03:40](index.html?mode=ride&t=220) | [硕丰苑西侧](index.html?mode=walk&stop=18) | 北面的楼群、河道和林带在这里相接。 |
| [03:52](index.html?mode=ride&t=232) | [成电会堂](index.html?mode=walk&stop=19) | 会堂在路西，继续往南可到学生活动中心。 |
| [04:01](index.html?mode=ride&t=241) | [西门桥](index.html?mode=walk&stop=20) | 曲折水道和校园西门相接。 |
| [04:15](index.html?mode=ride&t=255) | [水杉路](index.html?mode=walk&stop=21) | 从西湖西岸沿绿荫往西南科研区走。 |
| [04:25](index.html?mode=ride&t=265) | [三号科研实验楼](index.html?mode=walk&stop=22) | 三号科研实验楼北望西湖，向东可到水杉路。 |
| [04:37](index.html?mode=ride&t=277) | [格拉斯哥学院](index.html?mode=walk&stop=23) | 从水道旁望向格拉斯哥学院，浅色立面上有成排的窄窗。 |
| [04:45](index.html?mode=ride&t=285) | [科创餐厅](index.html?mode=walk&stop=24) | 沿餐厅前的步道向东走，可到主楼西侧。 |
| [04:55](index.html?mode=ride&t=295) | [自动化工程学院](index.html?mode=walk&stop=25) | 西南角的楼群南面是西源大道，沿路向东返回南门。 |

## 文件和数据

保留同级 [campus-ride](../campus-ride/README_cn.md) 文件夹，用支持 WebGL 2 的新版浏览器打开 [index.html](index.html)。[site.js](site.js) 记录地标与步行入口，[chengdu.js](chengdu.js) 负责本校场景。游览本身可离线，检查更新和外部资料需要联网。

[实景依据与差异](SOURCES.md)列出学校资料、地图、影像对照和数据许可。围墙、楼高、植物位置和室内摆设为近似。过山车与无人机是虚拟设施。请勿用作实地导航。

- [平面数据](assets/plan.js) 是可读的本地坐标数据库，源自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，以 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。
- [北区和西南片区近景](districts.js) 补充四栋学生公寓、食堂、会堂和学院楼立面。下车后依门牌识别楼栋。对照资料与推演范围见[返程近景](SOURCES.md#返程沿线的近景核对)。
- [地图转换](tools/plan.py) 、[线路控制点](tools/ride.py) 和 [回程控制点](tools/return.json) 为该校独立配置，生成过程见[共用说明](../campus-ride/README_cn.md)。替换地图时需重新校正轮廓、轨道和门区开口。
- [远景高程](assets/relief.js) 来自 Mapzen Skadi。SRTM data courtesy of the U.S. Geological Survey.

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

[SOURCES.md](SOURCES.md)

[↑ 回到顶部](#top)
