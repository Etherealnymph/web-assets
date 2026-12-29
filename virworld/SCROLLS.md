# 画境漫游

[进入画境](paintings.html) · [七处景点](https://etherealnymph.github.io/web-projects/portal/sights.html) · [返回澜港](index.html) · [扫描图、音效与署名](README_cn.md#源码与署名)

四幅手卷各有一条可以反复乘坐的云轨。沿线共有 **33 站、10 处可进建筑、8 个渡口、7 处题跋、12 枚地标印记**。直接用新版浏览器打开 [paintings.html](paintings.html) 即可。请将 `virworld` 和 `campus-ride` 放在同一父目录下，保留原有子目录。

| 画卷 | 站点 | 虚拟轨长约 | 1× 每圈约 | 直达 |
| --- | ---: | ---: | ---: | --- |
| [千里江山图](paintings.html?scroll=jiangshan) | 7 | 809 m | 01:45 | [乘车](paintings.html?scroll=jiangshan&mode=ride&play=1) · [步行至云水桥亭](paintings.html?scroll=jiangshan&mode=walk&stop=2) · [进青岚书斋](paintings.html?scroll=jiangshan&mode=inside&stop=4) · [环绕主峰飞瀑](paintings.html?scroll=jiangshan&mode=air&orbit=1&stop=5) |
| [富春山居图](paintings.html?scroll=fuchun) | 8 | 912 m | 01:57 | [乘车](paintings.html?scroll=fuchun&mode=ride&play=1) · [步行至芦滩垂钓](paintings.html?scroll=fuchun&mode=walk&stop=2) · [进富春山居](paintings.html?scroll=fuchun&mode=inside&stop=1) · [环绕江上草亭](paintings.html?scroll=fuchun&mode=air&orbit=1&stop=4) |
| [洛神赋图](paintings.html?scroll=luoshen) | 8 | 710 m | 01:30 | [乘车](paintings.html?scroll=luoshen&mode=ride&play=1) · [步行至洛水初逢](paintings.html?scroll=luoshen&mode=walk&stop=1) · [进洛水赋馆](paintings.html?scroll=luoshen&mode=inside&stop=2) · [环绕洛川送别](paintings.html?scroll=luoshen&mode=air&orbit=1&stop=5) |
| [清明上河图](paintings.html?scroll=qingming) | 10 | 2176 m | 02:30 | [乘车](paintings.html?scroll=qingming&mode=ride&play=1) · [步行至虹桥](paintings.html?scroll=qingming&mode=walk&stop=3) · [进孙羊正店](paintings.html?scroll=qingming&mode=inside&stop=5) · [环绕虹桥](paintings.html?scroll=qingming&mode=air&orbit=1&stop=3) |

| [晚霞中的云水桥](paintings.html?scroll=jiangshan&mode=ride&stop=2&weather=5&play=1) | [富春江上泛舟](paintings.html?scroll=fuchun&mode=boat&stop=2) |
| --- | --- |
| ![青绿群山间的长桥和倒影](art/views/jiangshan.jpg) | ![渡口的渔船与岸边松树](art/views/fuchun.jpg) |
| [洛水初逢](paintings.html?scroll=luoshen&mode=walk&stop=1) | [夕照虹桥](paintings.html?scroll=qingming&mode=air&stop=3&orbit=1&weather=5) |
| ![持扇的洛神与水纹](art/views/luoshen.jpg) | ![虹桥下穿行的漕船](art/views/qingming.jpg) |

## 第一次游览

- **先乘车。** 卷首点“乘云轨”。空格启停，+ / − 调速，范围 0.25 至 2 倍。点当前倍速可还原到 1 倍、隐藏轨道或就地下车。拖动环顾，L 回正。默认循环，N 可改成单圈，X 结束乘坐。
- **在下一站下车。** 按 G 预约，再按一次取消。车辆逐渐减速，停稳后自动切到第一人称步行。来不及在眼前停稳时，会显示实际预约的下一站。接近圈末也按制动距离选站，必要时驶入下一圈再停。若在跨圈前切成单圈，则改在终点下车。Shift + G 可即刻在附近步行。步行时按 G 回到云轨。
- **找一处建筑。** WASD 或方向键移动，Shift 加速，拖动转向。I 进出建筑。靠近题跋、地标或渡口，按 E 阅读、收录或登船。触屏也可按住方向键并同时拖动转向。
- **看画与取景。** O 打开原卷，选择下方图段，点“同屏对照”。左侧或上方是按当前天气绘出的三维视角，另一侧保留手卷的构图。点击“我的视角”，对照图会保留打开原卷前的位置、朝向和画幅。在此状态下可切换图段寻找对应景物。点击“导览视角”恢复该段的推荐构图。按原卷上的 + / −、双指或 Ctrl + 滚轮缩放，拖动平移。关闭可回到刚才的位置。点“到此漫游”可直接步行到所选地点，泛舟时请先登岸。
- **换天气和时段。** 天气图标或 Y 可选晴朗、多云、晨雾、小雨、飘雪、晚霞、星夜。T 轮换日光、暮色和月夜。M 开关环境声，H 隐藏与恢复界面，P 保存无操作面板的 PNG。设置里可以调整画质、主题、字号、滑动方向和新窗口大小。
- **放飞无人机。** U 在当前位置放飞或返航。WASD 平移，E / Q 升降，J 俯拍，R 环绕地标，移动或拖动接管。G 在附近降落。V 可直接切换飞行与步行。
- **泛舟。** 选“泛舟”到最近渡口，再按 E 登船。W / S 前进或倒退，A / D 控制船头，Shift 加速。拖动环顾两岸，L 回正。C 或点“跟船”切至船尾视角，再按一次回到船上。桥前会自动收帆，跟船镜头会拉近，出桥后恢复。靠近任一渡口按 E 登岸。

**直接登船**　从以下站点附近的渡口出发。[烟波野渡](paintings.html?scroll=jiangshan&mode=boat&stop=7) · [芦滩垂钓](paintings.html?scroll=fuchun&mode=boat&stop=2) · [洛川送别](paintings.html?scroll=luoshen&mode=boat&stop=5) · [隔岸观船](paintings.html?scroll=qingming&mode=boat&stop=10)

《千里江山图》和《富春山居图》的桥心有桥墩，请从旁边的桥孔通过。《洛神赋图》可从凌波人物旁边绕行。《清明上河图》可从虹桥中间穿过，注意让行货船。
- **换卷与导览。** 游览时点左上角的画名换卷。F 可查找站点、室内、题跋及作者。展开云轨全线可以从任意车站出发。旅簿保存在当前浏览器。

## 逐站步行

- **千里江山图**　[临江亭](paintings.html?scroll=jiangshan&mode=walk&stop=1) → [云水桥亭](paintings.html?scroll=jiangshan&mode=walk&stop=2) → [溪口水磨](paintings.html?scroll=jiangshan&mode=walk&stop=3) → [青岚书斋](paintings.html?scroll=jiangshan&mode=walk&stop=4) → [主峰飞瀑](paintings.html?scroll=jiangshan&mode=walk&stop=5) → [松下村舍](paintings.html?scroll=jiangshan&mode=walk&stop=6) → [烟波野渡](paintings.html?scroll=jiangshan&mode=walk&stop=7)
- **富春山居图**　[富春山居](paintings.html?scroll=fuchun&mode=walk&stop=1) → [芦滩垂钓](paintings.html?scroll=fuchun&mode=walk&stop=2) → [疏林小桥](paintings.html?scroll=fuchun&mode=walk&stop=3) → [江上草亭](paintings.html?scroll=fuchun&mode=walk&stop=4) → [近水远岫](paintings.html?scroll=fuchun&mode=walk&stop=5) → [夹岸疏林](paintings.html?scroll=fuchun&mode=walk&stop=6) → [浅渚渔筏](paintings.html?scroll=fuchun&mode=walk&stop=7) → [江湾草舍](paintings.html?scroll=fuchun&mode=walk&stop=8)
- **洛神赋图**　[洛水初逢](paintings.html?scroll=luoshen&mode=walk&stop=1) → [洛水赋馆](paintings.html?scroll=luoshen&mode=walk&stop=2) → [洛水凌波](paintings.html?scroll=luoshen&mode=walk&stop=3) → [云车远逝](paintings.html?scroll=luoshen&mode=walk&stop=4) → [洛川送别](paintings.html?scroll=luoshen&mode=walk&stop=5) → [洛川沙洲](paintings.html?scroll=luoshen&mode=walk&stop=6) → [溯流追思](paintings.html?scroll=luoshen&mode=walk&stop=7) → [春林回望](paintings.html?scroll=luoshen&mode=walk&stop=8)
- **清明上河图**　[东郊柳岸](paintings.html?scroll=qingming&mode=walk&stop=1) → [沿河粮船埠](paintings.html?scroll=qingming&mode=walk&stop=2) → [虹桥与过桥漕船](paintings.html?scroll=qingming&mode=walk&stop=3) → [城门楼](paintings.html?scroll=qingming&mode=walk&stop=4) → [孙羊正店](paintings.html?scroll=qingming&mode=walk&stop=5) → [赵太丞家](paintings.html?scroll=qingming&mode=walk&stop=6) → [隔岸市肆](paintings.html?scroll=qingming&mode=walk&stop=7) → [沿河街巷](paintings.html?scroll=qingming&mode=walk&stop=8) → [虹桥西堍](paintings.html?scroll=qingming&mode=walk&stop=9) → [隔岸观船](paintings.html?scroll=qingming&mode=walk&stop=10)

### 直接进屋

点选下面的地名即从室内起步。按 **I** 回到门外，按 **O** 查看原画。开放式桥亭可以直接穿行。桌上的小稿、题字和室内摆设为三维场景补绘。

| 画卷 | 室内入口 | 从这里看 |
| --- | --- | --- |
| 千里江山图 | [临江亭](paintings.html?scroll=jiangshan&mode=inside&stop=1) · [云水桥亭](paintings.html?scroll=jiangshan&mode=inside&stop=2) · [水磨坊](paintings.html?scroll=jiangshan&mode=inside&stop=3) · [青岚书斋](paintings.html?scroll=jiangshan&mode=inside&stop=4) | 从临江亭回望江面，进磨坊看院外的水轮。书案上有青绿山水小稿、分装的石色与圆窗前的白花。 |
| 富春山居图 | [富春山居](paintings.html?scroll=fuchun&mode=inside&stop=1) · [江上草亭](paintings.html?scroll=fuchun&mode=inside&stop=4) | 去竹帘旁看书案上的水墨长卷，再从草亭看两岸的树影。 |
| 洛神赋图 | [洛水赋馆](paintings.html?scroll=luoshen&mode=inside&stop=2) · [洛川水榭](paintings.html?scroll=luoshen&mode=inside&stop=5) | 俯看案头的《洛神赋》字稿，从八角窗和朱红帷饰间转向洛水。从水榭可看见楼船。 |
| 清明上河图 | [孙羊正店](paintings.html?scroll=qingming&mode=inside&stop=5) · [赵太丞家](paintings.html?scroll=qingming&mode=inside&stop=6) | 绕过茶桌看三层酒架，或走近 28 格药柜，看格口的木纹、铜环和药签。 |

画卷的 `stop` 参数与车站按钮上的数字相同，**从 1 算起**。`mode` 可选 `ride`、`walk`、`inside`、`boat`、`air`。乘车可加 `t` 指定原速时间轴秒数，`play=1` 表示直接发车。空中环绕使用 `orbit=1`。天气编号 0 至 6 按上文顺序排列。试试[晚霞下的云水桥](paintings.html?scroll=jiangshan&mode=ride&stop=2&weather=5&play=1)、[雨中泛舟](paintings.html?scroll=fuchun&mode=boat&stop=2&weather=3)或[雪中的汴京药铺](paintings.html?scroll=qingming&mode=inside&stop=6&weather=4)。

## 对照依据

主要视觉依据来自本站已收录的五份手卷图像。原画随游览位置移动视点，三维建筑的背面、室内陈设、立面尺寸、地形纵深、河道流速及环线位置均有创作推演。站名用于导览。模型长度以虚拟世界的米计量，不能据此推断古代建筑尺度或真实距离。

| 画卷与馆藏 | 可观察与比较的细节 |
| --- | --- |
| [故宫博物院 · 王希孟《千里江山图》](https://www.dpm.org.cn/collection/paint/228354.html) | 青绿山体的前后层次、临水村居、桥亭、溪口水磨与长瀑。 |
| [台北故宫 · 黄公望《富春山居图》无用师卷](https://digitalarchive.npm.gov.tw/Collection/Detail/1194?dep=P) | 对照《剩山图》与《无用师卷》的坡岸、松林、舟筏、远山和水面留白。 |
| [故宫博物院 · 《洛神赋图》](https://www.dpm.org.cn/collection/paint/234597.html) | 对照洛神的双环发髻、羽状扇饰、朱红腰裙和披帛，岸上人物的冠帽衣领，以及云车伞盖、牵引队列和楼船。分处多段的叙事被连接成步行与巡游路线。 |
| [故宫博物院 · 张择端《清明上河图》](https://www.dpm.org.cn/collection/paint/228226.html) | 虹桥的拱架、漕船、城门、招幌和店铺。沿河街区约 1.09 公里，来回两岸合为约 2.18 公里的云轨。人物数字可在 814 人与 1,218 人间切换，后者含补绘人群。 |

## 首次发车与连续运行

初始画面使用各卷的本地场景预览。展卷时先编译场景材质、准备河流环境声，再绘制一次出发站视角。静音时跳过音频准备。乘车、步行或飞行启用的声音仍受浏览器的播放权限控制。

河面沿两岸弯曲，在浅水处加入岸边阴影和细涟漪。流畅画质也能看见桥、船和人物的倒影。镜头移出河段后会跳过倒影绘制，缓慢转向时会沿用前一帧的低分辨率倒影。跳转地标或快速转身后再更新，兼顾触屏操作时的流畅度。

汴京街景按街区记录上次可见的构件。镜头运动时，只为进入视野、离开视野或切换远近模型的部分更新绘制数据。行人按街面网格寻找邻居，桥上保留双向通行和避让。近处服饰与远处人影各自只上传当前可见人数所需的数据。

| 画境 | 实测帧数 | 平均帧率 | 95% 帧间隔不超过 | 最长帧间隔 | 首圈覆盖 |
| --- | ---: | ---: | ---: | ---: | --- |
| 千里江山图 | 17,416 | 164.81 fps | 6.2 ms | 72.8 ms | 7 站全部经过 |
| 富春山居图 | 19,505 | 164.96 fps | 6.2 ms | 18.2 ms | 8 站全部经过 |
| 洛神赋图 | 14,981 | 164.95 fps | 6.2 ms | 24.3 ms | 8 站全部经过 |
| 清明上河图 | 23,286 | 154.60 fps | 12.1 ms | 36.4 ms | 10 站全部经过 |

2026-12-27（UTC）使用 RTX 5060 Laptop、Chromium、1440 × 900、均衡画质与 1× 车速，开新页面后点击“乘云轨”。从发车后的首个动画帧开始，持续到第二圈进度超过 0.32 秒。此表统计浏览器动画帧间隔，包含起步和接缝，不计点击前的首次访问、展卷和 GPU 准备时间。四圈共记录 75,188 个帧间隔，经过 33 个站点，镜头最大转速低于 29 度/秒。最长的一次发生在《千里江山图》发车后的头两帧之间。实测表现取决于硬件与负载。没有硬件加速时可先改为流畅画质。

另开 11 个新页面复测发车后的前 32 个帧间隔，其中《千里江山图》5 次，其他三卷各 2 次。《千里江山图》单次最大间隔在 18.3 至 30.2 毫秒之间，11 次复测中最长为 36.5 毫秒。首轮观察到的 72.8 毫秒保留在上表里。

同机同路线的上一轮《清明上河图》为 16,511 帧，平均 109.62 fps。改为按变化更新街区、用街面网格查找邻近行人，并调整室内陈设后，同样约 150.62 秒的行程为 23,286 帧，平均帧率约提高 41%。两次都保留了繁市人群和水面倒影。这个比较只适用于本项目的这两轮测试。

## 复测

HTTP 模式用 [serve.mjs](serve.mjs) 在本机运行，双击时 [boot.js](boot.js) 选择 [offline.js](offline.js)。双击游览时无需安装工具。修改模块后需要同步离线版。[开发依赖](package.json) 固定了 esbuild 0.25.11 和 playwright-core 1.58.0。本目录使用以下命令重建和复测，浏览器测试另需在本机备好 Chromium、Chrome 和 Python Playwright。

```powershell
npm install --no-package-lock
npm run build
python -B tests/geometry.py
npm run test:qingming
npm test
npm run test:laps
```

[几何测试](tests/geometry.py) 覆盖两页的道路、建筑、桥和船。[汴京测试](tests/qingming.cjs) 还检查桥上通行、人群距离、货船避让与街区统计。它用 160 组镜头逐件核对构件可见性、模型精度、颜色与位置，包含转身和连续跳站。[漫游测试](tests/scrolls.cjs) 遍历四条环线，按 33 站 × 5 档车速 × 2 种循环状态模拟 330 次停靠，另测 40 组在距圈末约 1 米时预约、保持循环或改为单圈的情况。实际操作还包括下车、取消预约、无人机、进屋、天气、原卷和设置。十处室内入口用 320 × 872、390 × 844、740 × 360 和 1440 × 900 四种视窗检查室内匾额或挂轴的边界，同时检查正前方的文字是否被建筑挡住。泛舟检查覆盖 8 个码头的登离船、拖动环顾与船头分离、跟船与返航，并加速通过四幅画中的桥孔，检查镜头是否穿过桥面。桌面和触屏均检查断网文件入口。更新服务采用本机模拟响应，覆盖版本号比较、错误提示和重试。`long` 项按真实浏览器时钟从第一圈运行到下一圈，记录镜头、帧间隔与经过的站点。
