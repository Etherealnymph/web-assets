<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-assets/hust-coaster/"><img src="../campus-ride/mark.svg" alt="环华科过山车 · 华中科技大学" width="106"></a>
</p>

<h1 align="center">环华科过山车 · 华中科技大学</h1>

<p align="center">
  <strong>穿过喻家山脚的绿荫，从空中俯瞰醉晚亭。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-assets/hust-coaster/"><img src="../.github/readme/open-cn.svg" alt="打开网站"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets"><img src="https://img.shields.io/github/stars/Etherealnymph/web-assets?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/releases"><img src="https://img.shields.io/github/downloads/Etherealnymph/web-projects/total?color=13866f" alt="主站 Releases 总下载量"></a>
  <a href="https://etherealnymph.github.io/web-assets/hust-coaster/"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-WebGL-067998" alt="WebGL"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-MIT%20%2B%20CC%20BY%204.0-8653a4" alt="MIT + CC BY 4.0"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [四站总览](https://github.com/Etherealnymph/web-projects/blob/main/README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-assets/tree/main/hust-coaster) &nbsp;·&nbsp; [下载文件](#packages) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<a name="packages"></a>

## 下载

[源码 ZIP](https://etherealnymph.github.io/web-assets/hust-coaster/HUST-source.zip)

<p align="center">
  <a href="https://etherealnymph.github.io/web-assets/hust-coaster/"><img src="assets/cover.jpg" alt="环华科过山车 · 华中科技大学 · 界面预览" width="860"></a><br>
  <sub>环华科过山车 · 华中科技大学 · 界面预览</sub>
</p>

## 从这里开始

从 17 站环线选一站下车，步行到喻家山。试着切换季节，再回到醉晚亭看同一视角。原速一圈约 3 分 55 秒。

[步行](https://etherealnymph.github.io/web-assets/hust-coaster/index.html?mode=walk) · [无人机](https://etherealnymph.github.io/web-assets/hust-coaster/index.html?mode=air) · [原项目说明](#reference)

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **HUST · Main Campus · 工程工具<br>`tools`** | 根据脚本名称找到资源准备、构建与检查入口。运行前核对输入文件和输出目录。 | [中文](tools/README_cn.md) · [EN](tools/README_en.md) | [文件](https://github.com/Etherealnymph/web-assets/tree/main/hust-coaster/tools) |
| **环华科过山车 · 华中科技大学 · 路线与场景** | 对照路线、校园布局与地形文件，沿途核对站点和转弯位置。 | [中文](assets/README_cn.md) · [EN](assets/README_en.md) | [打开](https://etherealnymph.github.io/web-assets/hust-coaster/) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

[开始参观](index.html) · [校门步行](index.html?mode=walk) · [放飞无人机](index.html?mode=air) · [环绕醉晚亭](index.html?mode=air&stop=6&orbit=1) · [东九楼](index.html?mode=inside&stop=11) · [原作源码与布局](HUST-source.zip) · [全部景点](https://etherealnymph.github.io/web-projects/portal/sights.html)

[![环华科过山车实机画面](assets/cover.jpg)](index.html)

从南大门进入校园，穿行喻园路，经过青年园、醉晚亭与东九楼。离开东九湖后沿新增的返程段，从运动场南侧回到南大门。全线 **17 站，约 7.34 公里**，原速每圈约 3 分 55 秒。

## 怎么玩

点“上车”，再点“开始”或按空格发车。空格也能暂停，**N** 在默认循环和单圈之间切换，**X** 结束。点速度选择随坡变速或目标时速，按 **+ / −** 调整。弯道缓速会在急转前减速，关闭后可严格定速。拖动环顾，**R** 回正。

- **停站**　行驶中按 **G** 预约下一站，再按一次取消。到站前逐渐减速，停稳后自动切到步行。步行时按 G 回到列车。**Shift + G** 可在附近就地下车。
- **线路**　C 选本校区、全部六区或按顺序自选跨校区环线。各校区行驶一圈后虚拟换乘。换场前点“留在本校区”或按 Esc 取消。跨区时保留所选校区的同级目录。
- **天气与季节**　点天气图标组合时段、季节和天气。J 选清晨、白天、黄昏或夜晚，H 换季，Y 轮换七种天气。晚霞和星夜会一并切换时段。
- **步行**　WASD 移动，Shift 快走。触屏用左侧摇杆和右侧拖动。按 M 选地标或任意可走的地面，可请求指路、直接步行或从附近乘车。指路后按 V 沿路走，WASD 或摇杆随时接管。
- **室内**　走近西一楼、东九楼、东十一教学楼或东校区图书馆按 I，或用上方链接进入。E 就座，L 换板书，K 开关灯。阅览室可坐下翻阅导览册，点左页回看，点右页或按 L 往后翻。起身后按 I 出楼。
- **空中**　按 U 放飞或返航。E / Q 升降，T 俯视，G 在下方可步行区域落地。打开地图选择地标，点无人机图标可对准建筑。按 O 开关环绕，拖动或推杆接管。
- **留影**　P 保存照片，Z 隐藏界面，B 开关配乐，? 查看设置和帮助。

## 沿线地标

点击时间可以在该段上车，打开后按空格出发。点击地名可以直接步行。地图采用本地坐标，方向随建筑主轴调整。

| 乘车时间 | 步行入口 | 看点 |
| --- | --- | --- |
| [00:00](index.html?mode=ride&t=0) | [南大门](index.html?mode=walk&stop=0) | 由南大门起步，沿校园中轴进入林荫道。 |
| [00:05](index.html?mode=ride&t=5) | [南门中轴](index.html?mode=walk&stop=1) | 沿开阔的中轴广场前往主楼。 |
| [00:18.4](index.html?mode=ride&t=18.4) | [校史馆](index.html?mode=walk&stop=2) | 从喻园路向北看校史馆的红墙和檐口。 |
| [00:29](index.html?mode=ride&t=29) | [图书馆](index.html?mode=walk&stop=3) | 沿阶前的步道仰望图书馆。 |
| [00:40.5](index.html?mode=ride&t=40.5) | [青年园](index.html?mode=walk&stop=4) | 在湖岸远眺水中的倒影。 |
| [00:52](index.html?mode=ride&t=52) | [喻园路](index.html?mode=walk&stop=5) | 沿林荫道向东，在成排的银杏树下穿行。 |
| [01:03](index.html?mode=ride&t=63) | [醉晚亭](index.html?mode=walk&stop=6) | 沿着两池间的小路，寻找水边的红柱和翘檐。 |
| [01:13.7](index.html?mode=ride&t=73.7) | [运动场](index.html?mode=walk&stop=7) | 从场边看红色跑道，轨道在上空盘转。 |
| [01:25](index.html?mode=ride&t=85) | [东侧林荫道](index.html?mode=walk&stop=8) | 沿着校区北侧的道路前往东九片区。 |
| [01:55](index.html?mode=ride&t=115) | [湖溪河](index.html?mode=walk&stop=9) | 沿河床向北，经过一段下沉的轨道。 |
| [02:06](index.html?mode=ride&t=126) | [东区高点](index.html?mode=walk&stop=10) | 从树梢上方俯看弯曲的河岸。 |
| [02:18](index.html?mode=ride&t=138) | [东九楼](index.html?mode=walk&stop=11) | 观赏横向长窗和折转的立面。 |
| [02:31](index.html?mode=ride&t=151) | [东九湖](index.html?mode=walk&stop=12) | 原作线路在东九湖畔收束，网页的返程段从这里接回南门。 |
| [02:53](index.html?mode=ride&t=173) | [东九湖西岸](index.html?mode=walk&stop=13) | 沿湖面向西南折返，在空中回看东九楼。 |
| [03:08](index.html?mode=ride&t=188) | [东区回望](index.html?mode=walk&stop=14) | 沿返程线跨过校园东区，向西望见运动场。 |
| [03:23](index.html?mode=ride&t=203) | [运动场南侧](index.html?mode=walk&stop=15) | 绕到跑道南端，再向西掠过林荫小径。 |
| [03:38](index.html?mode=ride&t=218) | [南门东侧](index.html?mode=walk&stop=16) | 从树梢上方转过广场，回到南大门。 |

## 走到轨道以外

全校区开放陆地均按地形寻路。山路、道路、草坪和桥面可走，建筑、围墙、水面与过陡的坡面会挡住行人。由校门或通道穿过围栏。地图显示 17 处车站，并另标 16 处步行地标。点地标名从现场步行，点航拍从空中查看。

| 步行地标 | 看点 | 空中查看 |
| --- | --- | --- |
| [紫菘公寓](index.html?mode=walk&stop=17) | 从紫菘公寓的环形步道开始，沿两列宿舍楼向西走。 | [航拍](index.html?mode=air&stop=17) |
| [西操场](index.html?mode=walk&stop=18) | 沿跑道望向足球场，西侧是一排球场。 | [航拍](index.html?mode=air&stop=18) |
| [西一楼](index.html?mode=walk&stop=19) | 从林荫道走近西一楼的长窗和入口，按 I 进入示意教室。 | [航拍](index.html?mode=air&stop=19) |
| [紫菘路](index.html?mode=walk&stop=20) | 沿树荫向南，经过西区学生生活区。 | [航拍](index.html?mode=air&stop=20) |
| [喻园大道西段](index.html?mode=walk&stop=21) | 顺着林荫道向东可以走到湖溪河。 | [航拍](index.html?mode=air&stop=21) |
| [喻家山西麓](index.html?mode=walk&stop=22) | 从山脚的树丛间寻找上山的步道。 | [航拍](index.html?mode=air&stop=22) |
| [喻家山](index.html?mode=walk&stop=23) | 沿山脊望向校园，或升空俯瞰山南的住宅区。 | [航拍](index.html?mode=air&stop=23) |
| [喻家山南路](index.html?mode=walk&stop=24) | 道路顺着山脚拐弯，南边是喻园。 | [航拍](index.html?mode=air&stop=24) |
| [喻家湖畔](index.html?mode=walk&stop=25) | 从南岸望向湖水和林带，转身可见蓝色跑道、白色球馆与湖西高架。 | [航拍](index.html?mode=air&stop=25) |
| [韵苑](index.html?mode=walk&stop=26) | 经喻园路前往东区生活区与球场。 | [航拍](index.html?mode=air&stop=26) |
| [韵苑体育馆](index.html?mode=walk&stop=27) | 从球场边回望斜置的体育馆。 | [航拍](index.html?mode=air&stop=27) |
| [爱因斯坦广场](index.html?mode=walk&stop=28) | 从南侧走入韵苑，沿彩柱间的石铺广场向北走到白色长廊。 | [航拍](index.html?mode=air&stop=28) |
| [东十一教学楼](index.html?mode=walk&stop=29) | 沿草坪北侧的长楼向西眺望图书馆。 | [航拍](index.html?mode=air&stop=29) |
| [东校区图书馆](index.html?mode=walk&stop=30) | 从东侧的前庭进入图书馆外广场。 | [航拍](index.html?mode=air&stop=30) |
| [启明路](index.html?mode=walk&stop=31) | 沿启明路北行，走向东校区图书馆。 | [航拍](index.html?mode=air&stop=31) |
| [光谷体育馆](index.html?mode=walk&stop=32) | 在南侧林荫路上看体育馆的浅色屋面。 | [航拍](index.html?mode=air&stop=32) |

[西一楼教室](index.html?mode=inside&stop=19) · [东十一室内](index.html?mode=inside&stop=29) · [东校区图书馆室内](index.html?mode=inside&stop=30) · [实景依据与差异](SOURCES.md)

### 走一圈的路线

从[南门中轴](index.html?mode=walk&stop=1)出发，打开地图选择下一个地标，点“指路”。可以自己走，也可以按 V 跟随地面路线，走到路口再用 WASD 接管。下面四段连续相接。按这组地标实走一圈约 **11.9 公里**，快走约 23 分钟。沿途保留站点之外的自由走动空间。

| 路段 | 依次选择的地标 |
| --- | --- |
| 西侧宿舍与运动场 | 西一楼 → 紫菘公寓 → 西操场 → 紫菘路 → 喻园大道西段 |
| 山路与湖畔 | 喻家山西麓 → 喻家山 → 喻家山南路 → 喻家湖畔 |
| 东区生活与教学区 | 韵苑 → 爱因斯坦广场 → 韵苑体育馆 → 东十一教学楼 → 东校区图书馆 → 启明路 |
| 东九湖回南门 | 东九湖 → 东九楼 → 湖溪河 → 东侧林荫道 → 运动场 → 醉晚亭 → 青年园 → 图书馆 → 南门中轴 |

到湖畔可按 U 放飞，按住 E 升高，转向西边看高架和林带，朝南看球场。按 U 会回到放飞的位置。想从另一处继续走，可在可行走区域上空按 G 落地。

## 文件和数据

保留同级 [campus-ride](../campus-ride/README_cn.md) 文件夹，用支持 WebGL 2 的新版浏览器打开 [index.html](index.html)。[site.js](site.js) 记录地标与步行入口，[hust.js](hust.js) 负责本校场景。游览本身可离线，检查更新和外部资料需要联网。

## 原作与改动

原作 [环华科过山车](https://github.com/WangXizhe-dev/HUST-Campus-Coaster) 由 [WangXizhe-dev](https://github.com/WangXizhe-dev) 创作。此处以[提交 a15f3a1](https://github.com/WangXizhe-dev/HUST-Campus-Coaster/tree/a15f3a176bd8373083b23c933d19b1be80d86ed8) 为基础。原作代码与文字按 [MIT](LICENSE) 保留，原作可授权的场景、网格和轨迹按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用，见[资产许可](LICENSES/ASSETS.md)和[原作声明](NOTICE.md)。

- [源码压缩包](HUST-source.zip) 保存该版本的原生源码、构建脚本、文档、授权、地图、高程、场景布局及材质索引。原作声明里的 `scene/` 路径位于压缩包内。为减少重复，原生大纹理、完整模型库、演示渲染与 Git 历史请从上面的固定版本获取。原生电影渲染使用 Metal。
- 网页使用 24 个原生几何层，按距离筛选并量化网格，以浏览器着色器重建材质、天空、水面和树冠。保留原作前段的每秒 30 个相机样本，用平滑插值衔接[新增回程](tools/return.json)及起点。默认采用平稳前视，在“速度”中选择“电影运镜”可使用原作头部朝向。模型与原生电影的纹理、精度、光影和细节有差异。
- 开放主校区地面、步行导航和无人机，补绘依地形起伏的围墙与栏杆。在东区增补图书馆、东十一和韵苑体育馆细节，西侧调整紫菘宿舍、操场与西一楼南立面，北部补足老住宅、山路和树木。韵苑广场采用白色长廊、彩柱和质能方程装置。建筑尺度、墙体和门洞按地图及实景近似，不能用于实地导航。
- 东九楼参考[校内教学环境报道](https://m.thepaper.cn/newsDetail_forward_2538856)与[自习区实拍](https://www.sohu.com/a/209322167_407273)的采光、长窗和桌椅，室内为一层示意空间。窗外绘制当前三维校园。
- 地图 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。压缩包的 `scene/geodata` 与衍生[步行图](assets/paths.js)沿用该数据库许可。Copernicus DEM 的署名和免责声明完整保留在 [NOTICE.md](NOTICE.md) 中。网页展示不代表作者或学校的认可。

## 重建网页资产

已附浏览器资源，游览不需要编译。要重建，请取得上面的原作完整版本，按原作环境生成 `build/bin/` 下的几何层。以下从本站仓库根目录执行，使用 Python、NumPy、SciPy、Shapely 2 和 Node.js。层名也可在 [package.py](tools/package.py) 顶部查看。

```powershell
python -B hust-coaster/tools/package.py PATH_TO_UPSTREAM_CHECKOUT
python -B hust-coaster/tools/grounds.py hu.osm
node hust-coaster/tools/walking.cjs
python -B campus-ride/tests/clearance.py hust-coaster
```

此版本在 Windows 上另行编译几何层。原生工程依赖不同平台的工具链，移植几何生成器时将 `hand.inc` 与 `relief.inc` 中未声明的 `uint` 写成 `unsigned int`，并将 `pool.cpp` 中有歧义的局部变量 `span` 改名为 `poolSpan`。压缩包保留上游文件原文。

</details>

<a name="stars"></a>

## ⭐ Star 趋势与认可

喜欢这份中文与英文导览，可以[⭐ 给 web-assets 点 Star](https://github.com/Etherealnymph/web-assets)。原作者与授权见下方。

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

WangXizhe-dev 的原作代码与文字采用 [MIT](LICENSE)，可授权的场景、网格和轨迹采用 [CC BY 4.0](LICENSES/ASSETS.md)。详见[原作声明](NOTICE.md)。

[↑ 回到顶部](#top)
