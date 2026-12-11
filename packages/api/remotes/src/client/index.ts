/** Platform-neutral assembly of generated Host Remote contributions. */

import type { Context } from '@nexcorecode/cordis'
import productAnalyticsRemote from '@nexcorecode/harness-client-product-analytics/remote'
export type {} from '@nexcorecode/harness-client-product-analytics/remote'
import agentPresetsRemote from '@nexcorecode/harness-agent-preset-registry/remote'
import userQuestionsRemote from '@nexcorecode/harness-user-questions/remote'
import commandsRemote from '@nexcorecode/harness-commands/remote'
import agentTeamsRemote from '@nexcorecode/harness-agent-team/remote'
export type {} from '@nexcorecode/harness-agent-team/remote'
import accountRemote from '@nexcorecode/harness-deepseek-account/remote'
import settingsControllerRemote from '@nexcorecode/harness-api-settings-controller/remote'
import officeKitRemote from '@nexcorecode/harness-office-kit/remote'
import goalsRemote from '@nexcorecode/harness-goal/remote'
import scheduleRemote from '@nexcorecode/harness-schedule/remote'
import llmRemote from '@nexcorecode/harness-llm/remote'
import dynamicRemote from '@nexcorecode/harness-cordis-host-runner/remote'
import pluginManagerRemote from '@nexcorecode/harness-plugin-manager/remote'
import mcpManagerRemote from '@nexcorecode/harness-mcp-manager/remote'
import toolResultsRemote from '@nexcorecode/harness-client-ui-trajectory/remote'
import pluginRegistryProbeRemote from '@nexcorecode/harness-client-ui-plugin-manager/remote'
import connectorAccountsRemote from '@nexcorecode/harness-client-ui-connector-account/remote'
import pluginMarketRemote from '@nexcorecode/harness-plugin-market/remote'
import pluginInventoryRemote from '@nexcorecode/harness-host-plugin-inventory/remote'
import messageFeedbackRemote from '@nexcorecode/harness-message-feedback/remote'
import permissionPresetsRemote from '@nexcorecode/harness-permission-presets/remote'
import sessionFeedbackRemote from '@nexcorecode/harness-command-feedback/remote'
import fileUploadsRemote from '@nexcorecode/harness-client-file-upload/remote'
import sessionReferencesRemote from '@nexcorecode/harness-session-reference/remote'
import subagentsRemote from '@nexcorecode/harness-subagent/remote'
import sessionStatusRemote from '@nexcorecode/harness-client-ui-session-status/remote'
export type {} from '@nexcorecode/harness-client-ui-session-status/remote'
import sessionRemote from '@nexcorecode/harness-api-session-controller/remote'
import jobRemote from '@nexcorecode/harness-api-job-controller/remote'
import workspaceRemote from '@nexcorecode/harness-api-workspace-controller/remote'
import terminalRemote from '@nexcorecode/harness-api-terminal-controller/remote'
import workspaceFilesRemote from '@nexcorecode/harness-api-workspace-files/remote'
import webRemote from '@nexcorecode/harness-web/remote'
import type { ClientRemote } from '@nexcorecode/harness-api-gateway/client'

export type { ClientRemote } from '@nexcorecode/harness-api-gateway/client'
export type {
  BundleDetail, BundleInfo, BundleRowInfo, ChangeResult, IncompatiblePlugin, InspectOptions, InstallBundleOptions, InstallSpecKind,
  ManagementError, PackageResult,
  PluginChange, PluginEntryId, PluginInfo, PluginInspectProblem, PluginInstallCancellation, PluginInstallFailureKind,
  PluginInstallLogChunk, PluginInstallProgress, PluginInstallRequestId, PluginRegistries, PluginSpecInspection,
  PluginUpdateProgress, PluginUpdateResult, PluginUpdateStep, PluginVersion, PluginVersionList, RegistryAttempt,
  ReadOnlyReason, Registry, RestartReason,
} from '@nexcorecode/harness-plugin-manager/types'
export type { McpManagedServerStatus, McpManagedServerView } from '@nexcorecode/harness-mcp-manager/types'
export type {} from '@nexcorecode/harness-plugin-manager/remote'
export type {} from '@nexcorecode/harness-mcp-manager/remote'
export type {} from '@nexcorecode/harness-client-ui-plugin-manager/remote'
export type {} from '@nexcorecode/harness-client-ui-connector-account/remote'
export type {} from '@nexcorecode/harness-client-ui-trajectory/remote'
export type {} from '@nexcorecode/harness-plugin-market/remote'
export type {
  MarketCompatibility, MarketIndexSummary, MarketInstallation, MarketInstallationStatus, MarketListingEntry, MarketListingVersion,
  MarketQuery, MarketSearchResult, MarketSort, PluginDetail, PluginDetailDocumentId, PluginDetailOrigin,
} from '@nexcorecode/harness-plugin-market/types'
export type { PluginInventorySnapshot } from '@nexcorecode/harness-host-plugin-inventory/types'
export type {} from '@nexcorecode/harness-agent-preset-registry/remote'
export type {} from '@nexcorecode/harness-user-questions/remote'
export type {} from '@nexcorecode/harness-commands/remote'
export type {} from '@nexcorecode/harness-web/remote'
export type {} from '@nexcorecode/harness-api-settings-controller/remote'
export type {} from '@nexcorecode/harness-deepseek-account/remote'
export type {} from '@nexcorecode/harness-goal/remote'
export type {} from '@nexcorecode/harness-schedule/remote'
export type {} from '@nexcorecode/harness-office-kit/remote'
export type {} from '@nexcorecode/harness-llm/remote'
export type {} from '@nexcorecode/harness-host-plugin-inventory/remote'
export type {} from '@nexcorecode/harness-message-feedback/remote'
export type {} from '@nexcorecode/harness-permission-presets/remote'
export type {} from '@nexcorecode/harness-command-feedback/remote'
export type {} from '@nexcorecode/harness-client-file-upload/remote'
export type {} from '@nexcorecode/harness-session-reference/remote'
export type {} from '@nexcorecode/harness-subagent/remote'
export type * from '@nexcorecode/harness-subagent/client'
export type {} from '@nexcorecode/harness-api-session-controller/remote'
export type * from '@nexcorecode/harness-api-session-controller/types'
export type {} from '@nexcorecode/harness-api-job-controller/remote'
export type * from '@nexcorecode/harness-api-job-controller/types'
export type {} from '@nexcorecode/harness-api-workspace-controller/remote'
export type * from '@nexcorecode/harness-api-workspace-controller/types'
export type {} from '@nexcorecode/harness-api-workspace-files/remote'
export type * from '@nexcorecode/harness-api-workspace-files/types'
export type {} from '@nexcorecode/harness-api-terminal-controller/remote'
export type * from '@nexcorecode/harness-api-terminal-controller/types'
// The forwarded-event allowlist's selection seat: without it in the consumer's
// compilation face `TypertRemoteEvent` is `never` and every `$on` call fails.
export type { ApiRemoteForwardedEvent } from '../types.ts'
// The owner packages' client-safe `./types` exports supply the `Events`
// signatures `$on` hands to a listener, so a consumer reads the very
// declaration the Host emits rather than a flattened restatement of it.
export type {} from '@nexcorecode/harness-commands/types'
export type {} from '@nexcorecode/harness-web/types'
export type {} from '@nexcorecode/harness-cordis-host-runner/types'
export type {} from '@nexcorecode/harness-credentials/types'
export type {} from '@nexcorecode/harness-llm/types'
export type {} from '@nexcorecode/harness-agent-preset-registry/types'
export type {} from '@nexcorecode/harness-permission-presets/types'
export type {} from '@nexcorecode/harness-settings/types'
export type {} from '@nexcorecode/harness-user-approval/types'
export type {} from '@nexcorecode/harness-user-questions/types'
export type {} from '@nexcorecode/harness-api-session-controller/types'

/**
 * The carrier's Client-facing types, re-exported so a business package names one
 * assembly package instead of both this facade and the Connection plugin. Type-only:
 * the carrier's runtime values stay behind their own module edge.
 */
export type {
  ConnectionHandle, ConnectionSinks, ContentBlock,
  MessageId,
  RpcId, RpcRequest, RpcResponse, RpcResult, SessionId,
  StreamChunk,
} from '@nexcorecode/harness-client-connection/client'
export type {} from '@nexcorecode/harness-api-gateway/client'
export type {} from '@nexcorecode/harness-cordis-host-runner/remote'

// The payload vocabulary of the selected namespaces, re-exported so a Client
// contribution can name what it sends and receives without importing a Host
// package: this assembly is the one place both planes legitimately meet.
export type {
  ApprovalRequestId,
  CordisHalfState,
  CordisDynamicPackageId,
  CordisDynamicPluginId,
  CordisDynamicPluginRunId,
  CordisDynamicRunMode,
  CordisInspectMethodManifest,
  CordisInspectPlatform,
  CordisInspectProviderManifest,
  CordisInspectProviderView,
  CordisInspectQueryRequest,
  CordisInspectQueryResolution,
  CordisInspectQueryResolved,
  CordisInspectRequestId,
  CordisInspectResolveAck,
  CordisRunDiagnostic,
  CordisRunStatus,
  DynamicCordisClientSource,
  DynamicCordisHostHalfResult,
  DynamicCordisInventoryRow,
  DynamicCordisInvokeResult,
  DynamicCordisPackage,
  DynamicCordisRequestResolved,
  DynamicCordisResolveAck,
  DynamicCordisRetracted,
  DynamicCordisRunRequest,
  DynamicCordisRunResolution,
  DynamicCordisRunAttempt,
  DynamicCordisRunResponse,
  DynamicCordisStopResponse,
  DynamicCordisUndefineReceipt,
  RequestRunOutcome,
} from '@nexcorecode/harness-cordis-host-runner/types'
// Credential state vocabulary for the credentials namespace (values never ride it).
export type { CredentialInfo } from '@nexcorecode/harness-credentials/types'
// Redacted namespace vocabulary for the settings namespace (secrets never ride
// it). It travels with its seam, whose `./types` the Client face already reads.
export type {
  SettingsDescribeValue, SettingsNamespaceView, SettingsPathOpView, SettingsSecretView,
} from '@nexcorecode/harness-settings/types'
// Provider registry and discovery vocabulary for the llm namespace.
export type {
  LlmConfigurableProvider, LlmDiscoveredModel,
  LlmModelDiscoveryRequest, LlmNativeAuth, LlmProviderInfo,
} from '@nexcorecode/harness-llm/types'
// Reference-discovery result vocabulary for the fileReferences and
// sessionReferenceResolver namespaces.
export type { FileReferenceCandidate } from '@nexcorecode/harness-file-reference/types'
export type { SessionReferenceMentionCandidate } from '@nexcorecode/harness-session-reference/types'

// The Remote failure vocabulary, re-exported so business packages keep naming
// this assembly alone. Types only: a value export would make spec imports load
// this module's owner /remote artifacts; specs take RemoteError from
// dsh-client-test-runtime instead.
export type {
  RemoteErrorCode, RemoteErrorDetailsMap, RemoteFailure, RemoteResult,
} from '@nexcorecode/harness-typert-protocol'
export type { RemoteHostFacts } from '@nexcorecode/harness-api-gateway/client'

declare module '@nexcorecode/cordis' {
  interface Context {
    /** Generated Remote namespaces selected by this Client assembly. */
    remote: ClientRemote
  }
}

/** Required service: the typed Client Remote contribution mount. */
export const inject = ['remote']

/**
 * Mount the Host capabilities explicitly selected for this Client assembly.
 * @param ctx - Client Cordis root carrying the typed API service.
 * @returns disposer after every selected Remote namespace is ready.
 */
export async function apply(ctx: Context): Promise<() => Promise<void>> {
  const disposers: Array<() => Promise<void>> = []
  try {
    for (const contribution of [
      productAnalyticsRemote, agentPresetsRemote, commandsRemote, agentTeamsRemote, settingsControllerRemote, accountRemote,
      goalsRemote, llmRemote, dynamicRemote, scheduleRemote,
      pluginInventoryRemote, pluginManagerRemote, mcpManagerRemote, pluginMarketRemote, pluginRegistryProbeRemote,
      connectorAccountsRemote,
      toolResultsRemote,
      messageFeedbackRemote, sessionFeedbackRemote,
      fileUploadsRemote, sessionReferencesRemote,
      permissionPresetsRemote, subagentsRemote, sessionRemote, sessionStatusRemote, jobRemote,
      workspaceRemote, workspaceFilesRemote, terminalRemote,
      officeKitRemote, userQuestionsRemote, webRemote,
    ]) {
      disposers.push(await ctx.remote.$mount(contribution))
    }
  } catch (error) {
    for (const dispose of disposers.reverse()) await dispose()
    throw error
  }
  // Unwound in reverse mount order, so a namespace never outlives one mounted
  // after it.
  return async () => {
    for (const dispose of disposers.reverse()) await dispose()
  }
}
