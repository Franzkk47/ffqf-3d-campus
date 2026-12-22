# 开发说明

场景由 JavaScript 生成。Three.js 负责渲染，esbuild 将脚本、机位缩略图和 Three.js 打包进 `index.html`。页面不需要后端，也不从网络加载模型。

## 本地运行

使用 Node.js 22 或更新版本，在仓库根目录运行以下命令。

```sh
npm ci
npm test
npm run build
```

## 从哪里改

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

## 调整建筑

坐标以米为单位，原点在校园方院中心。X 轴正向朝东，Y 轴正向朝上，Z 轴正向朝南门。教学楼各翼使用局部坐标，局部 Z 轴正向指向校园外侧。

在 `buildings.js` 中，`outerOpenings` 给出外廊相对楼翼长度的起止百分比，`galleries` 把它们换算成米，并生成内廊和换边口。只有在换边口，内外两侧才同时开放。改动外廊后，检查钢梯平台是否仍能接入走廊。

行政楼天台与教学楼四楼共用地面标高。调整 `admin.js` 中的宽度或北缘位置后，分别从两端走上天台，并检查东北角的机位是否还在栏杆内。

## 调整机位

在 `main.js` 里，`places` 定义区域，`points` 定义各区域的近景。每个近景依次记录名称、相机位置、水平朝向、俯仰角和视野角度。

[stills.json](../src/stills.json) 按区域保存 WebP 缩略图。每组首图为鸟瞰，其余图片与近景逐一对应。新增或移动机位时，同步检查缩略图、相册封面 `cover` 和自动漫游镜头 `reel` 的索引。

## 验证

`npm test` 检查键盘和摇杆输入、廊道连通性、墙体阻挡、楼梯平台与天台标高。测试覆盖同层移动，楼梯没有自动攀爬逻辑。

运行 `npm run build` 后，断网打开新生成的 `index.html`，检查相册切换、飞行与鸟瞰、换季和图片导出。提交时一并更新生成的页面。
