---
kind: upgrade-guide
description: "Workspace packages move from the @deepseek-ai scope to @nexcorecode, so profiles, patches, plugins and SDK programs that name the old packages no longer resolve them."
---

# Packages move to the `@nexcorecode` scope

English | [中文](guide.zh.md)

## Change

Every workspace package leaves the `@deepseek-ai` npm scope:

| Before | After |
|---|---|
| `@deepseek-ai/dsh-<name>` | `@nexcorecode/harness-<name>` |
| `@deepseek-ai/dsh`, the CLI package | `@nexcorecode/harness` |
| Every other `@deepseek-ai/<name>`, such as `@deepseek-ai/cordis` | `@nexcorecode/<name>` |

The external `@deepseek-ai/libreoffice-kit*` packages keep their names. `$DSH_HOME`, the `DSH_*` and `DEEPSEEK_*` variables, and the Python distributions do not change; the [`nexcore` command guide](../nexcore-command/guide.md) covers the launcher command.

An old name no longer resolves, so these files and programs need the new names:

- each profile under `$DSH_HOME/profiles/`, whose `package.json` lists bundles in `dependencies` and `dsh.profile.bundles`, and whose `cordis.patch.yml` can name plugin modules;
- the home patch `$DSH_HOME/cordis.patch.yml`, and every `--patch` overlay or `cordis.yml` that names plugins by package;
- third-party plugins and TypeScript SDK programs that import harness packages or declare them as dependencies or peer dependencies.

Sessions that earlier releases recorded keep their recorded plugin names and still open; they need no action.

## Migration

1. In each of those files, replace `@deepseek-ai/dsh-` with `@nexcorecode/harness-`, then replace `@deepseek-ai/dsh` where it names the CLI package with `@nexcorecode/harness`, then replace every remaining `@deepseek-ai/` with `@nexcorecode/`, except `@deepseek-ai/libreoffice-kit`.
2. Run `nexcore plugin --profile <name> install` for each profile, so that pnpm installs the renamed bundles and rewrites the profile's `pnpm-lock.yaml`.
3. In a plugin or SDK program, reinstall its dependencies and run its typecheck.
4. Confirm that this command prints nothing:

   ```sh
   grep -rn --exclude-dir=node_modules --include='*.json' --include='*.yml' --include='*.yaml' '@deepseek-ai/' "$DSH_HOME/profiles" "$DSH_HOME/cordis.patch.yml" 2>/dev/null | grep -v libreoffice-kit
   ```

   Then run `nexcore --profile <name> --dump-config` for each profile and check that it prints the composed profile tree instead of an error.
