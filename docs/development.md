# 开发说明

解压离线包，用支持 WebGL 2 的浏览器打开 `index.html`。双击全景中的位置即可起飞。

## 构建

使用 Node.js 22 或更新版本。

```sh
npm ci
npm test
npm run build
```

esbuild 将 Three.js、场景和缩略图打包进 `index.html`。

## 源码

| 内容 | 文件 |
| --- | --- |
| 教学楼、食堂、宿舍和楼梯 | [buildings.js](../src/buildings.js)、[stairs.js](../src/stairs.js) |
| 行政楼、天台和南门连廊 | [admin.js](../src/admin.js) |
| 图书馆、礼堂及下沉广场 | [axis.js](../src/axis.js)、[approaches.js](../src/approaches.js) |
| 道路、校门、水池与运动场 | [terrain.js](../src/terrain.js)、[sports.js](../src/sports.js) |
| 树木、花瓣和雪 | [garden.js](../src/garden.js)、[petals.js](../src/petals.js)、[snow.js](../src/snow.js) |
| 几何体、材质、光照和相机 | [kit.js](../src/kit.js)、[render.js](../src/render.js) |
| 键盘、摇杆和碰撞 | [pilot.js](../src/pilot.js)、[flight.js](../src/flight.js) |
| 界面、地点、机位与自动漫游 | [view.html](../src/view.html)、[main.js](../src/main.js) |

坐标以米为单位，原点在校园方院中心。X 轴正向朝东，Y 轴正向朝上，Z 轴正向朝南门。

在 `main.js` 中，`places` 定义区域，`points` 定义机位。[stills.json](../src/stills.json) 每组的第一张是鸟瞰图，其余缩略图按机位顺序排列。调整机位时，一起检查相册封面 `cover` 和自动漫游镜头 `reel`。

修改源码后重新构建，断网打开 `index.html`，试一下切换视角、换季和拍照。
