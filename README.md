# DSH Brutal

**DeepSeek Harness 网页版与桌面版的机能风主题。** 以冰蓝与海军蓝为主色，配合网格背景、斜纹提示、硬朗直角和克制的交互动效。

![DSH Brutal 0.1.4 在 DeepSeek Harness 网页版中的实际运行截图](docs/images/dsh-brutal-preview.png)

## 主题特点

- 浅色界面采用接近白色的冰蓝，深色界面采用海军蓝；强调色统一为蓝色系。
- 保留 Harness 原有背景网格，并在推理等级切换至 MAX 时播放一次蓝紫色网格动画。
- 按钮、开关和面板保持方正；重要提示使用斜纹边缘。
- 推理等级使用带斜纹填充的滑块，拖动松手后自动应用。
- 工作步骤中的思考和工具调用使用简洁的无框布局。
- 代码块保留语言栏、语法高亮和行号，不显示复制代码按钮。
- 开场与界面动效遵循系统的“减少动态效果”设置。

## 安装

### 通过插件界面安装（npm）

在 DeepSeek Harness 中打开「插件 → 添加插件」，在输入框中填入 `dsh-brutal`，然后确认安装。如需指定版本，例如 0.2.0，可填入 `dsh-brutal@0.2.0`。只需填写包名或包名加版本，不用粘贴整条命令。

### 通过命令行安装

网页版安装：

```powershell
npx @deepseek-ai/dsh plugin --profile web add dsh-brutal
```

桌面版首次打开后会创建独立的 `desktop` 配置。完全退出桌面版后，用客户端自带的 `dsh` 命令安装，再重新打开 App。Windows 可以在“应用 → 管理 dsh 命令”中启用该命令。

```powershell
dsh plugin --profile desktop add dsh-brutal
```

使用本地安装包时，在仓库目录运行 `npm pack`，然后将上述命令中的 `dsh-brutal` 替换为 `.\dsh-brutal-0.2.0.tgz`。

网页版安装后重启 Web 服务并刷新页面。桌面主窗口每次启动时播放主题入场动画，网页版在首次访问同一地址时播放。桌面原生加载屏和弹出菜单由 Harness 自身绘制。

## 预设配色与网格提示

在「设置 → Brutal 主题」中选择冰蓝、石墨或琥珀即可实时预览。选择「应用主题」后，桌面客户端重新启动或在同一浏览器中重新打开同一网址时会恢复该配色。取消预览或关闭设置会恢复上次应用的配色。每套预设都跟随 Harness 的亮色和暗色设置。

普通权限请求、危险权限请求和 Agent 提问分别触发一次黄色、红色和绿色的网格扫屏。切换到「完全权限」后，红色扫屏持续 10 秒。收到其他 Agent 的消息时，会话以青色扫屏提示。由其他 Agent 启动的子 Agent 在运行期间保持青色网格高亮。开启系统的「减少动态效果」时，扫屏改为静态网格提示。

## 推理等级与动效

在输入框的模型菜单中打开“推理等级”。滑块档位由当前模型提供。使用鼠标或手指点按、拖动，松开后自动应用。键盘可使用方向键或 `Home` / `End` 选档，短暂停顿后自动应用，也可按 `Enter` 立即确认。切换到最高档时，现有背景网格会播放蓝紫色动画。

## 从源码构建

环境要求：Node.js `>=24.9.0`。

```powershell
npm install
npm run build
npm pack
```

本主题面向 DeepSeek Harness `0.2.2` 系列的客户端界面。主题通过 Harness 客户端插件接口加载，相关说明见[客户端插件文档](https://deepseek-harness.github.io/deepseek-harness/en/reference/subsystems/client-modules)。

## 许可

[MIT 许可证](LICENSE)。
