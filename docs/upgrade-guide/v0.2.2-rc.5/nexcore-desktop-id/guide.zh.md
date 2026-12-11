---
kind: upgrade-guide
description: "Desktop 应用标识改为 `com.nexcorecode.harness`，Computer Use 辅助程序的标识改为 `com.nexcorecode.harness.computer-use`，因此 macOS 和 Windows 会把两者视为新应用。"
---

# `com.nexcorecode.harness` 取代 Desktop 应用标识

[English](guide.md) | 中文

## 变更

macOS 和 Windows 用来识别 Desktop 应用及其 Computer Use 辅助程序的标识改为新名称：

| 之前 | 之后 |
|---|---|
| 打包示例中的发布版应用标识 `com.deepseek.dsh` | `com.nexcorecode.harness` |
| 本地和未签名构建的标识 `com.deepseek.harness` | `com.nexcorecode.harness` |
| 开发构建的标识 `com.deepseek.harness.dev.<hash>` | `com.nexcorecode.harness.dev.<hash>` |
| Computer Use 辅助程序 `com.deepseek.harness.computer-use` | `com.nexcorecode.harness.computer-use` |
| Computer Use 开发版辅助程序 `com.deepseek.harness.computer-use.dev` | `com.nexcorecode.harness.computer-use.dev` |

发布构建的标识取自 `DSH_DESKTOP_APP_ID`，由你自己的 `.env.macos`、`.env.windows` 或打包预设设置。仓库中只修改了示例，因此设置了旧值的构建会继续使用旧值，直到你修改该设置。

标识改变后，操作系统会把它视为新应用：

- 在 macOS 上，Computer Use 辅助程序的辅助功能和屏幕录制权限、通知权限，以及以旧标识保存的偏好设置都不会保留。
- 在 Windows 上，安装程序会注册一个新应用，以旧标识安装的应用仍留在已安装应用列表中。
- 已安装的旧标识应用不会更新到新标识的构建，因此请手动安装新构建。

Harness 主目录中的会话、登录信息和设置不受影响，因为 Harness 主目录与应用标识无关。

## 迁移

1. 在你的 `.env.macos`、`.env.windows` 和打包预设中设置 `DSH_DESKTOP_APP_ID=com.nexcorecode.harness`。
2. 按照[卸载 NexCoreCode 桌面端](../../../user/guide/desktop-uninstall-cleanup.zh.md)的说明卸载旧标识的应用。如果想保留会话，请跳过其中的数据清理步骤。
3. 安装新标识的构建。
4. 在 macOS 上，当应用提示时，重新为 Computer Use 辅助程序 `DSH Computer Use` 授予辅助功能和屏幕录制权限，然后如果旧条目仍在 **系统设置 → 隐私与安全性** 中列出，将其移除。
5. 确认下面的命令对你的打包设置没有任何输出：

   ```sh
   grep -rn "com\.deepseek" <your .env files and presets>
   ```
