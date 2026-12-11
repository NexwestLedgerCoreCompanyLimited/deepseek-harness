---
kind: upgrade-guide
description: "The default Harness home becomes `~/.nexcore` and `NEXCORE_HOME` overrides it; an existing `~/.dsh` and `$DSH_HOME` keep working as legacy fallbacks."
---

# `~/.nexcore` replaces the `~/.dsh` home

English | [中文](guide.zh.md)

## Change

The Harness home, where sessions, profiles, skills, sign-ins, `.env`, and `AGENTS.md` live, has new names:

| Before | After |
|---|---|
| default home `~/.dsh` | default home `~/.nexcore` |
| `DSH_HOME=<path>` | `NEXCORE_HOME=<path>` |

The harness picks the home in this order: a path the configuration names, `$NEXCORE_HOME`, the legacy `$DSH_HOME`, then the default. A blank value counts as unset.

The default falls back to the legacy directory. When `~/.nexcore` does not exist and `~/.dsh` does, the harness keeps using `~/.dsh`, so existing sessions and sign-ins stay where they are. The harness moves and copies nothing. While it uses `~/.dsh` this way, starting a profile or a plugin command prints this line on standard error:

```text
nexcore: using the legacy home ~/.dsh; rename it to ~/.nexcore or set NEXCORE_HOME
```

Once `~/.nexcore` exists, the harness ignores `~/.dsh`. `$DSH_HOME` still works without a warning in this release; a later release removes it. Paths that the harness shows read `~/.nexcore` or `$NEXCORE_HOME`, or `~/.dsh` and `$DSH_HOME` while it uses the legacy names.

The TypeScript SDK's `dshHome` option and the Python SDK's `dsh_home` now set both `NEXCORE_HOME` and `DSH_HOME` for the runtime they start. The Python SDK and the Python runtime's `dsh` command accept `NEXCORE_HOME` as well as `DSH_HOME`, and still never pick a home on their own.

The `DSH_HOME` value that agent shells receive does not change in this release. [`NEXCORE_*` names for the `DSH_*` launch options](../nexcore-env/guide.md) covers `NEXCORE_AGENTS_HOME` and the other variables.

This change affects scripts, CI jobs, and service units that set `DSH_HOME`, backups and sync rules that name `~/.dsh`, and tools that read files under it.

## Migration

1. Stop every running harness process, including Web, Desktop, and ACP clients.
2. Rename the home. On macOS and Linux, run `mv ~/.dsh ~/.nexcore`. On Windows, run `Move-Item $HOME\.dsh $HOME\.nexcore` in PowerShell. Skip this step if you set the home with a variable.
3. Wherever a shell profile, script, CI job, service unit, or Python program sets `DSH_HOME`, set `NEXCORE_HOME` to the same path instead.
4. Point backups, sync rules, and tools that read `~/.dsh` at `~/.nexcore`.
5. Start a profile and confirm that standard error has no `using the legacy home` line, then confirm that this command prints nothing from the files you changed:

   ```sh
   grep -rnE "DSH_HOME|~/\.dsh|\.dsh/" <changed files or directories>
   ```
