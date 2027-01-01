<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-assets/campus-ride/visits.html"><img src="mark.svg" alt="校园取景与步行导览" width="106"></a>
</p>

<h1 align="center">校园取景与步行导览</h1>

<p align="center">
  <strong>从一张实机图选地点，穿过六座校园里的教学楼、图书馆和宿舍。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-assets/campus-ride/visits.html"><img src="../.github/readme/open-cn.svg" alt="景点目录"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-assets"><img src="https://img.shields.io/github/stars/Etherealnymph/web-assets?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-assets/campus-ride/visits.html"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-WebGL-067998" alt="WebGL"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [四站总览](https://github.com/Etherealnymph/web-projects/blob/main/README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-assets/tree/main/campus-ride) &nbsp;·&nbsp; [本地打开](visits.html) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

[在线漫游](https://etherealnymph.github.io/web-assets/campus-ride/visits.html)

<p align="center">
  <a href="visits.webp"><img src="visits.webp" alt="按校园和场景查找取景地" width="860"></a><br>
  <sub>按校园和场景查找取景地</sub>
</p>

## 从这里开始

在[楼栋目录](visits.html#buildings)按名称查找 166 处入口，也能筛选[带阳台的宿舍](visits.html#buildings?kind=dorm&facility=balcony)。沙河、紫金港和玉泉各有[楼内参观](visits.html#walks)、[沿途风景](visits.html#walks?trail=grounds)、[庭院漫步](visits.html#walks?trail=courts)和[校园生活](visits.html#walks?trail=life)四条步行路线。点站名可从 59 个起点中选择。[从文化长廊、古籍馆或茶园出发](visits.html#walks?trail=grounds&s=46&p=51&y=75)。按 M 打开游戏地图，点「游览路线」，从任意一站出发。按 I 进出楼，出楼后按 V 去下一站。

[食堂](visits.html#photos?view=食堂)直接走进一层，到有书的桌旁按 E 坐下，按 L 翻页。在有上铺的[宿舍样板间](visits.html#photos?view=宿舍样板间)点床梯或按 X 上下床。

[三校空中巡航](visits.html#flights)可左右滑动查看 60 张实机预览，直接从对应地标起飞或步行，其中 31 处可以直接进楼。按 V 暂停或继续，G 到访，U 返航。自由飞行时可拖动转向，按 E 或 Q 升降。

从[沙河馆](../uestc-shahe/index.html?mode=inside&room=沙河图书馆)的自习区走到馆后花园，从[紫金港主馆](../zju-zijingang/index.html?mode=inside&room=主图书馆)宽石阶上楼读荐书，或在[玉泉馆](../zju-yuquan/index.html?mode=inside&room=玉泉图书馆)沿着两层书架找一张桌子。按 E 就座，点画面左右页翻书。

[原项目说明](#reference)

[返回观澜首页](https://etherealnymph.github.io/web-projects/)

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **Campus Field Guide · 工程工具<br>`tools`** | 根据脚本名称找到资源准备、构建与检查入口。运行前核对输入文件和输出目录。 | [中文](tools/README_cn.md) · [EN](tools/README_en.md) | [文件](https://github.com/Etherealnymph/web-assets/tree/main/campus-ride/tools) |
| **Campus Field Guide · 验证与回归<br>`tests`** | 按文件名查找界面、交互或数据验证用例，结合所属工程的运行说明查看测试前提。 | [中文](tests/README_cn.md) · [EN](tests/README_en.md) | [文件](https://github.com/Etherealnymph/web-assets/tree/main/campus-ride/tests) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

[上次检查进度与续查位置](CHECKPOINT.md)


[十处景点](https://etherealnymph.github.io/web-assets/campus-ride/visits.html) · [画境漫游](../virworld/paintings.html) · [总入口](https://etherealnymph.github.io/web-projects/index.html)

用支持 WebGL 2 的浏览器双击各校的 `index.html` 即可游览。请保留校园目录与同级的 `campus-ride`，无需安装客户端。跨校区游览时保留所选校区的同级文件夹。运行时不下载地块或视频。外部资料和手动检查更新需要联网。

| 目的地 | 停靠点 | 虚拟轨道 | 1× 每圈约 | 地标 |
| --- | ---: | ---: | ---: | --- |
| [电子科技大学 · 清水河校区](../uestc-campus/index.html) | 26 | 8.62 km | 05:13 | [沿途入口与资料](../uestc-campus/README_cn.md) |
| [珠海市第一中学 · 梅华西路校本部](../zhuhai-no1/index.html) | 14 | 2.48 km | 02:29 | [沿途入口与资料](../zhuhai-no1/README_cn.md) |
| [华中科技大学 · 主校区](../hust-coaster/index.html) | 17 | 7.34 km | 03:55 | [沿途入口与资料](../hust-coaster/README_cn.md) |
| [电子科技大学 · 沙河校区](../uestc-shahe/index.html) | 20 | 3.01 km | 03:18 | [沿途入口与资料](../uestc-shahe/README_cn.md) |
| [浙江大学 · 紫金港校区](../zju-zijingang/index.html) | 28 | 9.61 km | 07:46 | [沿途入口与资料](../zju-zijingang/README_cn.md) |
| [浙江大学 · 玉泉校区](../zju-yuquan/index.html) | 25 | 4.60 km | 04:21 | [沿途入口与资料](../zju-yuquan/README_cn.md) |

[从 54 幅实机图选地点](visits.html)　按校区或场景筛选，点图可从楼内、所在步道或地标上空进入。[只看图书馆](visits.html#photos?view=图书馆)，从楼前、厅内和阅览区挑选入口。预览图用游戏中的拍照键拍摄，部分取景要进楼走几步或转身。

[楼栋目录](visits.html#buildings)　搜索沙河、紫金港和玉泉的教学楼、讲堂、图书馆及样板间。点楼名进入，点“门前”或“环绕”换视角。也可直达[图书馆](visits.html#buildings?kind=library)、[教学空间](visits.html#buildings?kind=classroom)和[宿舍样板间](visits.html#buildings?kind=dorm)。也能按床位和设施找[可以走上阳台的宿舍](visits.html#buildings?kind=dorm&facility=balcony)或[六人独卫样板间](visits.html#buildings?kind=dorm&beds=6&facility=private)。浏览器后退会保留筛选。

[楼内参观](visits.html#walks)、[沿途风景](visits.html#walks?trail=grounds)、[庭院漫步](visits.html#walks?trail=courts)和[校园生活](visits.html#walks?trail=life)各有三条路线，共 59 个起点。想从球场、长廊或山径出发，可以先选[文化长廊、古籍馆或茶园](visits.html#walks?trail=grounds&s=46&p=51&y=75)。想走短圈，可以选沙河的主楼后花园、紫金港的湖西院落或玉泉的教四。点站名换起点，地址栏会保留各校区的选择。

按 I 进出，出楼后点“下一站”或按 V。途中按 V 暂停或继续，方向键、WASD 或摇杆可随时接管。放飞无人机后按 U 返航。最后一站可点“回起点”走完一圈。

**从游戏地图选起点**　沙河、紫金港、玉泉及[珠海一中](../zhuhai-no1/README_cn.md)均可按 M 打开地图，点「游览路线」。在「沿途风景」「楼内参观」「庭院漫步」「校园生活」「空中巡航」之间切换。点地图编号或右侧站名，再点「从这里步行」或「从这里起飞」。步行按所选起点重排一圈，走完末站可点「回起点」。绿色线沿可走地面寻路，蓝色虚线显示无人机航路。图上里程按水平路线估算，实际里程会随绕行、进出木廊等操作变化。点「查找地点」返回原来的楼名筛选。

珠海一中有[四条步行路线](../zhuhai-no1/README_cn.md)和[24 景空中巡航](../zhuhai-no1/index.html?mode=air&trail=sky&stop=0)。在封面点「选楼参观」进入 29 栋楼的三维剖面，或从[立德楼①步行到 201](../zhuhai-no1/index.html?mode=inside&room=立德楼①&to=201)。按 V 选房间、过道、楼梯口和连廊。到[艺体楼五层中央走廊](../zhuhai-no1/index.html#pin=36/5/c2)按 N 可沿走廊往返，Page Up 或 Page Down 沿梯换层，Shift + I 步行出楼。[逐层直达清单](../zhuhai-no1/FLOORS.md)收录 121 个楼层，含屋面、看台和塔楼。

[三条无人机航线](visits.html#flights)　从 60 个地标任选起点。左右滑动实机照片或点箭头换景，可直接从选中的地标起飞、步行。有室内场景的地点还可点“进楼”。预览图只在打开航线页时加载。选点后，下方的“实景对照”会跟着切换。点带时间的链接可对照视频中的相应片段，旁边的图文资料还可查看建筑沿革或校区图。外部网站可能需要登录。按 V 开始巡航、悬停或继续，地图蓝色虚线标出整圈航路。用方向或拖动接管。巡航时按 G 会到达当前标注的地标，按 U 回到起飞位置。自由飞行时按 G 在附近落地。

| 校区 | 地标数 | 一圈约需 | 建议从这里开始 |
| --- | ---: | ---: | --- |
| 沙河 | 14 | 2 分 34 秒 | [主楼广场上空](../uestc-shahe/index.html?mode=air&trail=sky&stop=1)　落地后去[南门导览图](../uestc-shahe/index.html?mode=walk&stop=43)，点牌面选目的地。 |
| 紫金港 | 22 | 5 分 41 秒 | [艺博馆上空](../zju-zijingang/index.html?mode=air&trail=sky&stop=4)　看屋顶采光带，落地后走上台阶，到二楼方闻馆读书。 |
| 玉泉 | 24 | 4 分 45 秒 | [三教上空](../zju-yuquan/index.html?mode=air&trail=sky&stop=26)　进[八角厅](../zju-yuquan/index.html?mode=inside&room=第三教学大楼)绕行一圈，或在光学演示教室按 L 调整物距。 |

从[沙河网球场边线](../uestc-shahe/index.html?mode=walk&stop=48)绕过分隔网，沿指路箭头去[乒乓球场](../uestc-shahe/index.html?mode=walk&stop=47)。在[紫金港古籍馆南院](../zju-zijingang/index.html?mode=walk&stop=117)沿中轴穿过亭子入馆，按 V 到晓风书屋。两侧的[成均苑 4 幢](../zju-zijingang/index.html?mode=inside&room=成均苑4幢)和[成均苑 7 幢](../zju-zijingang/index.html?mode=inside&room=成均苑7幢)分别开放了报告厅和研学空间。

在[紫金港蒙民伟楼](../zju-zijingang/index.html?mode=walk&stop=115)，从圆厅旁穿过架空连廊，点两排路牌的地名就能指路到[东院](../zju-zijingang/index.html?mode=walk&stop=116)或智云实验室。到[玉泉曹光彪主楼前庭](../zju-yuquan/index.html?mode=walk&stop=74)，可从铭牌两侧登上平台，点路牌选东楼或西楼。

## 四季漫步

选一幅实机画面，直接从图中的地标开始步行。到达后，按 J 和 H 可在相同位置比较不同时段和季节。按 U 放飞无人机或返航。自由飞行中按 G 就近落地，步行时按 G 回到列车。图片来自游戏实时渲染，取景依据和近似处理见各校说明。

| 华科 · 春日清晨 | 紫金港 · 盛夏黄昏 |
| --- | --- |
| [![春日清晨的华科 · 南门中轴](../hust-coaster/assets/spring.jpg)](../hust-coaster/index.html?mode=walk&stop=1&season=spring&time=dawn&weather=0) | [![盛夏黄昏的紫金港 · 启真湖](../zju-zijingang/assets/summer.jpg)](../zju-zijingang/index.html?mode=walk&stop=24&season=summer&time=dusk&weather=0) |
| **沙河 · 深秋白昼** | **玉泉 · 冬夜飘雪** |
| [![深秋白昼的沙河 · 银杏林](../uestc-shahe/assets/autumn.jpg)](../uestc-shahe/index.html?mode=walk&stop=12&season=autumn&time=day&weather=0) | [![冬夜飘雪的玉泉 · 大草坪](../zju-yuquan/assets/winter.jpg)](../zju-yuquan/index.html?mode=walk&stop=3&season=winter&time=night&weather=4) |

## 乘车和下车

1. 选择上车，用 **空格** 或开始按钮发车。再按一次暂停。速度面板可选 **0.25–2 倍随坡变速** 或 **5–160 km/h 目标时速**。按 + / − 微调。开启弯道缓速时，急转弯前会临时降速。左右方向键跳转五秒。
2. 默认一直循环，**N** 切换到单圈。在循环模式下，经过起点后圈数加一，镜头沿相同方向继续前进。**X** 结束并返回封面。
3. 按 **G** 预约前方最近的可停车站，按钮会显示站名和剩余距离。到站前逐渐减速，停稳约半秒后自动下车。再次按 G 可以取消预约。离站点过近、来不及平稳刹车时，会预约下一处。接近圈末时，起点同样要留出制动距离。预约到下一圈后若在跨圈前切成单圈，改在终点下车。暂停在站点可直接下车。
4. **Shift + G** 或速度面板的“就地下车”会在附近寻找安全落点。步行时按 G 回到列车。乘车时可拖动环顾、双指或滚轮变焦，按 **R** 回正。常规视角保持地平线水平，速度面板可另选电影运镜。
5. **C** 选择本校区、同校双区、全部六区，或按点击顺序自选校园。选好后点“跨校区循环”采用当前线路，点“先去…”可直接换乘。每个校区各跑一圈再换场，最后回到第一个校区。预约下车优先。换场前 3 秒可点“留在本校区”或按 **Esc**，改为本校区循环。跨城段不模拟真实交通。在单圈停车模式下不换场，重新选线会切回循环。
6. 点天气图标组合时段、季节和天气。**J** 轮换清晨、白天、黄昏、夜晚，**H** 轮换春夏秋冬，**Y** 轮换晴朗、多云、晨雾、小雨、飘雪、晚霞和星夜。晚霞、星夜是带时段的预设。季节会改变花叶、草地与树冠。降雪需单独选择。

## 走进校园

| 场合 | 操作 |
| --- | --- |
| 步行 | WASD 或左摇杆移动，Shift 快走，拖动转向。围墙和建筑阻止穿行，从开口进出。 |
| 地图 | M 打开，选择地标或地面，点“指路”。点方向提示对准下一处路标。V 切换沿路走，WASD 或摇杆可接管。也可直接到访、就近乘车或航拍。 |
| 室内 | 找到有门图标的楼，按 I 进出。E 就座和起身，K 开关灯，L 换板书。进阅览室坐下，点书页或按 L 翻页，M 查看相关地标。 |
| 空中 | 在室外或列车上按 U 放飞，WASD 平移，E / Q 升降，Shift 加速，T 俯视，O 环绕。移动或拖动可恢复手动飞行。U 返航，G 在附近可走的地面降落。 |
| 留影 | P 保存 JPEG，可选原始尺寸、长边 1920 或 3840 像素，尺寸受显卡上限和总像素数约束。Z 隐藏或恢复界面，B 配乐，F 全屏，? 帮助。 |

### 在食堂和寝室之间走一圈

[校园生活](visits.html#walks?trail=life)可以从 16 站任选起点。在站牌处按 V 走向下一站，方向键或摇杆随时接管。餐厅一层直接走进去，沿主通道到窗口，横穿餐厅能从另一道门走回广场。桌上有书的地方按 E 坐下，按 L 翻页，再按 E 起身。

| 路线 | 从哪儿走 | 实走约 |
| --- | --- | --- |
| [沙河](../uestc-shahe/index.html?mode=walk&trail=life&stop=10) | 阳光餐厅、万友餐厅、东门导览图、北区 13 栋和 14 栋 | 533 米 |
| [紫金港](../zju-zijingang/index.html?mode=walk&trail=life&stop=16) | 学生大食堂一楼西侧，青溪、丹阳、蓝田和紫云的四种寝室 | 895 米 |
| [玉泉](../zju-yuquan/index.html?mode=walk&trail=life&stop=35) | 四食堂、学生 12 舍、8 舍、一食堂、西迁之路石雕、二食堂 | 810 米 |

宿舍按 I 进出。在有上铺的房间点床梯、护栏或床垫，或按 X 上床。点“下床”、再按 X 或移动就能回到床边。可以直接看[北区 13 栋六人间](../uestc-shahe/index.html?mode=inside&room=北区宿舍13栋&sample=six&view=bunk)、[丹阳 1 舍上下铺](../zju-zijingang/index.html?mode=inside&room=丹阳1舍&view=bunk)和[学生 7 舍四人间](../zju-yuquan/index.html?mode=inside&room=学生7舍&view=bunk)。房型和公共设施是按公开资料制作的示意，床位不对应实际入住安排。

### 从街道走进楼里

在沙河、紫金港、玉泉，按 M 可以搜索楼名，或者只看教学楼、图书馆、宿舍。选中地点后可直接进入，也可点“指路”再按 V 走到楼前。对准门往前走、点门或按 I 都能进楼。点具体的椅子可以就座，点窗帘可以开合，书桌上的电脑能打开地图。出门可走回门口、点出口或按 I、G。宿舍使用样板间，部分楼栋共用布局。

| 校区 | 教学、研讨与报告厅 | 馆舍 | 学生宿舍 | 建议路线 |
| --- | --- | --- | --- | --- |
| [沙河](../uestc-shahe/README_cn.md#楼内参观) | 15 | 1 | 14 | 从[主楼广场](../uestc-shahe/index.html?mode=walk&stop=42)走上台阶，到[馆后花园](../uestc-shahe/index.html?mode=walk&stop=24)坐下读书，再从后门走进图书馆。 |
| [紫金港](../zju-zijingang/README_cn.md#楼内参观) | 29 | 5 | 52 | 在[北一教学楼](../zju-zijingang/index.html?mode=inside&room=北一教学楼)看阶梯教室，出门后环绕北教学区，再往启真湖找基础馆。 |
| [玉泉](../zju-yuquan/README_cn.md#楼内参观) | 21 | 1 | 28 | 从[碧玉池](../zju-yuquan/index.html?mode=walk&stop=31)走到图书馆，经草坪去第一教学大楼。 |

[沙河主楼](../uestc-shahe/index.html?mode=inside&room=沙河主楼)按校史中的 90 座大教室搭建。走上后排，按 E 入座，按 L 看三块玻璃黑板交替滑动。去[紫金港北二](../zju-zijingang/index.html?mode=inside&room=北二教学楼)或[北三](../zju-zijingang/index.html?mode=inside&room=北三教学楼)上水岸观察课，点屏幕换图。按 M 选中课件里的码头、阳明桥或湖心岛，再选择步行或航拍。在[玉泉七教 304](../zju-yuquan/index.html?mode=inside&room=第七教学大楼)点应答器或按 V 打开三道校园问答。按 1、2、3 选择，L 换题，M 在地图上选中地点。

[紫金港农医馆](../zju-zijingang/index.html?mode=inside&room=农医图书馆)进门看中庭，沿右侧楼梯上二楼，也可以按 V 切到窗廊。沿书架走到尽头再右转，就能从侧门走到露台。木桌旁按 E 阅读，点左右页可前后翻。天气和季节变化时，窗外会同步显示校园。地图可搜「农医馆露台」。

[沙河图书馆一楼](../uestc-shahe/index.html?mode=inside&room=沙河图书馆)能从临街石阶穿行到[馆后花园](../uestc-shahe/index.html?mode=walk&stop=24)，也能反向进馆。沿右侧地毯去独立研修室，沿窗边可以找一把彩色高背椅阅读。走穿另一侧的门会到达相应的室外门廊，按 I 或点「出楼」会回到进馆的位置。

[主图书馆](../zju-zijingang/index.html?mode=inside&room=主图书馆)　从东门直走可穿到西门。右侧石阶上二楼求知荐读区，左转走木扶手楼梯到三楼书库。点陈列台上的封面读校园导览，按 M 在地图上定位。按 V 去六楼观通堂，按 I 回到进馆的一侧。

[玉泉馆 200 流通借阅大厅](../zju-yuquan/index.html?mode=inside&room=玉泉图书馆)的两层书库用楼梯相连。进楼后右手边是导览架，左手边是借还台和楼梯。点封面就地阅读，按 M 可在地图上看书中的地点。图书馆窗外就是馆前草坪。

[紫金港基础馆](../zju-zijingang/index.html?mode=inside&room=基础图书馆)有一座可步行的 32 级旋梯，连接两层自习室和阅览区。三校区另有四处可从楼层牌前往的阅览空间。点楼层牌或按 V 到[沙河四楼阅览区](../uestc-shahe/index.html?mode=inside&room=四楼阅览区)、[紫金港观通堂](../zju-zijingang/index.html?mode=inside&room=观通堂)、[紫金港晓风书屋](../zju-zijingang/index.html?mode=inside&room=晓风书屋)或[玉泉报刊阅览室](../zju-yuquan/index.html?mode=inside&room=报刊阅览室)。观通堂两侧有可以上下的楼梯。到报刊架前点封面，就能阅读相应地标的导览。再次按 V 返回阅览区。四处阅览空间和各自馆舍共用室外入口。

到[沙河欣苑](../uestc-shahe/index.html?mode=inside&room=欣苑2幢&sample=six)进门左转看六人间的盥洗台，再按 V 比较三、四人间的楼层共用卫浴。在[澄月学园 5 舍](../zju-zijingang/index.html?mode=inside&room=澄月学园5舍)点门牌或按 V，切换单人、双人样板间。去[玉泉 23 舍](../zju-yuquan/index.html?mode=inside&room=学生23舍)可以从起居区走进卧室，在窗边坐下，点电脑回到地图上的同一栋楼。

到[沙河学术报告厅](../uestc-shahe/index.html?mode=inside&room=学术报告厅)在会议桌边落座，走进[玉泉科学馆](../zju-yuquan/index.html?mode=inside&room=邵逸夫科学馆)看弧形吊顶，或从[永谦小剧场](../zju-yuquan/index.html?mode=inside&room=永谦学生活动中心)的侧廊登台。

从[启真湖码头](../zju-zijingang/index.html?mode=walk&stop=106)出发，沿岸经阳明桥去[湖心岛](../zju-zijingang/index.html?mode=walk&stop=108)看黑天鹅。到玉泉可从学生宿舍旁的[西迁之路石雕](../zju-yuquan/index.html?mode=walk&stop=70)开始，步行前往永谦学生活动中心。

在[紫金港东教长廊](../zju-zijingang/index.html?mode=walk&stop=101)可以从北口一直走到南口。到[临水报告厅](../zju-zijingang/index.html?mode=inside&room=临水报告厅（咏曼阁）)选座，点大屏或按 L 换页，按 M 在地图上找到画面中的景点。

从[求是书院铜门楼](../zju-zijingang/index.html?mode=walk&stop=103)向南走，沿石阶进入[求是大讲堂](../zju-zijingang/index.html?mode=inside&room=求是大讲堂)。在[紫金港剧场](../zju-zijingang/index.html?mode=inside&room=水上小剧场)沿过道走到池座前方，向任一侧转弯，靠墙上楼看舞台。

[海纳苑 4 幢门前](../zju-zijingang/index.html?mode=walk&stop=112)能看见理学部大楼的玻璃拱门，向后走可穿过草坪和独立石拱门。到[物理学院 215 厅](../zju-zijingang/index.html?mode=inside&room=海纳苑)看凌星时恒星亮度的变化，或到[玉泉曹光彪东楼](../zju-yuquan/index.html?mode=inside&room=曹光彪东楼)看图像采样。在[地学院展厅](../zju-zijingang/index.html?mode=inside&room=海纳苑1幢)点岩石、沙盘或墙上展柜，可打开对应图解。点“看图解”或“看大屏”即可展开投影，也可按 V。点画面或按 L 翻页，左右方向键切换上一页和下一页。可放大拖动，再按 V 或 Esc 回到原位。按 M 可在地图上找到课件提到的地点，未指定地点时会选中当前教学楼。

点普通教学楼走廊的展板，在地图上查看对应景点。进入[玉泉一教信电与机械展廊](../zju-yuquan/index.html?mode=inside&room=第一教学大楼)后，按 V 打开演示。拖动滑块看看电容充电曲线和曲柄滑块的变化，按 Esc 返回。到[玉泉一食堂](../zju-yuquan/index.html?mode=walk&stop=33)可从西门步入餐厅，坐下读书后从北门离开。走到[紫金港网球气膜馆](../zju-zijingang/index.html?mode=walk&stop=34)可直接穿行，沿[银泉学园学生街](../zju-zijingang/index.html?mode=walk&stop=96)可找到过河步桥。

这三个校区的直达链接可以用 `?mode=inside&room=楼名` 指定地点，也可以用 `?mode=inside&kind=library` 进入图书馆。类型还可选 `classroom` 或 `dorm`。

**可以直接打开的位置**　[北部宿舍区步行](../uestc-campus/index.html?mode=walk&stop=17) · [西南角乘车](../uestc-campus/index.html?mode=ride&t=267&play=1) · [环绕图书馆](../uestc-campus/index.html?mode=air&stop=12&orbit=1) · [厚德楼阶梯教室](../zhuhai-no1/index.html#hd2Lecture) · [东九楼](../hust-coaster/index.html?mode=inside&stop=11)

直达链接中，`stop` 从 0 开始，顺序为 `site.js` 中的车站与附加地标，也可以用 `place` 指定地名。直接步行、进楼时，列车在对应站点或距步行景点最近的轨道位置等候。乘车用 `t` 指定原速秒数，用 `play=1` 发车。用 `weather=0` 至 `weather=6` 指定上面的天气。时段可选 `time=dawn|day|dusk|night`，季节可选 `season=spring|summer|autumn|winter`。

**联游链接**　[成电双区](../uestc-campus/index.html?mode=ride&line=school&play=1) · [浙大双区](../zju-zijingang/index.html?mode=ride&line=school&play=1) · [全线](../uestc-campus/index.html?mode=ride&line=all&play=1) · [华科至沙河再到玉泉](../hust-coaster/index.html?mode=ride&line=hsy&play=1)。自选串由 q 清水河、s 沙河、h 华科、p 紫金港、y 玉泉、z 珠海一中组成，要包含当前校区。空串或错误线路回到本校区。

## 场景与资料

依据校园图、学校资料、地图轮廓、卫星影像和实拍对照制作。模型中的建筑高度、围墙开口、室内和植被含有估算。轨道、无人机与跨城线路只用于游戏。华科主校区按可行走地面展开，用围墙、坡度、建筑和水体限制通行。各自的取景依据、许可与差异见[清水河](../uestc-campus/SOURCES.md)、[珠海一中](../zhuhai-no1/SOURCES.md)、[华科](../hust-coaster/SOURCES.md)、[沙河](../uestc-shahe/SOURCES.md)、[紫金港](../zju-zijingang/SOURCES.md)、[玉泉](../zju-yuquan/SOURCES.md)。

### 程序结构

- [journey.js](journey.js) 管理乘车、下车、步行、室内及无人机间的切换。[carriage.js](carriage.js) 处理时间与路程，结合前方转角控制车速。[service.js](service.js) 管理跨圈、预约、制动和停车，四幅画也使用这份逻辑。[lines.js](lines.js) 负责参加联游的校区顺序和交接，每次只保留一张地图。
- [renderer.js](renderer.js)、[geometry.js](geometry.js)、[grove.js](grove.js) 和 [life.js](life.js) 负责渲染、几何、植被和动态景物。[weather.js](weather.js) 提供天气与降水。[Three.js](three.min.js) 依照 [MIT](THREE-LICENSE.txt) 随附。
- [map.js](map.js)、[guide.js](guide.js)、[perimeter.js](perimeter.js)、[flight.js](flight.js)、[indoors.js](indoors.js) 分别服务于地图、指路、围墙、飞行和室内漫游。[places.js](places.js) 让地图与[楼栋目录](visits.js)共用别名、阅览区和房型数据。[doorways.js](doorways.js) 生成外墙入口、门廊和宿舍细节，[study.js](study.js) 按需构建教室、馆舍和样板间，切换布局会释放旧模型。各校的站名、步行落脚点和朝向集中在各自 `site.js`。
- [flyover.js](flyover.js) 让无人机与导览页共用地标顺序、取景方向和高度。每段先沿航线采样地形与屋顶高度，再规划爬升和下降。各站镜头绕地标小幅移动，横滚保持水平。
- [lecture-rooms.js](lecture-rooms.js) 展示海纳苑地学模型、视觉错觉、旋转几何、点阵、聚合物和像素画。[basic-library.js](../zju-zijingang/basic-library.js) 连接基础馆上下两层。讲义和展品为游览设计。
- [reading.js](reading.js) 生成沙河四楼与玉泉报刊阅览室，[guantong.js](../zju-zijingang/guantong.js) 用独立的上下层碰撞网格实现观通堂的回廊和双侧楼梯。[venues.js](venues.js) 为各校报告厅和小剧场提供座椅与投影交互。
- [autumn-line.mp3](autumn-line.mp3) 为本项目用 Sound 生成的原创器乐，播放由用户控制。保留可交互场景、轻量封面和导出脚本，仓库中不附校园成片。

### 复现和检查

从仓库根目录运行。开发工具使用 Python、NumPy、SciPy、Shapely 2、Playwright Chromium 与 Node.js。仅玩游戏无需这些工具。地图转换和轨道生成会写入对应校园的 `assets` 目录。先按各校资料中的范围准备 OSM XML 及 Mapzen Skadi 高程文件。

```powershell
python -B uestc-campus/tools/plan.py qingshuihe.osm
# 珠海一中的模型与路线分开重建，详见下方说明。
python -B campus-ride/tools/relief.py N22E113.hgt.gz N30E103.hgt.gz
python -B uestc-campus/tools/ride.py
python -B zhuhai-no1/tools/ride.py
```

清水河和珠海一中用 `tools/return.json` 与 [circuit.py](tools/circuit.py) 连接返程段。沙河、紫金港和玉泉直接由 [district.py](tools/district.py) 和 [loop.py](tools/loop.py) 生成完整环线。地图校正、地形范围、轨迹和地标分别存在各自的 `tools/map.json`、`tools/route.json`。更换路线后同步核对站点、时长和碰撞边界。华科几何层的生成方法见[单独说明](../hust-coaster/README_cn.md#重建网页资产)。珠海一中从[提供的模型和公开坐标](../zhuhai-no1/SOURCES.md)重建。仅在重做 OSM 粗筛轮廓时使用 plan.py。新轨道还需按[专用流程](../zhuhai-no1/tools/README_cn.md)检查模型净距。

```powershell
python -B campus-ride/tests/browser.py
python -B campus-ride/tests/entries.py
python -B campus-ride/tests/weather.py
python -B campus-ride/tests/seasons.py
python -B campus-ride/tests/seasons.py --phone
python -B campus-ride/tests/updates.py
python -B campus-ride/tests/circuits.py
python -B campus-ride/tests/clearance.py
python -B campus-ride/tests/journey.py
python -B campus-ride/tests/connections.py
python -B campus-ride/tests/itinerary.py --full
python -B campus-ride/tests/itinerary.py --phone
python -B campus-ride/tests/ramble.py
python -B campus-ride/tests/patrol.py
python -B campus-ride/tests/ramble.py zju-zijingang
python -B campus-ride/tests/patrol.py --campus zju-yuquan
python -B campus-ride/tests/interiors.py --all-doors
python -B campus-ride/tests/directory.py
python -B campus-ride/tests/residences.py --each
python -B campus-ride/tests/trails.py
python -B campus-ride/tests/frames.py
python -B campus-ride/tests/tours.py
python -B campus-ride/tests/grounds.py
python -B campus-ride/tests/grounds.py --trail courts
python -B campus-ride/tests/grounds.py --trail life
python -B campus-ride/tests/dining.py
python -B campus-ride/tests/bunks.py
python -B campus-ride/tests/lake.py
python -B campus-ride/tests/foothill.py
python -B campus-ride/tests/courts.py
python -B campus-ride/tests/rare.py
python -B campus-ride/tests/agri.py
python -B campus-ride/tests/stacks.py
python -B campus-ride/tests/passage.py
python -B campus-ride/tests/forecourts.py
python -B campus-ride/tests/lectures.py
python -B campus-ride/tests/flyovers.py
python -B campus-ride/tests/flyovers.py --full
node zhuhai-no1/tests/traverse.cjs --all
python -B zhuhai-no1/tests/anchors.py
python -B zhuhai-no1/tests/views.py
python -B campus-ride/tests/flyovers.py --campus zhuhai-no1 --full
python -B ../web-projects/portal/tests/sights.py --guides
python -B ../web-projects/portal/tests/sights.py --mobile
```

[景点直达测试](https://github.com/Etherealnymph/web-projects/blob/main/portal/tests/sights.py) 从真实的本地卡片读取入口。`--guides` 同时遍历校区和画卷的逐站链接，`--mobile` 使用手机触屏视窗。

[浏览器测试](tests/browser.py) 和 [直达测试](tests/entries.py) 覆盖键鼠、触屏、教室、阅览室、拍照与模式切换。[天气测试](tests/weather.py) 包含小屏横竖屏。[线路测试](tests/circuits.py) 覆盖 130 个站点、5 档速度与 3 种镜头设置，共 1,950 次停车模拟。另测 180 组在圈末约 1 米处预约、保持循环或改为单圈的情况。[通行测试](tests/clearance.py) 检查轨道净空、步行、墙体碰撞与无人机环绕。[全程测试](tests/journey.py) 使用浏览器的真实动画帧，对单圈各段检查时间推进、水平视野与镜头变化。

[季节与时段测试](tests/seasons.py) 遍历每个校区的 16 个组合，检查雨雪、无人机视角和刷新后的选择。[换乘测试](tests/connections.py) 将华科、紫金港、沙河编为自选线路，检查预约下车优先、定速、换乘提示和取消换乘。[版本测试](tests/updates.py) 模拟断网、超时、重试、错误项目编号和新版本。

### 验收方法

用 [跨区测试](tests/itinerary.py) 的 `--full` 在 Chromium 中从清水河发车，依次通过沙河、华科主校区、紫金港、玉泉、珠海一中并返回清水河。本地 1× 联游实测经过 130 个不同车站，包含换场用时约 28 分钟。总时长随本机加载速度变化。去掉 `--full` 可只验每圈末尾及换场。

[航拍测试](tests/flyovers.py) 检查三校区五种屏幕、悬停、接管、到访和返航。加 `--full` 后按顺序飞完三圈，检查每个地标、转向速度、横滚、边界和屋顶净空。[门前步行测试](tests/forecourts.py) 从沙河南门步行进校，穿过北区文化长廊并走进 12 栋，点击沙河三座导览图及路牌，另从艺博馆上空到访广场，沿台阶走进方闻馆。`--stop 74` 检查曹光彪主楼台阶与路牌，`--stop 115` 贯通蒙民伟楼双院和南北口。

[目录测试](tests/directory.py) 检查 166 栋楼的 539 个链接，包括进楼、门前、环绕、另一侧入口、附属空间和样板间。另检查 12 条步行路线的 59 个起点、60 组空中与步行入口和航拍预览的 31 个进楼链接。还会检查小屏显示、别名、刷新和后退。

[宿舍测试](tests/residences.py) 加 `--each` 后逐栋从楼外走到窗边或阳台，再返回楼外。三校共 94 处宿舍入口，其中 32 处可以走上阳台。[长廊测试](tests/weixue.py) 从西教两侧走楼梯、看展板、试座。[庭院与沿途建筑测试](tests/wings.py) 走过沙河两座系楼、紫金港湖西院落和玉泉教四 119 自习室。[取景测试](tests/frames.py) 检查实机图的落点及旧链接。

[风景步行测试](tests/grounds.py) 实际走过[沙河球场](../uestc-shahe/index.html?mode=walk&stop=48&trail=grounds)、[成均苑](../zju-zijingang/index.html?mode=walk&stop=117&trail=grounds)和[玉泉西门山径](../zju-yuquan/index.html?mode=walk&stop=8&trail=grounds)，按游戏里程表依次约为 471 米、301 米、1.18 公里。检查进楼、停步、读书和返航后的路线进度。用 `--camera 目录` 可保存游戏相机的沿途取景。加 `--trail courts` 走庭院路线，沙河、紫金港和玉泉三圈分别约 873、397 和 530 米。

[生活区测试](tests/grounds.py) 加 `--trail life` 走完三圈，从食堂桌边继续指路，中途上床、进楼和试飞。[餐厅测试](tests/dining.py)检查 10 道门及 30 条直线路径，实际从三处站点进门、到餐窗、换门离开并起飞返航。[上铺测试](tests/bunks.py)覆盖十种寝室布局，点床栏上床，检查书桌视线、窗帘、灯光和回到门外的位置。

[地图选线测试](tests/trails.py) 从列车调出地图，切换五种路线，在六种屏幕尺寸下逐个点按地图编号，选择中途起点，检查步行、进楼、无人机起飞和回到列车的时间。预览和出发逻辑见 [trails.js](trails.js) 和 [journey.js](journey.js)。

[短线步行测试](tests/tours.py) 从沙河、紫金港、玉泉各自的入口出发，依次走到 5、4、5 个地点，进楼参观后走回起点。按游戏里程表，三条环线分别约 1.53、1.65、2.26 公里。路线长度随实际走法略有变化。

[沙河球场测试](tests/courts.py) 从列车下车，沿网球场、乒乓球场和篮球场步行，检查球网、球台与返航。[成均苑测试](tests/rare.py) 穿过月洞门和亭子，查看古籍馆、晓风书屋的窗景与坐席，再去经济学院研学空间点书翻页。

[玉泉山路测试](tests/foothill.py) 在列车上预约西区球场下车。走到球场边线放飞无人机，经西门登上[茶园眺望点](../zju-yuquan/index.html?mode=walk&stop=75)，再沿山路返回。全程约 1 公里，检查步道起伏、护栏和两次返航。

[农医馆测试](tests/agri.py) 走完中庭、上下楼梯、阅览室、窗廊和露台，检查三种视窗下的入座、触控翻页、上下楼和出楼后起飞。

[启真湖测试](tests/lake.py) 从北岸码头走到阳明桥和湖心岛，检查浮道、护栏、步行边界、水鸟动作以及三次起飞返航。

[教学空间测试](tests/lectures.py) 从门前步行入内，检查大屏放大、换页、地图联动和原座位返回。对紫金港和玉泉的 10 个教学空间，从 900 个座位各检查屏幕上 5 个点的可见性，并走进沙河学术报告厅和玉泉读书角。`--campus zju-zijingang --stop 109` 从中间过道点按九件展品并核验翻页。用 `python -B campus-ride/tests/forecourts.py --stop 112` 可重复海纳苑无人机降落、穿越草坪与拱门、入楼和返回的检查。

[穿馆测试](tests/passage.py) 从沙河馆两面步行穿过大厅，走进玻璃研修室，坐在弧形灯下翻书，再到花园起飞和返航。紫金港主馆部分从东门进馆，走完三层，逐本打开九本导览，在西门起飞，再从西侧穿回东门。可加 `--campus uestc-shahe` 或 `--campus zju-zijingang` 单独运行。

[书库测试](tests/stacks.py) 步行进入[玉泉图书馆](../zju-yuquan/index.html?mode=inside&room=玉泉图书馆)，走上下层楼梯，点封面、翻页，从展架走到临窗书桌，再进报刊室、出馆和起飞返航。

[室内测试](tests/interiors.py) 检查三校区的地图搜索、入口朝向、门口进出、样板间切换、触控操作和玉泉馆前草坪通行。`--all-doors` 逐个点开 166 处入口，另测玉泉三教两侧楼梯、回廊、透镜成像、图书馆台阶、紫金港基础馆旋梯与玻璃自习室、主馆东西门出入、求是大讲堂中轴和两处院落、剧场楼梯与 32 排座位的投影视线。沙河主楼、北二、北三和玉泉七教还会逐座检查到主屏的视线，并实测滑动玻璃黑板、课件选点和横竖屏答题。下列步行和无人机脚本也支持 `uestc-shahe`、`zju-zijingang`、`zju-yuquan`。步行路线依次为 34、55、40 段，途中用键盘、地图和沿路走交替操作。

[华科步行环游](tests/ramble.py) 实际上车、预约、下车，先手动行走，再逐段使用地图指路与“沿路走”，最后放飞并返航。过程不改写位置或加快时钟。默认路线约 11.2 公里，耗时 22 分钟左右。另有一条经过东九湖与东九楼的 [24 段步行路线](../hust-coaster/README_cn.md#走一圈的路线)，实测约 11.9 公里。[无人机巡游](tests/patrol.py) 以键盘沿西围墙、喻家山、喻家湖、韵苑、东校区图书馆和东九楼飞行。两者默认不留截图。

重走上面 24 段的浏览器测试可在 `web-assets` 目录运行。

```powershell
python -B campus-ride/tests/ramble.py --stops 19 17 18 20 21 22 23 24 25 26 28 27 29 30 31 12 11 9 8 7 6 4 3 1
```

可选的[离线渲染脚本](tools/render.py) 需要 FFmpeg 或 imageio-ffmpeg。支持清水河与珠海一中。默认渲染 2560 × 1440、30 fps，配乐按原速循环。`--preview` 生成 768 × 432、10 fps 样片，`--start` 和 `--seconds` 可限制片段。

```powershell
python -B campus-ride/tools/render.py uestc-campus "$env:TEMP\campus-preview.mp4" --preview --start 225 --seconds 3
```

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
