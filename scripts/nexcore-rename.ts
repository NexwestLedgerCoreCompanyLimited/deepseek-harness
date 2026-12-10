// SPDX-License-Identifier: SUL-1.0
/**
 * Rename the DeepSeek Harness npm scope to the NexCoreCode scope in tracked text files, and the
 * `dsh` command to `nexcore` where Markdown code shows it.
 *
 * `@deepseek-ai/dsh-<name>` becomes `@nexcorecode/harness-<name>`, `@deepseek-ai/dsh` becomes
 * `@nexcorecode/harness`, and every other `@deepseek-ai/<name>` becomes `@nexcorecode/<name>`.
 * The rules cover the plain spelling, the spellings inside regular expressions, Windows paths and
 * split path segments, and the dashed and joined spellings that heading slugs and npm tarball
 * names use. The external `@deepseek-ai/libreoffice-kit*` packages, frozen Session generations,
 * frozen documents including the upgrade guides of released versions, the recorded npm
 * resolution of the published `@deepseek-ai/dsh` package, and the plugin names that released
 * sessions recorded keep their spelling. plans/nexcorecode-rebrand.md explains each rule.
 *
 * A recorded inventory of a source-form gate keys each allowance by a fingerprint of the finding's
 * syntax tokens, and a renamed string literal inside a finding changes that fingerprint. The rename
 * moves each such allowance to the renamed fingerprint, so the recorded counts stay the same.
 *
 * In Markdown, `dsh` becomes `nexcore` where a code span or fenced code block invokes it with a
 * launcher argument, such as `dsh web` or `pnpm dsh --profile headless`, and where a code span that
 * holds only `dsh` names the command, as in "the `dsh` CLI". Prose, output prefixes such as
 * `dsh web:`, manifest keys such as `engines.dsh`, test inputs and expected outputs, snapshot text,
 * and the Python and Desktop documents, whose `dsh` commands later milestones rename, keep `dsh`.
 *
 * Usage: `node --experimental-strip-types scripts/nexcore-rename.ts [--check] [path-prefix ...]`.
 * With `--check` it writes nothing and exits 1 while a tracked file still needs the rename. It needs
 * installed dependencies, because the inventory gates parse source with TypeScript.
 */
import { execFileSync } from 'node:child_process'
import { lstatSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { countInventory, isInventorySource, type InventoryBaseline, type InventoryFinding } from './baseline-inventory.ts'
import { findEmptyCatches } from './verify-empty-catch.ts'
import { findUnknownCasts } from './verify-no-unknown-casts.ts'

const root = resolve(import.meta.dirname, '..')

const NEW_SCOPE = '@nexcorecode'
const OLD_NAME_PREFIX = 'dsh'
const NEW_NAME_PREFIX = 'harness'
const KEPT_EXTERNAL_NAME = 'libreoffice-kit'
const OLD_COMMAND = 'dsh'
const NEW_COMMAND = 'nexcore'

/**
 * The scope, an optional separator and an optional package name that decides the rename. The
 * separators are `/`, a regular-expression `\/` or escaped `\\/`, a URL-encoded `%2f` or `%2F`, a
 * Windows `\` or escaped `\\`, and a quoted argument list such as `'@deepseek-ai', 'dsh-core'`.
 */
const SCOPED_NAME = /@deepseek-ai(\/|\\\/|\\\\\/|%2[fF]|\\\\|\\|['"`]\s*,\s*['"`])?(libreoffice-kit|dsh(?!\w))?/gu

/** The dashed spelling: a heading slug or npm tarball name such as `deepseek-ai-dsh-core`. */
const DASHED_NAME = /deepseek-ai-(dsh(?!\w))?/gu

/** The slug spelling without the slash, such as `deepseek-aidsh-tool-bash` for `@deepseek-ai/dsh-tool-bash`. */
const JOINED_NAME = /deepseek-ai(?:(dsh)(?![a-z0-9_])|(?=[a-z]))/gu

/** A file in the upgrade guides of one release, `docs/upgrade-guide/v<version>/`. */
const UPGRADE_GUIDE = /^docs\/upgrade-guide\/v([^/]+)\//u

/** A Session JSONL path with a `.v<N>` generation suffix, or a `session[.<n>].jsonl` v0 file. */
const SESSION_FIXTURE = /^(?:(.+)\/)?(?:[^/]+\.v(\d+)|session(?:\.\d+)?)\.jsonl$/u

/**
 * A plugin message source as released sessions recorded it, in TypeScript, JSON or escaped JSON,
 * for example `kind: 'plugin', plugin: '@deepseek-ai/dsh-system-prompt'`.
 */
const RECORDED_PLUGIN_SOURCE = /kind\\?["']?\s*:\s*\\?["']plugin\\?["']\s*,\s*\\?["']?plugin\\?["']?\s*:\s*\\?["']@deepseek-ai\/[\w-]+/gu

/** Paths whose text is frozen, generated from other files, or describes this rename. */
const SKIPPED_PATHS: readonly RegExp[] = [
  /^LICENSE$/u,
  /^LICENSING\.md$/u,
  /^licenses\//u,
  /^plans\//u,
  /^\.agents\/notes\/archived\//u,
  /^docs\/persistence-changes\//u,
  /^scripts\/nexcore-rename(?:\.spec)?\.ts$/u,
  /^docs\/upgrade-guide\/v[^/]+\/package-scope-nexcorecode\//u,
  /^docs\/upgrade-guide\/v[^/]+\/nexcore-command\//u,
  // The recorded public npm resolution of the published @deepseek-ai/dsh package and its catalog.
  /^scripts\/dependency-catalog\//u,
  /^scripts\/gen-dependency-catalog(?:\.spec)?\.ts$/u,
  /^docs\/dependency-catalog\.json$/u,
]

/**
 * Markdown paths that keep the `dsh` command in addition to {@link SKIPPED_PATHS}: test inputs and
 * expected outputs, snapshot text that models see, vendored copies, and the Python and Desktop
 * documents, whose wheel and application still install a command named `dsh`.
 */
const COMMAND_SKIPPED_PATHS: readonly RegExp[] = [
  /^snapshots\//u,
  /(?:^|\/)(?:expected|fixtures)\//u,
  /^vendor\//u,
  /^python\//u,
  /^apps\/desktop\//u,
]

/**
 * Launcher arguments that follow the command name in an invocation: launcher flags, help
 * placeholders, the shipped profile names and the `plugin` forwarder.
 */
const COMMAND_ARGUMENT = String.raw`(?:--profile|--patch|--help|--version|--dump-config-schema|--dump-default-config|--dump-config`
  + String.raw`|--from-default-profile|-h|-V|\[--profile\]|<[a-z.-]+>|\.\.\.|…|web|tui|headless|acp|sdk-minimal|sdk|rescue|plugin|cua-mcp)`

/**
 * `dsh` as a command word followed by a launcher argument. An argument followed by `:`, `-` or a
 * word character is part of an output prefix such as `dsh web:` or `dsh plugin-manager:`, and a
 * preceding `:` belongs to a script name such as `release:dsh`.
 */
const COMMAND_INVOCATION = new RegExp(String.raw`(?<![\w@/.$:-])${OLD_COMMAND}(?= ${COMMAND_ARGUMENT}(?![\w:-]))`, 'gu')

/** A code span that holds only the command name, followed by a word that names it as the command. */
const COMMAND_NAME = new RegExp(`\`${OLD_COMMAND}\`(?= (?:CLI|launcher|commands|command|bin|executable|命令|启动器|可执行程序)(?![A-Za-z]))`, 'gu')

/** A code span delimited by one run of backticks. */
const CODE_SPAN = /(`+)(?!`)(.+?)(?<!`)\1(?!`)/gu

/** An opening or closing code fence. */
const FENCE = /^ {0,3}(`{3,}|~{3,})/u

/** One spelling that released Session generations recorded and that the files under `path` must keep. */
export interface KeptLiteral {
  /** Repository-relative paths that keep the spelling. */
  readonly path: RegExp
  /** The exact recorded spelling. */
  readonly literal: string
}

/** Legacy plugin names that the Session format migrations match in released sessions. */
export const KEPT_LITERALS: readonly KeptLiteral[] = [
  { path: /^packages\/session\/session-format-v\d+-to-v\d+\//u, literal: '@deepseek-ai/dsh-system-prompt' },
]

/** Facts about the repository that decide which Session fixtures and upgrade guides are frozen. */
export interface RenameContext {
  /** The current `SESSION_FORMAT_VERSION`; fixtures of an earlier generation are frozen. */
  readonly sessionFormatVersion: number
  /** Scenario directories whose `snapshot.yml` pins a `sessionFormat`; their fixtures are frozen. */
  readonly pinnedScenarios: ReadonlySet<string>
  /** The root `package.json` version; upgrade guides of every other, released version are frozen. */
  readonly version: string
}

/** Result of renaming one file's text. */
export interface RenameResult {
  /** The renamed text; equal to the input when nothing changed. */
  readonly text: string
  /** Number of replaced spellings. */
  readonly replacements: number
}

/**
 * Decide whether a tracked path keeps its text unchanged.
 * @param file - Repository-relative path with `/` separators.
 * @param context - Session format version, pinned scenarios and root version.
 * @returns true for frozen, generated-elsewhere and self-describing paths.
 */
export function isSkippedPath(file: string, context: RenameContext): boolean {
  if (SKIPPED_PATHS.some(pattern => pattern.test(file))) return true
  const guide = UPGRADE_GUIDE.exec(file)
  if (guide !== null) return guide[1] !== context.version
  const fixture = SESSION_FIXTURE.exec(file)
  if (fixture === null) return false
  const directory = fixture[1] ?? ''
  const generation = fixture[2] === undefined ? 0 : Number(fixture[2])
  return generation < context.sessionFormatVersion || context.pinnedScenarios.has(directory)
}

/**
 * Decide whether a tracked path keeps the `dsh` command unchanged.
 * @param file - Repository-relative path with `/` separators.
 * @param context - Session format version, pinned scenarios and root version.
 * @returns true for every path that is not Markdown, and for frozen, test, snapshot, vendored, Python and Desktop Markdown.
 */
export function isCommandSkippedPath(file: string, context: RenameContext): boolean {
  return !file.endsWith('.md') || isSkippedPath(file, context) || COMMAND_SKIPPED_PATHS.some(pattern => pattern.test(file))
}

function renameInvocations(text: string): RenameResult {
  let replacements = 0
  const renamed = text.replace(COMMAND_INVOCATION, () => {
    replacements += 1
    return NEW_COMMAND
  })
  return { text: renamed, replacements }
}

/**
 * Take the width that the longer command name added out of the padding before a trailing `#`
 * comment, so that comments aligned in one code block stay aligned.
 */
function keepCommentColumn(line: string, replacements: number): string {
  const added = replacements * (NEW_COMMAND.length - OLD_COMMAND.length)
  const padding = new RegExp(String.raw`(\S)( {${String(added + 1)},})#`, 'u')
  return line.replace(padding, (_match: string, before: string, spaces: string) => `${before}${spaces.slice(added)}#`)
}

/**
 * Rename the `dsh` command to `nexcore` where Markdown code shows it: invocations inside code spans
 * and fenced code blocks, and code spans that name the command.
 * @param text - The Markdown text.
 * @returns The renamed text and the number of replaced command names.
 */
export function renameCommandInMarkdown(text: string): RenameResult {
  let replacements = 0
  let fence: string | undefined
  const lines = text.split('\n').map((line) => {
    const marker = FENCE.exec(line)?.[1]
    if (fence === undefined && marker !== undefined) {
      fence = marker
      return line
    }
    if (fence !== undefined) {
      if (marker !== undefined && marker[0] === fence[0] && marker.length >= fence.length && line.trim() === marker) {
        fence = undefined
        return line
      }
      const renamed = renameInvocations(line)
      replacements += renamed.replacements
      return renamed.replacements === 0 ? line : keepCommentColumn(renamed.text, renamed.replacements)
    }
    return line
      .replace(CODE_SPAN, (span: string) => {
        const renamed = renameInvocations(span)
        replacements += renamed.replacements
        return renamed.text
      })
      .replace(COMMAND_NAME, () => {
        replacements += 1
        return `\`${NEW_COMMAND}\``
      })
  })
  return { text: lines.join('\n'), replacements }
}

/**
 * Rename the scope spellings in one file's text, keeping the legacy literals that apply to it.
 * @param file - Repository-relative path, which selects the kept literals.
 * @param text - The file's text.
 * @returns The renamed text and the number of replaced spellings.
 */
export function renameText(file: string, text: string): RenameResult {
  const placeholders: string[] = []
  let working = text.replace(RECORDED_PLUGIN_SOURCE, (match: string) => {
    placeholders.push(match)
    return placeholder(placeholders.length - 1)
  })
  for (const literal of KEPT_LITERALS.filter(entry => entry.path.test(file)).map(entry => entry.literal)) {
    working = working.split(literal).join(placeholder(placeholders.length))
    placeholders.push(literal)
  }
  let replacements = 0
  working = working.replace(SCOPED_NAME, (match: string, separator: string | undefined, name: string | undefined) => {
    if (name === KEPT_EXTERNAL_NAME) return match
    replacements += 1
    const scope = NEW_SCOPE + (separator ?? '')
    return name === OLD_NAME_PREFIX ? scope + NEW_NAME_PREFIX : scope
  })
  working = working.replace(DASHED_NAME, (_match: string, name: string | undefined) => {
    replacements += 1
    return name === OLD_NAME_PREFIX ? `${NEW_SCOPE.slice(1)}-${NEW_NAME_PREFIX}` : `${NEW_SCOPE.slice(1)}-`
  })
  working = working.replace(JOINED_NAME, (_match: string, name: string | undefined) => {
    replacements += 1
    return name === OLD_NAME_PREFIX ? NEW_SCOPE.slice(1) + NEW_NAME_PREFIX : NEW_SCOPE.slice(1)
  })
  placeholders.forEach((literal, index) => {
    working = working.split(placeholder(index)).join(literal)
  })
  return { text: working, replacements }
}

/** A marker that cannot occur in a text file, because text files hold no NUL characters. */
function placeholder(index: number): string {
  return `\u0000nexcore-rename-kept-${String(index)}\u0000`
}

/**
 * Read the current Session format version from the core session package.
 * @param repoRoot - Repository root.
 * @returns The value of `SESSION_FORMAT_VERSION`.
 */
export function readSessionFormatVersion(repoRoot: string): number {
  const source = readFileSync(resolve(repoRoot, 'packages/core/session/src/types.ts'), 'utf8')
  const match = /export const SESSION_FORMAT_VERSION = (\d+)/u.exec(source)
  if (match?.[1] === undefined) throw new Error('nexcore-rename: SESSION_FORMAT_VERSION not found in packages/core/session/src/types.ts')
  return Number(match[1])
}

/**
 * Read the root package version, whose upgrade-guide directory is the only one that still changes.
 * @param repoRoot - Repository root.
 * @returns The `version` field of the root `package.json`.
 */
export function readRootVersion(repoRoot: string): string {
  const manifest: unknown = JSON.parse(readFileSync(resolve(repoRoot, 'package.json'), 'utf8'))
  const version = isRecord(manifest) ? manifest.version : undefined
  if (typeof version !== 'string') throw new Error('nexcore-rename: the root package.json has no version')
  return version
}

function gitLines(repoRoot: string, args: readonly string[]): string[] {
  try {
    return execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
      .split('\0')
      .filter(line => line !== '')
  } catch (error) {
    // git grep exits 1 when no tracked file matches.
    if (error instanceof Error && 'status' in error && error.status === 1) return []
    throw error
  }
}

function readPinnedScenarios(repoRoot: string): Set<string> {
  const pinned = new Set<string>()
  for (const file of gitLines(repoRoot, ['ls-files', '-z', '--', 'snapshots/**/snapshot.yml'])) {
    if (/^sessionFormat:/mu.test(readFileSync(resolve(repoRoot, file), 'utf8'))) pinned.add(dirname(file))
  }
  return pinned
}

/** Source extensions whose files stay text even when a string literal holds a NUL character. */
const TEXT_EXTENSIONS = /\.(?:[cm]?[jt]sx?|json|jsonl|md|ya?ml|txt)$/u

function readTextFile(path: string): string | undefined {
  const stat = lstatSync(path, { throwIfNoEntry: false })
  if (stat === undefined || !stat.isFile()) return undefined
  const bytes = readFileSync(path)
  if (bytes.includes(0) && !TEXT_EXTENSIONS.test(path)) return undefined
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch (error) {
    // A file that is not valid UTF-8 is reported as unchanged rather than rewritten with replacement characters.
    if (error instanceof TypeError) return undefined
    throw error
  }
}

/** One gate's recorded inventory, whose fingerprints can include a renamed string literal. */
interface Inventory {
  /** Repository-relative path of the recorded inventory, as the gate declares it. */
  readonly baselinePath: string
  /** The gate's finder for one file, which returns findings in AST traversal order. */
  readonly find: (file: string, text: string) => readonly InventoryFinding[]
}

/**
 * The inventories whose finders ignore package names. The Cordis root gate is absent: its finder
 * matches imports by the renamed Cordis package name, and its fingerprints cover member accesses
 * that hold no package name, so its inventory stays valid without moves.
 */
const INVENTORIES: readonly Inventory[] = [
  { baselinePath: 'scripts/empty-catch.baseline.json', find: findEmptyCatches },
  { baselinePath: 'scripts/no-unknown-casts.baseline.json', find: findUnknownCasts },
]

/** One finding whose fingerprint the rename changes. */
export interface FingerprintMove {
  /** Repository-relative path of the renamed file. */
  readonly file: string
  /** Fingerprint before the rename. */
  readonly from: string
  /** Fingerprint after the rename. */
  readonly to: string
}

/**
 * Pair one file's findings before and after the rename. The rename rewrites only the text of
 * string, template, regular-expression and comment tokens, so both scans list the same findings in
 * the same order.
 * @param find - The gate's finder for one file.
 * @param file - Repository-relative path with `/` separators.
 * @param before - The file's text before the rename.
 * @param after - The file's text after the rename.
 * @returns The findings whose fingerprint changed, in traversal order.
 * @throws When the rename changes the number of findings in the file.
 */
export function moveFingerprints(find: Inventory['find'], file: string, before: string, after: string): FingerprintMove[] {
  if (!isInventorySource(file)) return []
  const original = find(file, before)
  const renamed = find(file, after)
  if (original.length !== renamed.length) {
    throw new Error(`nexcore-rename: the rename changed the number of gate findings in ${file}`)
  }
  return original.flatMap((finding, index) => {
    const to = renamed[index]?.fingerprint
    return to === undefined || to === finding.fingerprint ? [] : [{ file, from: finding.fingerprint, to }]
  })
}

/**
 * Move recorded allowances to the renamed fingerprints. A finding that the inventory does not allow
 * gets no allowance, so its gate still rejects it.
 * @param baseline - Recorded counts keyed by repository path and fingerprint; updated in place.
 * @param moves - Fingerprint changes from {@link moveFingerprints}.
 * @returns The number of moved allowances.
 */
export function moveAllowances(baseline: InventoryBaseline, moves: readonly FingerprintMove[]): number {
  let moved = 0
  for (const { file, from, to } of moves) {
    const counts = baseline[file]
    const allowance = counts?.[from] ?? 0
    if (counts === undefined || allowance === 0) continue
    const next = new Map(Object.entries(counts))
    next.set(from, allowance - 1)
    next.set(to, (next.get(to) ?? 0) + 1)
    baseline[file] = Object.fromEntries([...next].filter(([, count]) => count > 0))
    moved += 1
  }
  return moved
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isInventoryBaseline(value: unknown): value is InventoryBaseline {
  return isRecord(value) && Object.values(value).every(counts => isRecord(counts)
    && Object.values(counts).every(count => typeof count === 'number' && Number.isSafeInteger(count) && count > 0))
}

/** A file's renamed text, held until every check has passed. */
interface PendingWrite {
  /** Absolute path of the file. */
  readonly path: string
  /** The file's new text. */
  readonly text: string
}

function moveInventoryAllowances(
  repoRoot: string,
  inventory: Inventory,
  moves: readonly FingerprintMove[],
  check: boolean,
): PendingWrite | undefined {
  const path = resolve(repoRoot, inventory.baselinePath)
  const baseline: unknown = JSON.parse(readFileSync(path, 'utf8'))
  if (!isInventoryBaseline(baseline)) throw new Error(`nexcore-rename: ${inventory.baselinePath} is not a recorded inventory`)
  const moved = moveAllowances(baseline, moves)
  const verb = check ? 'need' : 'got'
  console.log(`nexcore-rename: ${inventory.baselinePath}: ${String(moved)} allowances ${verb} renamed fingerprints.`)
  if (moved === 0) return undefined
  // Rebuilding the counts through countInventory keeps the gate's own file and fingerprint order.
  const findings = Object.entries(baseline).flatMap(([file, counts]) => Object.entries(counts)
    .flatMap(([fingerprint, count]) => Array.from({ length: count }, () => ({ file, fingerprint }))))
  return { path, text: `${JSON.stringify(countInventory(findings), null, 2)}\n` }
}

function run(repoRoot: string, check: boolean, prefixes: readonly string[]): number {
  const context: RenameContext = {
    sessionFormatVersion: readSessionFormatVersion(repoRoot),
    pinnedScenarios: readPinnedScenarios(repoRoot),
    version: readRootVersion(repoRoot),
  }
  const candidates = gitLines(repoRoot, ['grep', '-z', '-l', '-F', '-e', 'deepseek-ai', '-e', OLD_COMMAND, '--', ...prefixes])
  const writes: PendingWrite[] = []
  let total = 0
  const moves = INVENTORIES.map((): FingerprintMove[] => [])
  for (const file of candidates) {
    if (isSkippedPath(file, context)) continue
    const path = resolve(repoRoot, file)
    const text = readTextFile(path)
    if (text === undefined) continue
    const scoped = renameText(file, text)
    const result = isCommandSkippedPath(file, context) ? scoped : renameCommandInMarkdown(scoped.text)
    const replacements = scoped.replacements + (result === scoped ? 0 : result.replacements)
    if (result.text === text) continue
    total += replacements
    INVENTORIES.forEach((inventory, index) => moves[index]?.push(...moveFingerprints(inventory.find, file, text, result.text)))
    console.log(`${String(replacements).padStart(6)}  ${file}`)
    writes.push({ path, text: result.text })
  }
  const verb = check ? 'need' : 'got'
  console.log(`nexcore-rename: ${String(writes.length)} files ${verb} ${String(total)} replacements.`)
  const renamedFiles = writes.length
  INVENTORIES.forEach((inventory, index) => {
    const pending = moves[index] ?? []
    const write = pending.length === 0 ? undefined : moveInventoryAllowances(repoRoot, inventory, pending, check)
    if (write !== undefined) writes.push(write)
  })
  // Writing only after every file and inventory passed its checks leaves the tree unchanged on failure.
  if (!check) for (const { path, text } of writes) writeFileSync(path, text)
  return check && renamedFiles > 0 ? 1 : 0
}

const invokedPath = process.argv[1]
const isMain = invokedPath !== undefined && import.meta.url === pathToFileURL(resolve(invokedPath)).href
if (isMain) {
  const args = process.argv.slice(2)
  const check = args.includes('--check')
  const prefixes = args.filter(arg => arg !== '--check')
  process.exitCode = run(root, check, prefixes)
}
