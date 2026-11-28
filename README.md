# DSH Brutal

**DeepSeek Harness Web 的明日方舟风格机能主题。** 以冰蓝与海军蓝为主色，配合网格背景、斜纹提示、硬朗直角和克制的交互动效。

## 主题特点

- 浅色界面采用接近白色的冰蓝，深色界面采用海军蓝；强调色统一为蓝色系。
- 保留 Harness 原有背景网格，并在推理等级切换至 MAX 时播放一次蓝紫色网格动画。
- 按钮、开关和面板保持方正；重要提示使用斜纹边缘。
- 推理等级使用带斜纹填充的滑块，拖动松手后自动应用。
- 工作步骤中的思考和工具调用使用简洁的无框布局。
- 代码块保留语言栏、语法高亮和行号，不显示复制代码按钮。
- 开场与界面动效遵循系统的“减少动态效果”设置。

## 安装

需要 DeepSeek Harness Web。将本仓库克隆到本地后，在项目目录运行：

```powershell
npm pack
npx @deepseek-ai/dsh plugin --profile web add .\dsh-brutal-0.1.3.tgz
```

也可以直接使用项目目录下的 `dsh-brutal-0.1.3.tgz` 安装包：

```powershell
npx @deepseek-ai/dsh plugin --profile web add "D:/path/to/dsh-brutal/dsh-brutal-0.1.3.tgz"
```

安装后重启 Web 服务并刷新页面。若已安装 `dsh` 命令，可用 `dsh` 代替 `npx @deepseek-ai/dsh`。

## 推理等级与动效

在输入框的模型菜单中打开“推理等级”。滑块档位由当前模型提供。拖动或使用方向键调整档位，松手或短暂停顿后自动应用；按 `Home` / `End` 可跳至首档或末档，按 `Enter` 可立即确认。切换到最高档时，现有背景网格会播放蓝紫色动画。

## 从源码构建

环境要求：Node.js `>=24.9.0`。

```powershell
npm install
npm run build
npm pack
```

本主题面向 DeepSeek Harness `0.2.2-rc.5` Web 界面。主题通过 Harness 客户端插件接口加载，相关说明见[客户端插件文档](https://deepseek-harness.github.io/deepseek-harness/en/reference/subsystems/client-modules)。

## 许可

[MIT 许可证](LICENSE)。
