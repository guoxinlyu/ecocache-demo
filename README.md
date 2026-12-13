# EcoCache 手机端 Demo

这是 COMP7608 EcoCache 的可运行切片：用 Expo Go 在 iPhone 上完成地图发现、二维码捕获和生物图鉴。它对应提案里的移动端探索流程，不包含 Django 后端、网页端和真正的大模型检索。

## 架构

应用是单机的。站点资料打在安装包里，收集进度存在手机本地。界面不直接调用定位或相机，而是通过同一份发现状态读写。

```mermaid
flowchart TD
  subgraph ui [界面]
    Map[地图]
    Scan[扫码]
    Collection[图鉴]
    Creature[生物页]
  end

  State[DiscoveryProvider]
  Location[expo-location]
  Camera[expo-camera]
  Storage[AsyncStorage]
  Sites[站点资料 sites.ts]
  Companion[本地伙伴回答]

  Map --> State
  Scan --> State
  Collection --> State
  Creature --> State
  State --> Location
  State --> Storage
  Scan --> Camera
  Creature --> Companion
  Companion --> Sites
  Map --> Sites
```

导航分两层。底层是三个页签：地图、扫码、图鉴。捕获或从图鉴点进一只生物时，再压入生物页。

| 模块 | 文件 | 职责 |
| --- | --- | --- |
| 入口 | `index.ts`、`App.tsx` | 注册根组件，等本地进度读完再显示界面 |
| 导航 | `src/navigation.tsx` | 页签和生物页的路由 |
| 发现状态 | `src/state.tsx` | 定位、锚点、捕获、小测加分、重置 |
| 持久化 | `src/storage.ts` | 把锚点和收集记录存进 AsyncStorage |
| 站点资料 | `src/data/sites.ts` | 三处发现点、生物、资料、小测和二维码编号 |
| 距离 | `src/geo.ts` | 由锚点偏移出坐标，并计算米制距离 |
| 伙伴回答 | `src/companion.ts` | 只在该地点资料里按关键词作答，对不上就拒答 |
| 地图 | `src/screens/MapScreen.tsx` | 当前位置、签到圈、范围内签到 |
| 扫码 | `src/screens/ScanScreen.tsx` | 识别二维码，也接受手动输入编码 |
| 图鉴 | `src/screens/CollectionScreen.tsx` | 收集记录、本地积分和演示排行榜 |
| 生物页 | `src/screens/CreatureScreen.tsx` | 资料、小测和伙伴对话 |

## 一次发现怎么走完

1. 打开应用后请求定位。第一次有效坐标会记成锚点。
2. 三个发现点按相对锚点的北向、东向米数摆到地图上，并画出签到半径。黑脸琵鹭约在北侧 20 米、半径 45 米；中华白海豚在东侧约 160 米；卢文氏树蛙在西南侧约 170 米。
3. 走进对应圆圈可以范围内签到。扫码不要求人已经站在点里，方便室内演示。编码格式是 `ECOCACHE:spoonbill`、`ECOCACHE:dolphin`、`ECOCACHE:frog`。
4. 捕获写入 `discoveries`，并记下方式是二维码还是范围签到。重复捕获不加分。
5. 生物页展示该点资料。小测答对加 10 分。伙伴对话把问题拿去和资料关键词比对，命中就返回原文并标来源，否则明确说资料不够。

锚点和收集记录的结构在 `src/types.ts`：

```ts
type Progress = {
  anchor: { latitude: number; longitude: number } | null;
  discoveries: Record<string, {
    capturedAt: number;
    via: 'qr' | 'geofence';
    quizCorrect: boolean;
  }>;
};
```

积分由站点基础分加上已完成的小测分实时算出，不另存一份总分。

## 和完整提案的边界

这份 demo 把提案里的移动探索做成了可演示的闭环。下面这些还留在完整系统里，没有做进当前应用：

- Django REST、账号、分享墙和云端排行榜。现在的排行榜是本地的「我」加上两个固定演示名次。
- 场地语料的 BM25 与向量检索，以及在线大模型。当前伙伴只做本地关键词匹配。
- 原课设的 ESP32 蓝牙信标。Expo Go 不能加载该原生模块，签到改为地图范围或二维码。

## 运行

在 `ecocache` 目录执行 `npx expo start`，用已更新到 SDK 58 的 Expo Go 扫终端里的二维码。电脑上打开 `qrcodes/preview.html`，用手机扫描其中的发现点二维码。手机和这块屏幕需要是两台设备。
