/** The package names the plugin manager protects, hides, orders, or marks experimental. */

/**
 * Plugin packages the plugin manager refuses to disable or remove, because management itself needs them; a bundle that
 * contains one is read-only as well. Removing a name drops only this `management-required` refusal; the manager's own
 * entry, installation-carried bundles, and unaddressable rows stay protected by their own rules.
 */
export const PROTECTED_PLUGINS: ReadonlySet<string> = new Set([
  '@nexcorecode/harness-plugin-manager', '@nexcorecode/cordis-plugin-loader',
  '@nexcorecode/cordis-plugin-include', '@nexcorecode/harness-api-gateway',
  '@nexcorecode/harness-host-webserver', '@nexcorecode/harness-client-modules',
  '@nexcorecode/harness-client-ui-plugin-manager',
  '@nexcorecode/harness-host-plugin-inventory', '@nexcorecode/harness-typert-registry',
  '@nexcorecode/harness-api-remotes', '@nexcorecode/harness-api-remote-access',
  '@nexcorecode/cordis-plugin-timer', '@nexcorecode/harness-client-connection',
  '@nexcorecode/harness-host-frontend-static', '@nexcorecode/harness-tools',
  '@nexcorecode/harness-hmr',
])

/**
 * Built-in profile bundles, the standalone worktree tool, and the Computer Use MCP profile
 * bundle, which have no plugin manager page.
 * Their Host availability and activation stay intact.
 */
export const HIDDEN_BUNDLES: ReadonlySet<string> = new Set([
  '@nexcorecode/harness-base',
  '@nexcorecode/harness-web-app',
  '@nexcorecode/harness-headless',
  '@nexcorecode/harness-sdk-app',
  '@nexcorecode/harness-acp-app',
  '@nexcorecode/harness-sdk-minimal',
  '@nexcorecode/harness-experimental-tool-worktree',
  '@nexcorecode/harness-cua-mcp',
])

/**
 * The optional bundles the plugin manager's main and More lists rank first, in this order. {@link MORE_BUNDLES}, not
 * this list, decides whether a bundle appears on the main list.
 */
export const EXTENSION_BUNDLES: readonly string[] = [
  '@nexcorecode/harness-experimental-voice-input-bundle',
  '@nexcorecode/harness-experimental-plugin-market-bundle',
  '@nexcorecode/harness-experimental-auto-review',
]

/**
 * The optional bundles the plugin manager's main list leaves out until the profile enables them; its More list,
 * which includes every eligible bundle, ranks them last in this order.
 */
export const MORE_BUNDLES: readonly string[] = [
  '@nexcorecode/harness-personalized-recommendations',
  '@nexcorecode/harness-experimental-inspector-profile',
  '@nexcorecode/harness-cua-bundle',
  '@nexcorecode/harness-timeline',
  '@nexcorecode/harness-experimental-terminal-bundle',
  '@nexcorecode/harness-experimental-cot-translation-bundle',
  '@nexcorecode/harness-experimental-session-search',
  '@nexcorecode/harness-experimental-session-titles-bundle',
  '@nexcorecode/harness-experimental-badge-skill-bundle',
  '@nexcorecode/harness-experimental-ralph-bundle',
  '@nexcorecode/harness-deepseek-chat-import',
  '@nexcorecode/harness-subagent-codex',
  '@nexcorecode/harness-subagent-claude-code',
]

/** Official bundles the plugin manager marks with the Experimental badge. */
export const EXPERIMENTAL_BUNDLES: ReadonlySet<string> = new Set([
  '@nexcorecode/harness-personalized-recommendations',
  '@nexcorecode/harness-cua-bundle',
  '@nexcorecode/harness-cua-mcp',
  '@nexcorecode/harness-timeline',
  '@nexcorecode/harness-experimental-terminal-bundle',
  '@nexcorecode/harness-experimental-voice-input-bundle',
  '@nexcorecode/harness-experimental-auto-review',
  '@nexcorecode/harness-experimental-inspector-profile',
  '@nexcorecode/harness-experimental-forge-bundle',
  '@nexcorecode/harness-experimental-tool-worktree',
  '@nexcorecode/harness-experimental-cot-translation-bundle',
  '@nexcorecode/harness-experimental-session-search',
  '@nexcorecode/harness-experimental-session-titles-bundle',
  '@nexcorecode/harness-experimental-badge-skill-bundle',
  '@nexcorecode/harness-experimental-ralph-bundle',
  '@nexcorecode/harness-experimental-plugin-market-bundle',
  '@nexcorecode/harness-experimental-liveshare',
  '@nexcorecode/harness-deepseek-chat-import',
])
