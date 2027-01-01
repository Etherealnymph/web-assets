# 校园导览续查记录 · 2027-01-01

上次暂停的起点是[沙河北区小花园](../uestc-shahe/index.html?mode=walk&stop=54)。这处返程卡点已经修复。文中地点编号使用链接的 `stop` 参数，从 0 开始。

## 大学校区上次检查 · 2026-12-30

- **沙河与玉泉**　小花园内一株灌木的碰撞范围压到了返程线。把植株和碰撞范围一起移到路肩。绕过山石、花坛后按 S，已从原来卡住的局部坐标 (15.33, 25.29) 一带走回 (15.53, 22.39)，离起点约 0.17 米。新增往返横向偏移检查。[玉泉泳池](../zju-yuquan/index.html?mode=walk&stop=76)绕行和无人机起降同样通过。
- **三个大学校区的入口和航拍**　沙河 30 处、紫金港 86 处、玉泉 50 处，合计 166 处完成接近、点门、室内交互和返回检查。三圈无人机按 14、22、24 个机位飞完，用游戏拍照键重新生成[航拍预览](visits.html#flights)。目录检查覆盖 539 个链接、12 条路线、59 个起点和 60 对空中与地面位置。
- **整体检查**　六校区 3,620 个落点检查未记录碰撞、卡住或穿墙。在手机视口从清水河出发，跳至各圈末段检查跨区换乘，经沙河、华科、紫金港、玉泉、珠海一中返回清水河。六校区离线版本检查与异常恢复通过。珠海一中另测了桌面和手机操作、首页选楼不重载、横屏排版及图形上下文恢复。
- **离线入口**　更新珠海说明页前，原桌面集合 854/854、移动集合 140/140 通过。更新后单独重跑说明页指向珠海一中的 57 个不同地址，57/57 通过。两轮覆盖有重合，不能相加。

## 珠海一中 · 本地 2.1 · 2027-01-01

[校园](../zhuhai-no1/index.html) · [按楼栋和楼层直达](../zhuhai-no1/FLOORS.md) · [八张实机画面](../zhuhai-no1/assets/visit.jpg) · [版本与依据](../zhuhai-no1/SOURCES.md)

- **来源**　按提供的 1222 / Blender V2.1 包改建，对照[参考校园](http://47.93.228.33/)及作者 V3.18.0 / Web V1.68 的公开目录和路线。公开目录 549 间房全部找到对应位置，艺体楼原包另有 75 个空室。室号为游戏导览号。
- **逐层检查**　29 栋、121 个可选楼层、1,064 个普通定位点和 491 个过道入口。楼层图与实际第一人称位置由 [views.py](../zhuhai-no1/tests/views.py) 核查，151 处指定视角由 [anchors.py](../zhuhai-no1/tests/anchors.py) 核查。阈值、坡度、踏步和引路用同一个模型的多层通行数据。楼栋选择有 30 个入口，至美楼⑤和⑥共享楼体。门内外双向过门测试覆盖 36 个门口。
- **楼梯与连廊**　47 组公开楼梯对照 209 个层高。补记 5 组后共 52 组、231 个楼梯口，含报告厅北门同层高差。179 对相邻梯口、358 条上下行路线，按三种帧间隔共重放 1,074 次。另查 15 组连廊、19 个连廊所在层、49 条折线及按楼层展开的 340 段过道和 90 段宿舍内廊。另补 55 段楼内通道和报告厅 6 条路线。全部 491 段过道往返重放 2,946 次，与楼梯合计 4,020 次。从 1,555 个落点分别引路出楼。
- **现场对照**　从[报告厅北门直梯](../zhuhai-no1/index.html#pin=68/1/4)上到后廊，检查后排两个门、观众席两侧和主席台的六条通路。艺体楼两座楼梯改为沿外窗折返。沿参考站西梯上七层，二至六层可见中央走廊和两排门洞，五层进入一间空室，七楼一排七片羽毛球场。重建后复查两座梯间平台的净高以及过山车越过屋顶时的净距。
- **手动路线**　从[立德楼①端部楼梯](../zhuhai-no1/index.html?stair=2&floor=1)按 W 走上首跑，再按 Page Up 到二楼。V 点 201，步行到教室就座、起身，查看俯视剖面，选点后出楼。按 U 起飞并俯视，再回到列车。也可[从一楼引路到 201](../zhuhai-no1/index.html?mode=inside&room=立德楼①&to=201)。
- **艺体楼与过道**　从[艺体楼首层](../zhuhai-no1/index.html#artsStairs)沿 50 号梯上楼，五层进[502 空室](../zhuhai-no1/index.html#pin=36/5/7)，再回原梯上七层。走到[49 号梯口](../zhuhai-no1/index.html#pin=36/7/0)下至首层。另由[五层中央走廊](../zhuhai-no1/index.html#pin=36/5/c2)西端出发，按 N 走到东端，点「走回去」返程。触屏另查[笃行楼三层梯厅转角](../zhuhai-no1/index.html#pin=219/3/c3)。走廊内可随时用摇杆、WASD 或 Esc 停止引路。
- **地面和空中**　[校门与耕读园](../zhuhai-no1/index.html?mode=walk&trail=grounds&stop=0)、[教学区](../zhuhai-no1/index.html?mode=walk&trail=rooms&stop=38)、[北院](../zhuhai-no1/index.html?mode=walk&trail=courts&stop=4)、[生活区](../zhuhai-no1/index.html?mode=walk&trail=life&stop=20)四圈表显约 1,230、663、405、446 米。[无人机巡航](../zhuhai-no1/index.html?mode=air&trail=sky&stop=0)为 24 景。14 站环线长 2,480 米，原速约 149 秒。稳定前视单独跟随轨道，导览向校内取景。按 0.1 秒间隔抽查全程，加上 72 个地面起点，合计 1,563 处落点。复查 4,344 处围栏采样和 14 处绕飞。24 景无人机环线实飞约 2,471 米，含升降。
- **范围**　逐层表列出本地检查覆盖范围。尚无与在线版对应的原始 GLB，不能据此证明两个模型每个网格或物件一致。校外恢复既有 341 个建筑轮廓、道路和山脊。住宅层数包含估值。
- **主楼和体育馆**　[南门](../zhuhai-no1/index.html?mode=walk&stop=0)往北穿过双塔，走下门廊再倒退返回。地图搜「主楼」选择格致楼①或②，点「走到门口」后从门外继续走。再从[图书馆](../zhuhai-no1/index.html?mode=walk&stop=5)沿两段石阶上体育馆南平台，穿过玻璃门往返。[approaches.py](../zhuhai-no1/tests/approaches.py) 已在桌面 1280 × 800 和触屏模拟 390 × 844 下跑通，进门分别用 W 和摇杆。
- **体育馆西坡道**　从[创美泉](../zhuhai-no1/index.html?mode=walk&stop=4&trail=courts)依次经过厚德楼、图书馆西侧小路和体育馆西坡道，到南平台玻璃门，再沿网球场回到起点。9 站共走 403 米。
- **校外和乘车**　[南门上车](../zhuhai-no1/index.html?mode=ride&t=0&play=1)核对双轨、横枕、支架和校外天际线。下车后检查轨道和投影隐藏。轨道全长约 2,479 米，[净距检查](../zhuhai-no1/tools/clearance.mjs)覆盖 17,142 个乘车视点、103,900 个轨道采样点和 11,869 个支架采样点，未检出与校园模型的碰撞。白天、黄昏、夜晚核对弯道和远景，完整运行 14 站。

## 下次从哪里继续

若有更新素材，先核对[厚德楼②阶梯教室](../zhuhai-no1/index.html#hd2Lecture)、[报告厅东门](../zhuhai-no1/index.html#hallEast)、[艺体楼二层](../zhuhai-no1/index.html?mode=inside&room=艺体楼&floor=2)及[至诚楼阳台](../zhuhai-no1/index.html#chengDeck)。两座梯间和二至六层走廊已有走查记录。若取得对应版本模型，可优先核查艺体楼 75 个空室的隔墙、门牌、教室陈设和宿舍门楼。按[楼层表](../zhuhai-no1/FLOORS.md)选择相邻梯口和连廊，复查两端转角。新模型先验证来源和版本，再适配当前目录。

另有独立的门户归档问题。`web-projects/portal/tests/portal.py` 第 73 行校验整个下载目录，26 个现行 ZIP 都在，历史清单中有 9 个 ZIP 缺失。保留原清单，未改动历史包和校验逻辑。该项不影响本地校园页面。

## 复跑

在 `web-assets/campus-ride` 下使用 Python、Playwright 和 Chromium。脚本默认不留截图。

```powershell
python -B tests/pool.py
python -B tests/clearance.py
python -B tests/interiors.py --all-doors
python -B tests/directory.py
python -B tests/flyovers.py --full
node ../zhuhai-no1/tests/traverse.cjs --all
node ../zhuhai-no1/tests/guide.cjs --both --passages
node ../zhuhai-no1/tests/exit.cjs --all
python -B ../zhuhai-no1/tests/views.py
python -B ../zhuhai-no1/tests/anchors.py
python -B ../zhuhai-no1/tests/approaches.py
python -B ../zhuhai-no1/tests/approaches.py --touch
python -B tests/trails.py --campus zhuhai-no1
foreach ($route in "grounds","rooms","courts","life") {
    python -B tests/grounds.py --campus zhuhai-no1 --trail $route
}
python -B tests/flyovers.py --campus zhuhai-no1 --full
python -B tests/journey.py zhuhai-no1
python -B tests/browser.py zhuhai-no1
python -B tests/itinerary.py --phone
python -B tests/updates.py
```

在 `web-projects` 下重跑整个入口集合。今后增加说明页链接会改变总数。

```powershell
python -B portal/tests/sights.py --scene zhuhai-no1 --guides
python -B portal/tests/sights.py --guides --flights
python -B portal/tests/sights.py --mobile
```

只保留运行资源、实机封面、楼层清单、航拍预览、来源说明和可复跑测试。临时截图、日志、对比副本和临时工具已清理。
