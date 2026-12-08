# NexCoreCode rebrand plan

The owner chose a full rename (R1, R2 and R3 in [nexcorecode-harness.md](nexcorecode-harness.md#13-rebrand-plan)) and accepts that upstream merges become harder. This plan holds the rename mapping, the identifiers that must not change, the milestones and the checks. All work happens on the `claude/project-thread-sn2ok3` branch; nothing is published to npm or PyPI.

## Acceptance criteria

- **B1** After each milestone, `pnpm install --frozen-lockfile`, `pnpm run build`, `typecheck`, `lint`, `hygiene`, `doc-sync`, `test` and `test:snapshot` pass, and the TypeScript and Python SDK expected outputs match.
- **B2** `SESSION_FORMAT_VERSION`, event types and discriminators do not change, and no file under the frozen paths in [Kept as is](#kept-as-is) changes.
- **B3** A session recorded before the rename, with the old plugin names, still migrates, loads and resumes; a regression test covers it.
- **B4** Every externally perceptible change has an upgrade guide entry.
- **B5** The rename script is idempotent: a second run changes nothing, and running it on an upstream release reproduces the rename.

## Current footprint

Measured on the `master` head of 2026-11-18.

| Identifier | Count | Notes |
|---|---|---|
| `@deepseek-ai/` scope | 52,815 references in 8,103 tracked files | 415 of the 434 workspace packages use the scope: 398 `@deepseek-ai/dsh-*`, the `@deepseek-ai/dsh` CLI package, the vendored Cordis packages, cosmokit and schemastery, the native addon packages and the website |
| Unscoped `dsh-*` names | 11,713 references, 1,933 distinct names | Release tags such as `dsh-v0.2.2`, CSS classes, resource names, skill names and short package names in prose |
| "DeepSeek Harness" | 739 references in 313 files | Product name in README, website, desktop app and docs |
| Other identities | | CLI `dsh`, home directory `~/.dsh`, `DSH_HOME` and other `DSH_*` variables, desktop identifier `com.deepseek.harness`, Python distributions `deepseek-harness-sdk` and `deepseek-harness-runtime-bin` |
| External `@deepseek-ai/libreoffice-kit*` | 6 packages at 0.2.3 | Published to npm by DeepSeek; not part of this workspace |

## Rename mapping

| From | To | Milestone |
|---|---|---|
| `@deepseek-ai/dsh-<name>` | `@nexcorecode/harness-<name>` | M1 |
| `@deepseek-ai/dsh` (CLI package) | `@nexcorecode/harness` | M1 |
| Other `@deepseek-ai/<name>` workspace packages | `@nexcorecode/<name>` | M1 |
| Escaped forms of the scope in regular expressions, URLs and pnpm store paths | The same mapping | M1 |
| Product name "DeepSeek Harness" | "NexCoreCode Harness", or "NexCoreCode" where space is short | M2 |
| CLI `dsh` | `nexcore`, with `dsh` kept as an alias for one release | M2 |
| Icons, desktop product name, window titles, about dialog, README and website | The NexCoreCode logo and name | M2 |
| `~/.dsh`, `DSH_HOME` and other `DSH_*` variables | `~/.nexcore`, `NEXCORE_HOME`, `NEXCORE_*`; the old names are read as a fallback with a warning | M3 |
| `com.deepseek.harness` and other desktop app identifiers | `com.nexcorecode.harness` | M3 |
| Python `deepseek-harness-sdk`, `deepseek-harness-runtime-bin` and `deepseek_harness*` modules | `nexcorecode-harness-sdk`, `nexcorecode-harness-runtime-bin` and `nexcorecode_harness*` | M3 |

Package names use `harness-` instead of `dsh-` because `dsh` abbreviates DeepSeek Harness, and NexCoreCode-Engine-Artifacts already publishes `@nexcorecode/core`, `@nexcorecode/mcp`, `@nexcorecode/tools` and other short names, so dropping the prefix would collide with them.

## Kept as is

- `LICENSE` with DeepSeek's copyright and permission notice, and "built on DeepSeek Harness" attribution.
- DeepSeek as a model provider: `DEEPSEEK_API_KEY`, `DEEPSEEK_BASE_URL`, the `deepseek-official` provider, DeepSeek model names and the DeepSeek account integration.
- The external `@deepseek-ai/libreoffice-kit*` packages.
- Links to the upstream repository and its history, including issues, pull requests and release tags such as `dsh-v0.2.2`.
- Frozen generations: archived Agent Notes under `.agents/notes/archived/`, release and historical-format files under `docs/persistence-changes/`, historical session fixtures that a `snapshot.yml` pins to a `sessionFormat.version`, and the `packages/session/session-format-v*-to-v*` migrations, which must keep matching the names that old sessions recorded.
- The Session format: event types, discriminators and `SESSION_FORMAT_VERSION`.
- Internal TypeScript identifiers such as `Dsh*` and internal unscoped `dsh-` names, unless a later milestone shows one to users.
- Generated files are regenerated instead of edited: `pnpm-lock.yaml`, `THIRD_PARTY_NOTICES.md` and the generated catalogs.

## Persisted package names

Session logs record the package name of the plugin that produced a message in `source.plugin`; 533 snapshot lines hold such names, for example `@deepseek-ai/dsh-system-prompt`. After M1, new sessions record the `@nexcorecode/` names, while sessions recorded earlier keep the `@deepseek-ai/` names.

- The migration packages and historical fixtures keep the old names.
- Every current reader that compares a recorded plugin name with a package name accepts the old name through one alias table owned by the session package, so B3 holds. M1 starts with an audit that lists each such comparison.
- Current-generation snapshot outputs are regenerated with the snapshot refresh script, and every resulting diff is reviewed before commit.

## Rename script

- `scripts/nexcore-rename.ts` applies the mapping as exact string replacements to tracked text files and skips the paths in [Kept as is](#kept-as-is).
- It renames no files or directories in M1, because workspace directories do not contain the scope.
- It prints the number of replacements per file and fails when a change would touch a skipped path.
- It is idempotent, and `--check` exits non-zero while anything is left to rename, which upstream merges and CI can use.
- It runs first on one package group, the output is reviewed, and only then does it run on the whole repository.

## Milestones

**M1 Package scope.**

1. Audit the readers that compare persisted plugin names, and add the alias table with its regression test.
2. Write the rename script, run it on `packages/util/`, and review the diff.
3. Run it on the whole repository, including the scope constant in `scripts/rescope-vendor.ts` so later vendor syncs produce the new scope.
4. Regenerate `pnpm-lock.yaml` with `pnpm install` under Node 24 and pnpm 11.28.5, and regenerate `THIRD_PARTY_NOTICES.md` and the generated catalogs.
5. Run the B1 checks; refresh current-generation snapshots and SDK expected outputs where the plugin names appear.
6. Add an upgrade guide entry for the package names and for `cordis.yml` profiles that name plugins by package.

**M2 Surface.** Product name, the `nexcore` command with the `dsh` alias, icons from the NexCoreCode logo, window titles, the about dialog, README and website with their Chinese counterparts, and model-visible "DSH" wording in prompts. Changing prompt text changes model requests, so the affected snapshots need a re-recording with a DeepSeek API key, or a reviewed refresh where replay allows it.

**M3 Identity.** Home directory and environment variables with fallback to the old names, desktop app identifiers, Python distribution and module names, and an upgrade guide entry for each.

## Risks

| Risk | Mitigation |
|---|---|
| A change across 8,000 files is hard to review | Review the script, its mapping and its skip list instead of each line; one commit per milestone; `--check` shows that nothing was missed |
| Every upstream release needs the rename before it merges | Run the script on the upstream release first; record the merge procedure in an Agent Note |
| Old sessions stop resuming because their plugin names changed | Alias table and the B3 regression test |
| Prompt wording changes in M2 need re-recorded snapshots | Ask the owner for a DeepSeek API key for recording, or keep model-visible wording for a later milestone |
| `@nexcorecode` on npm, the name and the trademark are not yet secured | Confirm npm scope ownership and run the trademark check before publishing (plan section 13) |

## Recovery

Nothing is published while this work stays on the branch. Each milestone is its own commit series, so `git revert` undoes one milestone without touching the others. The mapping lives only in the rename script; to choose a different package prefix, revert M1 and run the script again with the new mapping.
