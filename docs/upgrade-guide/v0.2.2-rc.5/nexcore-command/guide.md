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

These names do not change in this release: `$DSH_HOME` and the `DSH_*` variables, the `dsh` keys in package manifests (`dsh.profile`, `dsh.bundle`, `engines.dsh`), the `dsh:` and `dsh web:` prefixes on launcher output, the command that the Desktop app installs, and the `dsh` script of the Python runtime wheel.

This change affects shell scripts, shell aliases, CI jobs, service units, and ACP client configurations that start `dsh`, and tools that match the launcher's help or usage text.

## Migration

1. Wherever a script, alias, CI job, service unit, or client configuration starts the launcher, replace the `dsh` command with `nexcore` and keep its arguments. For an ACP client, set the command to `nexcore` and keep `--profile acp`.
2. In a source checkout, run `pnpm nexcore <args...>` instead of `pnpm dsh <args...>`.
3. Change any check that matches `Usage: dsh` to match `Usage: nexcore`.
4. Confirm that `nexcore --version` prints the same version as `dsh --version`, then confirm that this command prints no launch of `dsh` from the files you changed:

   ```sh
   grep -rnE '(^|[[:space:];&|(`"])dsh([[:space:]]|"|$)' <changed files or directories> | grep -v '"dsh":'
   ```
