[![TIDE 潮汐社区版](docs/hero.webp)](https://manuel-512.github.io/tide-community/)

# TIDE 潮汐社区版

**[在线试做 ↗](https://manuel-512.github.io/tide-community/) · [English](README.md) · [下载 ZIP](https://github.com/manuel-512/tide-community/archive/refs/heads/main.zip) · [本地运行](#本地运行) · [Docker](#docker-启动) · [可选 AI](#可选的-ai-功能) · [TIDE 云端版 ↗](https://video-studio.qichucloud.cn/?utm_source=github&utm_medium=referral&utm_campaign=ce_launch&utm_content=nav_zh) · [MIT](LICENSE)**

**一张商品图，做出四张套图、一张详情长图和一条 6 秒短视频。**

拖入商品图，写两句卖点，再挑一种配色。TIDE 会把同一套设计用在商品主图、详情页和竖屏短视频上。打开自带的音箱示例就能试做，无需账号、密钥或第三方 npm 依赖。

**[打开 Playground，免费做一套商品图 →](https://manuel-512.github.io/tide-community/)**　无需安装或登录。选音箱、相机或香水，也可以换成自己的图片。浏览器在本地完成排版和导出。

![四张示例成品](docs/shots.webp)

**想把同一件商品放进不同场景？** [看 TIDE 云端创作示例 ↗](https://video-studio.qichucloud.cn/?utm_source=github&utm_medium=referral&utm_campaign=ce_launch&utm_content=readme_zh)。云端版支持 AI 场景创作、素材管理和授权发布。社区版可独立使用。

### 创作台实景

![TIDE 中文创作台，左侧为商品设置，右侧为套图预览和导出](docs/studio-zh.webp)

## 本地运行

想保留本地素材库、管理提示词或使用自己的模型密钥？下载完整社区版。在线 Playground 只保留当前页面的编辑，离开前请下载成品。

准备 Node.js 22.13 或以上版本和新版桌面浏览器。[下载 ZIP](https://github.com/manuel-512/tide-community/archive/refs/heads/main.zip) 并解压，在包含 `server.mjs` 的目录打开终端，运行

```sh
npm start
```

Windows 用户也可以双击 [start-windows.cmd](start-windows.cmd) 启动。

打开 [127.0.0.1:4310](http://127.0.0.1:4310/)。无需安装依赖或编译。用完后在终端按 Ctrl+C 停止服务。

1. 先点 **ZIP**，看看示例音箱的四张套图。
2. 点击左上角商品卡片换图，也可以拖入图片。推荐透明背景的商品图。填入名称、短句，在「品牌与卖点」里修改品牌和两个卖点。
3. 选配色与比例，切换到「详情长图」导出 PNG，或切换到「短视频」预览后导出。录制时保持标签页在前台。
4. 点「存入素材库」保存当前作品。在「素材库」中可以单独保存原图，将已存图片用作下一次创作的商品图，或下载备份。

## 同一张图的三种成品

<table>
<tr>
<td width="34%"><img src="docs/motion.gif" width="320" alt="音箱短视频的缩小循环预览"></td>
<td>

**商品套图**　四张图可单独导出 PNG 或打包为 ZIP。可选 1080 × 1080、1080 × 1350 和 1080 × 1920。

**详情长图**　1080 × 3240 的 PNG，依次展示商品主视觉、卖点和局部特写。

**短视频**　三段动态排版，约 6 秒，无声。按浏览器编码能力导出 MP4 或 WebM，帧率受设备性能影响。

动图是本地导出视频的缩小预览。示例来自随仓库提供的[原创音箱模型脚本](art/speaker.py)。

</td>
</tr>
</table>

## Docker 启动

在项目根目录运行

```sh
docker compose up --build
```

访问 [127.0.0.1:4310](http://127.0.0.1:4310/)。首次构建需要 Node 基础镜像。使用 `docker compose down` 停止。请保留默认的本机端口映射，服务没有多用户身份验证。

## 可选的 AI 功能

「AI 工具」支持在未配置密钥时保存提示词。需要调用模型时，在本机将 `.env.example` 复制为 `.env`，填写 `TIDE_FAL_KEY`，重启 Node 服务或重新创建 Compose 容器。请勿分享或提交该文件。

| 操作 | 外部服务 | 发送内容 |
| --- | --- | --- |
| AI 改图 | [FLUX.1 Kontext Pro](https://fal.ai/models/fal-ai/flux-pro/kontext/api) | 商品图和提示词 |
| 图生视频 | [Wan 2.2](https://fal.ai/models/fal-ai/wan/v2.2-a14b/image-to-video/api) | 商品图和提示词 |

每次勾选确认并点击生成后，浏览器会将原图重新编码，长边不超过 1600 像素。本机服务用你的密钥发起[同步请求](https://fal.ai/docs/documentation/model-apis/inference/synchronous)，取回结果后存入浏览器素材库。服务商可能收费，数据处理与使用条件以服务商规定为准。请求异常时请先检查服务商任务和用量，再决定是否重试。发布前请对照实物检查结构、文字和商品描述。

## 数据去向与版本范围

```mermaid
flowchart LR
    A[商品图] --> B[浏览器创作台]
    B --> C[下载 PNG / ZIP / 视频]
    B --> D[浏览器素材库]
    B -->|确认使用 AI| E[本机 Node 服务]
    E -->|图片和提示词| F[fal.ai]
    F --> E --> D
```

- 支持 PNG、JPEG、WebP，单图上限 12 MiB 和 3200 万像素。本地排版保留原背景。特写会裁切画面。
- 作品保存在 IndexedDB，提示词和语言偏好保存在浏览器本地存储。更换浏览器、访问地址或端口会切换存储空间。保存原图会保留文件元数据。清理网站数据前请下载重要作品。未保存的编辑会在刷新后丢失。
- 默认本地模式不使用统计服务、远程字体或在线推理。更多说明见[安全说明](SECURITY.md)。

| 范围 | 社区版 | [TIDE 云端版 ↗](https://video-studio.qichucloud.cn/?utm_source=github&utm_medium=referral&utm_campaign=ce_launch&utm_content=compare_zh) |
| --- | --- | --- |
| 内容制作 | 本地模板，可选自带密钥 | 托管创作流程 |
| 素材 | 当前浏览器 | 云端工作空间 |
| 发布 | 下载后手动发布 | 账号与发布流程 |
| 运营 | 本地运行，无支付系统 | 云端调度、模型路由、计费和后台管理 |

社区版独立运行，不连接 TIDE 商业账号。开发者可阅读[架构与检查说明](docs/development.md)。

## 许可

代码与仓库中的原创示例素材采用 [MIT 许可](LICENSE)。许可不授予商标权。请自行确认上传素材的使用权限、商品宣传内容和外部模型的使用条款。
