---
kind: upgrade-guide
description: "启动器命令改为 `nexcore`；`dsh` 作为已弃用的别名仍运行同一个启动器，后续版本会将其移除。"
---

# `nexcore` 取代 `dsh` 命令

[English](guide.md) | 中文

## 变更

`@nexcorecode/harness` 包会安装 `nexcore` 可执行程序。它接受的 profile、flag 和应用参数与 `dsh` 完全相同：

| 之前 | 之后 |
|---|---|
| `dsh --profile <name> [app-args...]` | `nexcore --profile <name> [app-args...]` |
| `dsh plugin --profile <name> <pnpm args>` | `nexcore plugin --profile <name> <pnpm args>` |
| 源码 checkout 中的 `pnpm dsh <args...>` | `pnpm nexcore <args...>` |

本版本中，该包仍把 `dsh` 安装为同一启动器的别名，源码 checkout 也保留 `pnpm dsh`；后续版本会同时移除这两者。启动器帮助、用法行、错误提示以及 Web UI 中的命令提示都改为 `nexcore`。TypeScript SDK 会启动其同版本 `@nexcorecode/harness` 依赖中的 `nexcore` 可执行程序。

以下名称在本版本中不变：`$DSH_HOME` 与 `DSH_*` 变量、包 manifest（元数据清单）中的 `dsh` 键（`dsh.profile`、`dsh.bundle`、`engines.dsh`）、启动器输出中的 `dsh:` 与 `dsh web:` 前缀、Desktop 应用安装的命令，以及 Python 运行时 wheel 包中的 `dsh` 脚本。

受影响的是启动 `dsh` 的 shell 脚本、shell 别名、CI 任务、服务单元和 ACP（Agent Client Protocol）客户端配置，以及匹配启动器帮助或用法文本的工具。

## 迁移

1. 凡是脚本、别名、CI 任务、服务单元或客户端配置启动该启动器的地方，都把 `dsh` 命令替换为 `nexcore`，参数保持不变。对于 ACP 客户端，把命令设为 `nexcore`，并保留 `--profile acp`。
2. 在源码 checkout 中，用 `pnpm nexcore <args...>` 代替 `pnpm dsh <args...>`。
3. 把匹配 `Usage: dsh` 的检查改为匹配 `Usage: nexcore`。
4. 确认 `nexcore --version` 打印的版本与 `dsh --version` 相同，再确认下面的命令在你修改过的文件中找不到任何启动 `dsh` 的地方：

   ```sh
   grep -rnE '(^|[[:space:];&|(`"])dsh([[:space:]]|"|$)' <changed files or directories> | grep -v '"dsh":'
   ```
