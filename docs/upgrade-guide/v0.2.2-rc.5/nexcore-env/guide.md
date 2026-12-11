---
kind: upgrade-guide
description: "`NEXCORE_AGENTS_HOME` and ten `NEXCORE_*` launch options join the `DSH_*` names, which keep working as legacy fallbacks."
---

# `NEXCORE_*` names for the `DSH_*` launch options

English | [中文](guide.zh.md)

## Change

Each variable in this table has a new name. When both names are set, the new name wins. A blank value counts as unset.

| Before | After |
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

The `nexcore` command copies each set `NEXCORE_*` launch option onto its `DSH_*` name before the profile starts, so plugins and programs the profile starts still see the `DSH_*` name. A `NEXCORE_*` value in your shell therefore also replaces a `DSH_*` value that a script or SDK sets for the same launch.

The shared agents root that the harness shows reads `$NEXCORE_AGENTS_HOME`, or `$DSH_AGENTS_HOME` while only the legacy name is set.

The `DSH_*` names keep working without a warning in this release. The Python runtime and the Desktop app read only the `DSH_*` names for now, and agent shells still receive `DSH_HOME`, `DSH_SESSION_ID`, and `DSH_WEB_URL`. Variables the harness sets for itself, such as handshake, build, and test variables, keep their `DSH_*` names.

This change affects shell profiles, scripts, CI jobs, and service units that set these variables.

## Migration

1. Wherever a shell profile, script, CI job, or service unit sets one of the variables in the table for the `nexcore` command, set its `NEXCORE_*` name to the same value instead.
2. Where a script or SDK sets a `DSH_*` launch option for one launch, check that your shell does not also export its `NEXCORE_*` name, because the `NEXCORE_*` value wins.
3. Keep the `DSH_*` names for the Python runtime and the Desktop app.
4. Start a profile and confirm that it behaves as before, then confirm that this command prints nothing from the files you changed:

   ```sh
   grep -rnE "DSH_(AGENTS_HOME|CONTEXT_WINDOW|CUA_|PERMISSION_MODE|SYSTEM_PROMPT|TELEMETRY_|WEB_(FETCH|SEARCH)_PROVIDER)" <changed files or directories>
   ```
