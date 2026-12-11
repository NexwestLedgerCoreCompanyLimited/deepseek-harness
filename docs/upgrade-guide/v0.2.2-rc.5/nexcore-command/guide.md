---
kind: upgrade-guide
description: "The launcher command becomes `nexcore`; `dsh` still runs the same launcher as a deprecated alias that a later release removes."
---

# `nexcore` replaces the `dsh` command

English | [中文](guide.zh.md)

## Change

The `@nexcorecode/harness` package installs a `nexcore` executable. It accepts the same profiles, flags, and app arguments that `dsh` accepted:

| Before | After |
|---|---|
| `dsh --profile <name> [app-args...]` | `nexcore --profile <name> [app-args...]` |
| `dsh plugin --profile <name> <pnpm args>` | `nexcore plugin --profile <name> <pnpm args>` |
| `pnpm dsh <args...>` in a source checkout | `pnpm nexcore <args...>` |

In this release the package also installs `dsh` as an alias of the same launcher, and the source checkout keeps `pnpm dsh`; a later release removes both. Launcher help, usage lines, error hints, and the Web UI's command hints name `nexcore`. The TypeScript SDK starts the `nexcore` executable of its same-version `@nexcorecode/harness` dependency.

Launcher output, whichever name started it, opens its diagnostics with `nexcore:` instead of `dsh:`, and its Web lines with `nexcore web:` instead of `dsh web:`, including the line that prints the startup URL. The Web server's 401 response names `nexcore web`.

The Desktop app's **Manage nexcore Command…** menu, formerly **Manage dsh Command…**, installs `nexcore`: `/usr/local/bin/nexcore` on macOS, and `nexcore.cmd` in the PATH directory that it registers on Windows, where a deprecated `dsh.cmd` stays beside it. A `/usr/local/bin/dsh` link from an earlier Desktop release keeps working. Desktop diagnostics open with `nexcore desktop:` instead of `dsh desktop:`.

These names do not change in this release: `$DSH_HOME` and the `DSH_*` variables, the `dsh` keys in package manifests (`dsh.profile`, `dsh.bundle`, `engines.dsh`), and the `dsh` script of the Python runtime wheel.

This change affects shell scripts, shell aliases, CI jobs, service units, and ACP client configurations that start `dsh`, and tools that match the launcher's help, usage text, or output prefixes, such as a script that reads the URL from the `dsh web:` line.

## Migration

1. Wherever a script, alias, CI job, service unit, or client configuration starts the launcher, replace the `dsh` command with `nexcore` and keep its arguments. For an ACP client, set the command to `nexcore` and keep `--profile acp`.
2. If you use the command that Desktop installs on macOS, choose **Manage nexcore Command… → Install** once.
3. In a source checkout, run `pnpm nexcore <args...>` instead of `pnpm dsh <args...>`.
4. Change any check that matches `Usage: dsh` to match `Usage: nexcore`, any pattern that reads the URL from the `dsh web:` line to read the `nexcore web:` line, and any check that matches `dsh:` on standard error to match `nexcore:`.
5. Confirm that `nexcore --version` prints the same version as `dsh --version`, then confirm that this command prints no launch of `dsh` and no old output prefix from the files you changed:

   ```sh
   grep -rnE "(^|[^[:alnum:]_.@/-])dsh([[:space:]\"':]|$)" <changed files or directories> | grep -v '"dsh":'
   ```
