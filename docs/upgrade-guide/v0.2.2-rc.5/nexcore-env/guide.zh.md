---
kind: upgrade-guide
description: "新增 `NEXCORE_AGENTS_HOME` 和十个 `NEXCORE_*` 启动选项；`DSH_*` 名称作为旧名称回退仍可使用。"
---

# `DSH_*` 启动选项的 `NEXCORE_*` 名称

[English](guide.md) | 中文

## 变更

下表中的每个变量都有了新名称。两个名称都设置时，新名称生效。空值视为未设置。

| 之前 | 之后 |
|---|---|
| `DSH_AGENTS_HOME` | `NEXCORE_AGENTS_HOME` |
| `DSH_CONTEXT_WINDOW` | `NEXCORE_CONTEXT_WINDOW` |
| `DSH_CUA_CONSENT` | `NEXCORE_CUA_CONSENT` |
| `DSH_CUA_WORKSPACE` | `NEXCORE_CUA_WORKSPACE` |
| `DSH_PERMISSION_MODE` | `NEXCORE_PERMISSION_MODE` |
| `DSH_SYSTEM_PROMPT` | `NEXCORE_SYSTEM_PROMPT` |
| `DSH_TELEMETRY_DISABLED` | `NEXCORE_TELEMETRY_DISABLED` |
| `DSH_TELEMETRY_MODE` | `NEXCORE_TELEMETRY_MODE` |
| `DSH_TELEMETRY_OTLP_URL` | `NEXCORE_TELEMETRY_OTLP_URL` |
| `DSH_WEB_FETCH_PROVIDER` | `NEXCORE_WEB_FETCH_PROVIDER` |
| `DSH_WEB_SEARCH_PROVIDER` | `NEXCORE_WEB_SEARCH_PROVIDER` |

`nexcore` 命令在 profile 启动前，把每个已设置的 `NEXCORE_*` 启动选项复制到对应的 `DSH_*` 名称上，因此插件和 profile 启动的程序仍然看到 `DSH_*` 名称。所以，shell 中的 `NEXCORE_*` 值也会替换脚本或 SDK 为同一次启动设置的 `DSH_*` 值。

Harness 显示的共享 agents 根目录为 `$NEXCORE_AGENTS_HOME`；仅设置旧名称时为 `$DSH_AGENTS_HOME`。

本版本中 `DSH_*` 名称继续可用，不会发出警告。Python 运行时和 Desktop 应用目前只读取 `DSH_*` 名称，agent shell 仍然收到 `DSH_HOME`、`DSH_SESSION_ID` 和 `DSH_WEB_URL`。Harness 为自身设置的变量，例如握手、构建和测试变量，保留 `DSH_*` 名称。

此变更影响设置这些变量的 shell 配置文件、脚本、CI 任务和服务单元。

## 迁移

1. 凡是 shell 配置文件、脚本、CI 任务或服务单元为 `nexcore` 命令设置了表中变量的地方，改为把它的 `NEXCORE_*` 名称设置为相同的值。
2. 如果脚本或 SDK 为某次启动设置了 `DSH_*` 启动选项，请确认 shell 没有同时导出对应的 `NEXCORE_*` 名称，因为 `NEXCORE_*` 值会生效。
3. Python 运行时和 Desktop 应用继续使用 `DSH_*` 名称。
4. 启动一个 profile，确认它的行为与之前相同，再确认下面的命令对你修改过的文件没有任何输出：

   ```sh
   grep -rnE "DSH_(AGENTS_HOME|CONTEXT_WINDOW|CUA_|PERMISSION_MODE|SYSTEM_PROMPT|TELEMETRY_|WEB_(FETCH|SEARCH)_PROVIDER)" <changed files or directories>
   ```
