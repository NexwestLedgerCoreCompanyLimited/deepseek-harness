---
kind: upgrade-guide
description: "默认 Harness 主目录改为 `~/.nexcore`，可用 `NEXCORE_HOME` 覆盖；已有的 `~/.dsh` 和 `$DSH_HOME` 作为旧名称回退仍可使用。"
---

# `~/.nexcore` 取代 `~/.dsh` 主目录

[English](guide.md) | 中文

## 变更

Harness 主目录用于存放会话、profile、skill、登录信息、`.env` 和 `AGENTS.md`，它的名称改为：

| 之前 | 之后 |
|---|---|
| 默认主目录 `~/.dsh` | 默认主目录 `~/.nexcore` |
| `DSH_HOME=<path>` | `NEXCORE_HOME=<path>` |

Harness 按以下顺序选择主目录：配置中指定的路径、`$NEXCORE_HOME`、旧的 `$DSH_HOME`，最后是默认目录。空白值视为未设置。

默认目录会回退到旧目录。当 `~/.nexcore` 不存在而 `~/.dsh` 存在时，Harness 继续使用 `~/.dsh`，已有的会话和登录信息保持原位。Harness 不会移动或复制任何文件。以这种方式使用 `~/.dsh` 时，启动 profile 或插件命令会在标准错误输出这一行：

```text
nexcore: using the legacy home ~/.dsh; rename it to ~/.nexcore or set NEXCORE_HOME
```

一旦 `~/.nexcore` 存在，Harness 就会忽略 `~/.dsh`。本版本中 `$DSH_HOME` 仍可使用且不会警告；后续版本会将其移除。Harness 显示的路径为 `~/.nexcore` 或 `$NEXCORE_HOME`，仍在使用旧名称时显示 `~/.dsh` 和 `$DSH_HOME`。

TypeScript SDK 的 `dshHome` 选项和 Python SDK 的 `dsh_home` 现在会为其启动的运行时同时设置 `NEXCORE_HOME` 和 `DSH_HOME`。Python SDK 和 Python 运行时的 `dsh` 命令除 `DSH_HOME` 外也接受 `NEXCORE_HOME`，并且仍不会自行选择主目录。

agent shell 收到的 `DSH_HOME` 值本版本不变。[`DSH_*` 启动选项的 `NEXCORE_*` 名称](../nexcore-env/guide.zh.md)介绍 `NEXCORE_AGENTS_HOME` 和其他变量。

此变更影响设置 `DSH_HOME` 的脚本、CI 任务和服务单元，指向 `~/.dsh` 的备份和同步规则，以及读取其中文件的工具。

## 迁移

1. 停止所有正在运行的 Harness 进程，包括 Web、Desktop 和 ACP 客户端。
2. 重命名主目录。在 macOS 和 Linux 上运行 `mv ~/.dsh ~/.nexcore`；在 Windows 上，于 PowerShell 中运行 `Move-Item $HOME\.dsh $HOME\.nexcore`。如果用变量设置了主目录，跳过此步。
3. 凡是 shell 配置、脚本、CI 任务、服务单元或 Python 程序中设置 `DSH_HOME` 的地方，改为把 `NEXCORE_HOME` 设为同一路径。
4. 让备份、同步规则和读取 `~/.dsh` 的工具改为指向 `~/.nexcore`。
5. 启动一个 profile，确认标准错误中没有 `using the legacy home` 这一行，然后确认以下命令在你修改过的文件中没有输出：

   ```sh
   grep -rnE "DSH_HOME|~/\.dsh|\.dsh/" <changed files or directories>
   ```
