# video-production-core

**多轨视频时间轴** · 将独立片段编排为确定的逐帧时间轴，检查轨内冲突并计算总时长。

首版提供一个可执行的 JavaScript 接口。适用于剪辑工作台及离线排片检查器。仅使用标准库，无需网络服务、模型、素材或账号。

**当前接口的接入示例**　[拆分、替换与连续覆盖](docs/requirements.md#拆分与替换时的区间核对) · [目标帧与源帧](docs/architecture.md#拆分与替换时的区间核对) · [区间验收](docs/implementation.md#拆分与替换时的区间核对)

**下一阶段设计 · 顺序排片与改动定位**　[需求](docs/requirements.md#下一阶段需求) · [架构](docs/architecture.md#下一阶段架构) · [实施与验收](docs/implementation.md#下一阶段实施与验收)。当前导出仍为 `planTimeline`。

## 本地验证

需要 Node.js 22+ 和 npm。进入仓库根目录，依次执行以下命令。

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run check
npm run demo
npm run verify:package
```

两条轨道在第 12 帧至第 59 帧重叠，合计 90 帧，30 fps 下为 3 秒。

## 从其他项目调用

在仓库中执行 `npm pack --offline --ignore-scripts`。在调用方项目运行 `npm install --offline --ignore-scripts --no-audit --no-fund /path/to/video-production-core-0.1.0-alpha.1.tgz`，将路径替换为生成的压缩包。以下示例可保存为 `demo.mjs` 后执行 `node demo.mjs`。

```js
import { planTimeline } from 'video-production-core';

const result = planTimeline([
  { id: 'panel', track: 'base', startFrame: 0, frameCount: 90 },
  { id: 'title', track: 'overlay', startFrame: 12, frameCount: 48 }
], 30);
console.log(JSON.stringify(result, null, 2));
```

每个片段包含全局唯一的 id、轨名 track、非负起始帧 startFrame 和正整数帧数 frameCount。帧率 fps 为正整数。数值及结束帧限于 JavaScript 安全整数。名称须为非空字符串且首尾无空白。

返回 timeline/v1，含 fps、durationFrames 与 tracks。按轨名的 UTF-16 顺序排列，每轨 items 按开始帧排序。片段保留 id，区间为 [startFrame, endFrame)。总长取最晚结束帧，含前导空白，空表为 0。

## 范围与维护

此版本未实现素材解码、转场、音频处理、渲染、编码或文件写入。示例仅用合成数据。软件包仅供本地安装，未选择开源许可，也未发布到 npm。清单中的 `private` 用于防止误发至包注册表，Git 仓库的公开可见性单独管理。

[需求](docs/requirements.md) · [架构](docs/architecture.md) · [实施与验收](docs/implementation.md) · [建仓决定](docs/formation.md)
