# DSH Codex reasoning effort slider

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)

你是否认为 DeepSeek Harness 原版的推理调节过于简陋？

你是否因为用不起昂贵的 Astra 而感到遗憾？

没关系，本插件将 Codex 桌面版的推理深度调节滑块 1:1 迁移到了 DeepSeek Harness！

这样你就可以拉满推理强度并打开 Fast / 启用智能体团队，然后请神鲸来帮你预测未来了（doge）。

> Fast 模式仅改变视觉动画，既不会让模型加速，也不会改变实际用量。滑块的思考强度列表与 DSH 原生模型选择控件一致；最高档使用原 Ultra 视觉特效，显示名默认与原生一致，可在设置中改为 Ultra。在设置中可将该按钮改为切换 DSH 原生的智能体团队协作，并保留“用量更多”提示与开启后的动画。与 DSH 0.4 的原生开关一致，切换团队协作时也会把选择保存为新根会话的默认值。

## 设置

在 **设置 → 思考强度滑块** 中可以找到以下开关：

- **将最高思考强度显示为 “Ultra”**：默认关闭，显示 DSH 模型目录中的原始档位名称（例如 `Max`）；开启后，模型实际提供的最高思考档位在滑块标题、触发器和无障碍文本中显示为 `Ultra`。该开关仅改变显示名称，实际提交的思考强度档位和动画位置不变。
- **将 Fast（1.5倍速）按钮替换为智能体团队协作**：默认关闭。开启后，该位置变为智能体团队协作开关；开启团队协作时，弹层按钮沿用原有的蓝色粒子动画，输入栏触发器显示团队图标。关闭团队协作时会弹出与 DSH 原版一致的全屏确认弹窗。关闭该设置开关即可恢复 Fast 按钮，不会改变会话中已经保存的团队协作状态。团队按钮仅在支持智能体团队协作的根会话中替换 Fast；子会话或未提供团队能力的部署仍显示 Fast。

## 效果预览

| Codex 原版 | 本插件 |
| :---: | :---: |
| ![Codex 原版](gif/Codex.gif) | ![本插件](gif/Deepseek%20Harness.gif) |

## 安装方法

支持 DeepSeek Harness Desktop **0.4.0-rc.1 及 0.4.x**。已在 Windows 11 + 0.4.0-rc.1 上实测通过。

通过 Harness 官方的插件管理页面安装：

1. 打开 DeepSeek Harness，点击侧边栏的 **插件 → 添加插件**。
2. 在安装输入框中粘贴本仓库的地址。
3. 阅读并勾选信任确认，点击 **安装**，完成后点击 **立即启用**。若提示需要重启，按提示重启 Harness。
4. 点击会话输入栏下方的模型名称，若展开推理强度滑块则安装成功。

安装后不要移动或删除插件文件夹。

## 更新与卸载

修改插件文件后，彻底退出并重新打开 Harness，即可加载更新。

发布版本更新时，在 **插件** 页面卸载旧版本，再通过 **添加插件** 安装新版本并启用。

卸载时，打开 **插件** 页面，找到 **DSH Codex reasoning effort slider**，进入详情后点击 **卸载** 并确认。只想暂时关闭时，关闭插件的启用开关即可。

## 开发

源码位于 `src/`，仓库根目录的 `client.js` 是由构建脚本生成的浏览器产物，请勿直接修改。修改源码后运行：

```bash
npm install
npm run build
```

目录结构：

```text
src/
  index.js         插件注册与设置入口
  constants.js     共享常量
  locale.js        中英文文案
  icons.js         SVG 图标
  runtime.js       React 与宿主 UI 基元
  selector/        推理滑块组件、状态推导、模型菜单、团队确认弹窗
    hooks/         弹层布局与粒子动画
  settings/        设置页与开关行
  styles/          组件样式
scripts/
  build-client.mjs 生成 client.js
```

## 作者的话

最近看到网上有很多拉满推理滑块并开启 fast 给 astra 发你好的人，且看到也有其他人为 DeepSeek Harness 移植了滑块，但在我看来，他们有的过于花里胡哨，有的也不合我胃口，于是自己照着 Codex 1:1 写了一个，若不喜欢我这种朴素的风格，大可以尝试其他插件，最后祝大家使用愉快，也不要忘记在右上角为本仓库点上一颗 Star，谢谢！
