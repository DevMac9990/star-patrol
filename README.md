# 星际巡航 · 打飞机

独立的 Cocos2d-JS 网页项目，包含自己的引擎、页面、规则、测试和构建脚本。整个文件夹可单独复制运行。

## 运行

需要 Node.js 18+，无需安装 npm 依赖。在本项目目录执行：

```bash
npm start
```

浏览器打开 http://localhost:5175/ 。请通过 HTTP 访问。

```bash
npm test
npm run build
```

构建结果在 `dist/`，可交给任意静态服务器。可通过 `PORT` 环境变量修改启动端口。

## 操作与规则

- 方向键或 WASD 移动，鼠标在飞行区域移动也可驾驶。
- 手机按住飞行区域拖动；飞船会位于指尖上方，避免被手指遮住。
- 自动双发射击。普通敌机得 10 分，重型敌机得 30 分。
- 每击落 8 架敌机掉落一个护盾，收集后免伤 7 秒。
- 共 3 次生命，被击中后短暂无敌。分数提高时难度逐渐增加。
- 空格、P 或 Esc 暂停或继续，切到后台时自动暂停。
- 右上角可开启音效。最佳纪录和音效偏好保存在浏览器本地。

`src/logic.js` 是独立规则；`src/game.js` 实现 Cocos 场景、绘制、动画、输入和界面。`src/ui.js` 渲染封面、HUD、触摸按钮和弹窗；`assets/scene.svg` 保留为旧版插画，当前封面使用 assets/cover-flare.webp，素材来源见 assets/ART.md。采用 480 × 900 竖屏 Cocos 场景，桌面居中显示、手机等比缩放。HTML 仅承载画布、加载提示和屏幕外的辅助操作镜像。运行无需 CDN。引擎许可证保存在 `vendor/cocos2d/licenses/`。

## 在线试玩与部署

- 在线试玩：https://devmac9990.github.io/star-patrol/
- 独立仓库：https://github.com/DevMac9990/star-patrol
- 默认分支：`main`。推送后由 GitHub Actions 先运行规则测试，再构建并发布 `dist/`。
- GitHub 仓库 Settings → Pages → Build and deployment → Source 选择 **GitHub Actions**。
- 无需服务器、运行密钥或 CDN；引擎与资源通过相对路径加载，支持 GitHub Pages 仓库子路径。

## 高清素材更新（2026-12-03）

使用 TuMeiAPI 的 gpt-image-2.6-flare 生成封面与游戏精灵。源图和完整提示词保存在 output/imagegen/，运行资源与处理说明见 assets/ART.md。Cocos 开启 Retina（引擎最高 2 倍像素），文字纹理按设备像素比绘制，改善放大模糊。网页仅加载本地资源，不调用生图 API，也不包含 API 密钥。

## 背景音乐

新增原创「星际电子巡航」循环 BGM。开始游戏后播放，右上角音符按钮同时开关音乐和操作音效；暂停、弹窗、返回封面或切到后台时停止，回到游戏继续。新玩家默认开启，已保存的静音选择会保留。音轨本地加载，无外部服务。素材与生成方式见 assets/audio/README.md。
