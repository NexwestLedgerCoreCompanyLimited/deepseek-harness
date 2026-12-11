/** The bundle package names the dsh installation selects, offers, installs on demand, or retires. */

/** Installation-owned defaults used when a shipped profile is first opened. */
export interface ProfileTemplate {
  /** Ordered bundle layer list. */
  bundles: readonly string[]
}

/** The shipped profile templates auto-initialized on first use, by name. */
export const PROFILE_TEMPLATES: Record<string, ProfileTemplate> = {
  acp: {
    bundles: ['@nexcorecode/harness-base', '@nexcorecode/harness-acp-app'],
  },
  web: {
    bundles: ['@nexcorecode/harness-base', '@nexcorecode/harness-web-app'],
  },
  headless: {
    bundles: ['@nexcorecode/harness-base', '@nexcorecode/harness-headless'],
  },
  sdk: {
    bundles: ['@nexcorecode/harness-base', '@nexcorecode/harness-sdk-app'],
  },
  'sdk-minimal': {
    bundles: ['@nexcorecode/harness-sdk-minimal'],
  },
}

/**
 * Installation-owned bundle tuples that an earlier release wrote into a shipped profile; app-boot replaces an exact
 * match with the {@link PROFILE_TEMPLATES} entry of the same name and leaves every other list untouched.
 */
export const INSTALLATION_OWNED_PROFILE_TUPLES: Readonly<Record<string, readonly string[]>> = {
  headless: ['@nexcorecode/harness-base', '@nexcorecode/harness-web-app', '@nexcorecode/harness-headless'],
}

/** Bundles an earlier release shipped and the installation no longer carries; app-boot removes them from profiles. */
export const RETIRED_BUNDLES: ReadonlySet<string> = new Set([
  // The Web composition mounts Schedule itself
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.0-rc.2/schedule-bundle-retired/guide.md)).
  '@nexcorecode/harness-experimental-schedule-bundle',
  '@nexcorecode/harness-experimental-agent-team-profile',
])

/** The bundle list a `nexcore plugin` init uses for a name with no shipped template. */
export const DEFAULT_PROFILE_BUNDLES: readonly string[] = ['@nexcorecode/harness-base']

/**
 * The bundles the dsh installation ships for a person to switch on: each a
 * runtime dependency of the installation that declares `dsh.bundle.patch`,
 * an `icon`, and `./locale/*.json` display metadata, selected by no shipped
 * template, and offered switched off by the plugin manager when listed
 * ([rationale](../../../../.agents/notes/implemented/process/2026-09-15-shipped-optional-bundles.md),
 * [admission](../../../../.agents/notes/implemented/architecture/2026-09-21-experimental-capabilities-as-optional-bundles.md)).
 */
export const OPTIONAL_BUNDLES: readonly string[] = [
  '@nexcorecode/harness-personalized-recommendations',
  '@nexcorecode/harness-cua-bundle',
  '@nexcorecode/harness-cua-mcp',
  '@nexcorecode/harness-timeline',
  '@nexcorecode/harness-experimental-session-search',
  '@nexcorecode/harness-experimental-ralph-bundle',
  '@nexcorecode/harness-experimental-terminal-bundle',
  '@nexcorecode/harness-experimental-badge-skill-bundle',
  '@nexcorecode/harness-experimental-session-titles-bundle',
  '@nexcorecode/harness-experimental-voice-input-bundle',
  '@nexcorecode/harness-experimental-cot-translation-bundle',
  '@nexcorecode/harness-experimental-auto-review',
  '@nexcorecode/harness-experimental-inspector-profile',
  '@nexcorecode/harness-experimental-liveshare',
  '@nexcorecode/harness-experimental-plugin-market-bundle',
  '@nexcorecode/harness-experimental-tool-worktree',
  '@nexcorecode/harness-experimental-forge-bundle',
  '@nexcorecode/harness-deepseek-chat-import',
]

/** Public NexCoreCode release members available through the ordinary on-demand bundle installer. */
export const ON_DEMAND_BUNDLES: readonly string[] = [
  '@nexcorecode/harness-subagent-claude-code',
  '@nexcorecode/harness-subagent-codex',
]
