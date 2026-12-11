/**
 * Shared filesystem path helpers for Harness user data.
 *
 * @module @nexcorecode/harness-home-paths
 */

import { existsSync } from 'node:fs'
import { opendir, realpath } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'

/** Directory name for the default Harness home under the OS home. */
export const NEXCORE_HOME_DIR_NAME = '.nexcore'

/** Stable user-facing display form for the default Harness home. */
export const DEFAULT_NEXCORE_HOME_DISPLAY = `~/${NEXCORE_HOME_DIR_NAME}`

/** Environment variable that overrides the default Harness home. */
export const NEXCORE_HOME_ENV = 'NEXCORE_HOME'

/**
 * Directory name of the home that earlier releases created. The default home
 * falls back to it while it exists and `~/.nexcore` does not.
 * New code names {@link NEXCORE_HOME_DIR_NAME}; this name is read only as a fallback.
 */
export const DSH_HOME_DIR_NAME = '.dsh'

/**
 * Display form of the legacy default home, used while the home falls back to it.
 * New code names {@link DEFAULT_NEXCORE_HOME_DISPLAY}.
 */
export const DEFAULT_DSH_HOME_DISPLAY = `~/${DSH_HOME_DIR_NAME}`

/**
 * Legacy environment variable that overrides the home when `NEXCORE_HOME` is unset.
 * Children and agent shells still receive it, so it names the resolved home.
 * New code reads {@link NEXCORE_HOME_ENV} first; this name is read only as a fallback.
 */
export const DSH_HOME_ENV = 'DSH_HOME'

/** Directory name for the default shared agent configuration root under the OS home. */
export const AGENTS_HOME_DIR_NAME = '.agents'

/** Stable user-facing display form for the default shared agent configuration root. */
export const DEFAULT_AGENTS_HOME_DISPLAY = `~/${AGENTS_HOME_DIR_NAME}`

/** Environment variable that overrides the default shared agent configuration root. */
export const NEXCORE_AGENTS_HOME_ENV = 'NEXCORE_AGENTS_HOME'

/**
 * Legacy environment variable that overrides the shared agent configuration
 * root when `NEXCORE_AGENTS_HOME` is unset.
 * New code reads {@link NEXCORE_AGENTS_HOME_ENV} first; this name is read only as a fallback.
 */
export const AGENTS_HOME_ENV = 'DSH_AGENTS_HOME'

/**
 * Give a native filesystem watcher one canonical spelling of a path, even
 * when its final components do not exist yet. The deepest existing ancestor
 * is resolved through {@link realpath}; when a suffix is missing, that
 * ancestor is also proved to be an enumerable directory before the suffix is
 * restored. This prevents Windows from treating a regular-file ancestor as
 * ordinary absence, and prevents short-name aliases from being mixed with
 * long paths emitted by the native watcher backend.
 * @param path - Watch target or root, resolved against the current directory.
 * @returns the target with its existing ancestor canonicalized.
 * @throws when ancestor traversal encounters an error other than absence, or
 * the existing ancestor of a missing suffix is not an enumerable directory.
 */
export async function canonicalizeWatchPath(path: string): Promise<string> {
  let current = resolve(path)
  const missing: string[] = []
  while (true) {
    try {
      const canonical = await realpath(current)
      if (missing.length > 0) {
        // A Windows file-as-parent probe reports ENOENT. Opening the resolved
        // ancestor preserves the cross-platform directory requirement.
        const directory = await opendir(canonical)
        await directory.close()
      }
      return join(canonical, ...missing.reverse())
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      const parent = dirname(current)
      /* v8 ignore next -- a filesystem root exists, so traversal resolves before this guard */
      if (parent === current) throw error
      missing.push(basename(current))
      current = parent
    }
  }
}

/**
 * Resolve the default Harness home using Node's platform path rules.
 *
 * The default is `~/.nexcore`. While `~/.nexcore` does not exist and the
 * `~/.dsh` home of an earlier release does, the default stays `~/.dsh`, so an
 * upgrade never splits one person's data across two homes. Nothing is moved.
 * @returns the absolute default harness home path.
 */
export function defaultDshHome(): string {
  const home = join(homedir(), NEXCORE_HOME_DIR_NAME)
  if (existsSync(home)) return home
  const legacy = join(homedir(), DSH_HOME_DIR_NAME)
  return existsSync(legacy) ? legacy : home
}

/**
 * Report whether the Harness home resolves to the legacy `~/.dsh` default.
 * @param env - environment mapping used to read the home overrides.
 * @returns a one-line notice for standard error, or `undefined` when the home is not the legacy default.
 */
export function legacyHomeNotice(env: Record<string, string | undefined> = process.env): string | undefined {
  if (nonBlank(env[NEXCORE_HOME_ENV]) !== undefined || nonBlank(env[DSH_HOME_ENV]) !== undefined) return undefined
  if (defaultDshHome() !== join(homedir(), DSH_HOME_DIR_NAME)) return undefined
  return `using the legacy home ${DEFAULT_DSH_HOME_DISPLAY}; rename it to ${DEFAULT_NEXCORE_HOME_DISPLAY} or set ${NEXCORE_HOME_ENV}`
}

function nonBlank(value: string | undefined): string | undefined {
  return value !== undefined && value.trim().length > 0 ? value : undefined
}

/**
 * Resolve the default shared agent configuration root using Node's platform path rules.
 * @returns the absolute default shared agent configuration root.
 */
export function defaultAgentsHome(): string {
  return join(homedir(), AGENTS_HOME_DIR_NAME)
}

/**
 * Expand supported tilde prefixes against the operating-system home.
 * @param path - configured path that may begin with `~`, `~/`, or `~\`.
 * @returns the expanded path, or the original value when no supported prefix is present.
 */
export function expandHomePath(path: string): string {
  if (path === '~') return homedir()
  if (path.startsWith('~/') || path.startsWith('~\\')) return join(homedir(), path.slice(2))
  return path
}

/**
 * Resolve one user-data root from an explicit path, an environment override, and a default.
 * @param configured - explicit path, which has highest precedence.
 * @param env - environment mapping to read.
 * @param envName - environment variable that overrides the default.
 * @param fallback - default root, used when neither the explicit path nor the environment provides one.
 * @returns the normalized absolute root.
 */
function resolveRoot(
  configured: string | undefined,
  env: Record<string, string | undefined>,
  envNames: readonly string[],
  fallback: () => string,
): string {
  const fromEnv = envNames.map(name => nonBlank(env[name])).find(value => value !== undefined)
  const selected = configured ?? fromEnv ?? fallback()
  return resolve(expandHomePath(selected))
}

/**
 * Label one resolved user-data root symbolically for user-facing display.
 * @param resolvedRoot - absolute path returned by the matching resolver.
 * @param defaultRoot - absolute default root whose symbolic label applies to a match.
 * @param defaultLabel - symbolic label for the default root.
 * @param envName - environment variable name that labels any other root.
 * @returns the symbolic label.
 */
function rootDisplay(resolvedRoot: string, defaultRoot: string, defaultLabel: string, envName: string): string {
  return resolvedRoot === resolve(defaultRoot) ? defaultLabel : `$${envName}`
}

/**
 * Resolve the single-root Harness home.
 *
 * Precedence, highest first: an explicit configured path, `$NEXCORE_HOME`,
 * the legacy `$DSH_HOME`, then the default from {@link defaultDshHome}. The
 * harness keeps all user data under one root. An empty or whitespace-only
 * variable is treated as unset, so a blank override never resolves the home
 * to the current working directory.
 * @param configured - explicit harness-home override, which has highest precedence.
 * @param env - environment mapping used to read `NEXCORE_HOME` and `DSH_HOME`.
 * @returns the normalized absolute harness home path.
 */
export function resolveDshHome(configured?: string, env: Record<string, string | undefined> = process.env): string {
  return resolveRoot(configured, env, [NEXCORE_HOME_ENV, DSH_HOME_ENV], defaultDshHome)
}

/**
 * Resolve the shared agent configuration root.
 *
 * Precedence, highest first: an explicit configured path, `$NEXCORE_AGENTS_HOME`,
 * the legacy `$DSH_AGENTS_HOME`, then `~/.agents`. The root holds configuration
 * shared with other agent tools, so it stays independent of the Harness home.
 * An empty or whitespace-only variable is treated as unset, so a blank override
 * never resolves the root to the current working directory.
 * @param configured - explicit shared-root override, which has highest precedence.
 * @param env - environment mapping used to read `NEXCORE_AGENTS_HOME` and `DSH_AGENTS_HOME`.
 * @returns the normalized absolute shared agent configuration root.
 */
export function resolveAgentsHome(configured?: string, env: Record<string, string | undefined> = process.env): string {
  return resolveRoot(configured, env, [NEXCORE_AGENTS_HOME_ENV, AGENTS_HOME_ENV], defaultAgentsHome)
}

/**
 * Join path segments onto the resolved DeepSeek Harness home. It addresses the
 * existing top-level entries; a new path uses {@link dshPath} with its category.
 * @param segments - path segments appended to the Harness home; an empty list returns the home itself.
 * @returns the normalized absolute joined path.
 */
export function dshHomePath(...segments: string[]): string {
  return join(resolveDshHome(), ...segments)
}

/**
 * Join path segments onto the resolved Harness home's `cache` directory without creating it; no arguments returns the directory itself.
 * @param optionsOrSegment - explicit home override, or the first path segment; omission uses the default home resolution.
 * @param segments - additional path segments after the first child, if any.
 * @returns the normalized absolute cache path.
 */
export function dshCachePath(optionsOrSegment: { dshHome?: string } | string = {}, ...segments: string[]): string {
  if (typeof optionsOrSegment === 'string') return dshPath('cache', optionsOrSegment, ...segments)
  return dshPath({ category: 'cache', dshHome: optionsOrSegment.dshHome }, ...segments)
}

/**
 * Category directory under the Harness home, named after the XDG Base Directory
 * kinds. A new file kept under `$DSH_HOME` belongs to exactly one category, and
 * the category directory name equals the category. Existing top-level entries,
 * such as `sessions/`, `profiles/`, and `.credentials.yaml`, keep their current
 * locations; the [home path categories proposal](../../../../.agents/notes/proposed/architecture/2026-11-04-dsh-home-path-categories.md)
 * lists every path and its category:
 *
 * - `config`: files a person writes or edits to configure the harness.
 * - `data`: durable records whose loss loses user work, sign-ins, or installed
 *   software, such as Sessions, profiles, attachments, credentials, and runtimes.
 * - `state`: records that persist across runs but whose loss only resets
 *   history or derived indexes, such as logs, upload indexes, and ids.
 * - `cache`: content that can be rebuilt or downloaded again.
 * - `backup`: backup archives the harness writes; deleting them never affects
 *   a running harness or the records they copy.
 */
export type DshHomeCategory = 'config' | 'data' | 'state' | 'cache' | 'backup'

/** A category directory under an explicitly configured Harness home. */
export interface DshPathLocation {
  /** Category directory to join under. */
  category: DshHomeCategory
  /**
   * Explicit harness-home override, resolved by {@link resolveDshHome};
   * omission uses `$NEXCORE_HOME`, `$DSH_HOME`, then the default home.
   */
  dshHome?: string | undefined
}

/**
 * Join path segments onto one category directory of the Harness home without
 * creating it. An owner passes its own directory name, normally its package
 * name without the `@nexcorecode/harness-` prefix, as the first segment.
 * @param location - category under the resolved home, or a category with an explicit home override.
 * @param segments - path segments appended to the category directory; an empty list returns the directory itself.
 * @returns the normalized absolute path.
 */
export function dshPath(location: DshHomeCategory | DshPathLocation, ...segments: string[]): string {
  const { category, dshHome } = typeof location === 'string' ? { category: location, dshHome: undefined } : location
  return join(resolveDshHome(dshHome), category, ...segments)
}

/**
 * Describe a resolved harness home symbolically for user-facing display.
 *
 * It never returns an absolute machine path: the default home is labelled
 * `~/.nexcore`, or `~/.dsh` while the default falls back to it, and any
 * configured home is labelled `$NEXCORE_HOME`, or `$DSH_HOME` when only the
 * legacy variable is set.
 * @param resolvedHome - the absolute path returned by {@link resolveDshHome}.
 * @param env - environment mapping used to choose the variable name.
 * @returns the symbolic label.
 */
export function dshHomeDisplay(resolvedHome: string, env: Record<string, string | undefined> = process.env): string {
  const fallback = defaultDshHome()
  const defaultLabel = fallback === join(homedir(), DSH_HOME_DIR_NAME) ? DEFAULT_DSH_HOME_DISPLAY : DEFAULT_NEXCORE_HOME_DISPLAY
  const legacyOnly = nonBlank(env[NEXCORE_HOME_ENV]) === undefined && nonBlank(env[DSH_HOME_ENV]) !== undefined
  const envName = legacyOnly ? DSH_HOME_ENV : NEXCORE_HOME_ENV
  return rootDisplay(resolvedHome, fallback, defaultLabel, envName)
}

/**
 * Describe a resolved shared agent configuration root symbolically for user-facing display.
 *
 * It never returns an absolute machine path: the default root is labelled
 * `~/.agents`, and any configured root is labelled `$NEXCORE_AGENTS_HOME`, or
 * `$DSH_AGENTS_HOME` when only the legacy variable is set.
 * @param resolvedHome - the absolute path returned by {@link resolveAgentsHome}.
 * @param env - environment mapping used to choose the variable name in the label.
 * @returns `~/.agents` for the default root, otherwise the variable label.
 */
export function agentsHomeDisplay(resolvedHome: string, env: Record<string, string | undefined> = process.env): string {
  const legacyOnly = nonBlank(env[NEXCORE_AGENTS_HOME_ENV]) === undefined && nonBlank(env[AGENTS_HOME_ENV]) !== undefined
  const envName = legacyOnly ? AGENTS_HOME_ENV : NEXCORE_AGENTS_HOME_ENV
  return rootDisplay(resolvedHome, defaultAgentsHome(), DEFAULT_AGENTS_HOME_DISPLAY, envName)
}
