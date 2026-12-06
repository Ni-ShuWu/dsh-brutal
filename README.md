# DSH Brutal

[简体中文](README.zh.md)

**An industrial-style theme for DeepSeek Harness on web and desktop.** Its default palette pairs ice blue with navy, with grid backgrounds, striped cues, square corners, and subtle animations.

![DSH Brutal 0.1.4 running in DeepSeek Harness on the web](docs/images/dsh-brutal-preview.png)

## Features

- Ice Blue uses a near-white background in light mode and navy in dark mode, with blue accents in both.
- The theme keeps the original Harness background grid and plays a blue-violet animation when you switch to MAX reasoning.
- Buttons, switches, and panels have square corners. Important notices use striped edges.
- The striped reasoning slider applies the selected level when you release it.
- Reasoning and tool calls appear without borders in the work steps.
- Code blocks retain their language headers, syntax highlighting, and line numbers. The theme hides the Copy Code button.
- The intro and interface animations respect your system's reduced motion setting.

## Installation

### From the Plugins screen (npm)

In DeepSeek Harness, open **Plugins → Add plugin**, enter `dsh-brutal`, and confirm. To install a specific version, enter the package name and version together, such as `dsh-brutal@0.3.0`.

### From the command line

Install it in the web profile with the following command.

```powershell
npx @deepseek-ai/dsh plugin --profile web add dsh-brutal
```

The desktop app creates a separate `desktop` profile on first launch. Quit the app completely, install the theme with the bundled `dsh` command, then reopen the app. On Windows, you can enable the command from **App → Manage dsh command**.

```powershell
dsh plugin --profile desktop add dsh-brutal
```

For a local install, run `npm pack` from this repository and replace `dsh-brutal` in the installation command with `.\dsh-brutal-0.3.0.tgz`.

After installing in the web profile, restart the web service and refresh the page. The intro plays each time the desktop app starts and the first time you open the web app at a given address. Harness renders the native desktop loading screen and pop-up menus.

## Palettes and grid cues

Open **Settings → Brutal Theme** and select Ice Blue, Graphite, or Amber to preview it right away. Select **Apply theme** to save your choice across desktop restarts or visits to the same web address in the same browser. Canceling the preview or closing Settings restores the last applied theme. Each preset follows the light or dark appearance selected in Harness.

Choose **Custom** to set the background, surface, text, and accent colors separately for light and dark mode. Use the color picker or enter a `#RRGGBB` value to preview changes to the active appearance. The other palette appears when you switch to its matching appearance in Harness. Select **Apply theme** to save your colors. You can return to your saved custom palette after switching to a preset.

The grid sweeps yellow for a standard permission request, red for a high-risk permission request, and green when an agent asks a question. Switching to **Full access** triggers a red sweep for 10 seconds. An incoming message from another agent triggers a cyan sweep, and a subagent started by another agent keeps the grid cyan while it runs. With reduced motion enabled, the grid shows a static highlight.

## Reasoning level and animations

Open **Reasoning level** from the model menu next to the message box. The available levels depend on the selected model. Click, tap, or drag the slider and release to apply the selection. With a keyboard, use the arrow keys or `Home` and `End`, then pause briefly or press `Enter` to apply immediately. Switching to the highest level plays a blue-violet animation on the existing background grid.

## Build from source

Requires Node.js `>=24.9.0`.

```powershell
npm install
npm run build
npm pack
```

This theme targets DeepSeek Harness `0.2.2` clients and loads through the Harness client plugin API. [Client module documentation](https://deepseek-harness.github.io/deepseek-harness/en/reference/subsystems/client-modules)

## License

[MIT License](LICENSE)
