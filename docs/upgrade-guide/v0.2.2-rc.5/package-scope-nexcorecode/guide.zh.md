---
kind: upgrade-guide
description: "工作区包从 @deepseek-ai 作用域迁到 @nexcorecode，仍写着旧包名的 profile、patch、插件和 SDK 程序将无法再解析这些包。"
---

# 包迁到 `@nexcorecode` 作用域

[English](guide.md) | 中文

## 变更

所有工作区包都离开 `@deepseek-ai` npm 作用域：

| 之前 | 之后 |
|---|---|
| `@deepseek-ai/dsh-<name>` | `@nexcorecode/harness-<name>` |
| `@deepseek-ai/dsh`，即 CLI（命令行界面）包 | `@nexcorecode/harness` |
| 其他所有 `@deepseek-ai/<name>`，例如 `@deepseek-ai/cordis` | `@nexcorecode/<name>` |

外部的 `@deepseek-ai/libreoffice-kit*` 包保留原名。`$DSH_HOME`、`DSH_*` 与 `DEEPSEEK_*` 变量以及 Python 发行包都不变；启动器命令的变化见 [`nexcore` 命令指南](../nexcore-command/guide.zh.md)。

旧包名不再能被解析，因此以下文件和程序需要改用新包名：

- `$DSH_HOME/profiles/` 下的每个 profile：其 `package.json` 在 `dependencies` 和 `dsh.profile.bundles` 中列出组合包，其 `cordis.patch.yml` 可能写有插件模块名；
- home 级 patch `$DSH_HOME/cordis.patch.yml`，以及按包名引用插件的每个 `--patch` 覆盖层或 `cordis.yml`；
- 导入 harness 包、或把它们声明为依赖或对等依赖（peer dependency）的第三方插件和 TypeScript SDK 程序。

早期版本记录的会话保留其中记录的插件名，仍可打开，无需任何操作。

## 迁移

1. 在上述每个文件中，先把 `@deepseek-ai/dsh-` 替换为 `@nexcorecode/harness-`，再把指代 CLI 包的 `@deepseek-ai/dsh` 替换为 `@nexcorecode/harness`，最后把其余所有 `@deepseek-ai/` 替换为 `@nexcorecode/`，`@deepseek-ai/libreoffice-kit` 除外。
2. 对每个 profile 运行 `nexcore plugin --profile <name> install`，由 pnpm 安装改名后的组合包，并重写该 profile 的 `pnpm-lock.yaml`。
3. 在插件或 SDK 程序中重新安装依赖，并运行类型检查。
4. 确认下面的命令没有任何输出：

   ```sh
   grep -rn --exclude-dir=node_modules --include='*.json' --include='*.yml' --include='*.yaml' '@deepseek-ai/' "$DSH_HOME/profiles" "$DSH_HOME/cordis.patch.yml" 2>/dev/null | grep -v libreoffice-kit
   ```

   然后对每个 profile 运行 `nexcore --profile <name> --dump-config`，确认它打印出组合后的 profile 配置树，而不是报错。
