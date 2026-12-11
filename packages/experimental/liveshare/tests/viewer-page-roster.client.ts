/**
 * Test-only client roster of the assembled viewer page.
 *
 * A served viewer page is the owner's own Web shell with the owner's client plugins; this roster is the
 * subset the viewer page specs need: the wire plugin, the Gateway, remote access, the Session/Workspace controllers,
 * Session status, the menu service, presentation plugins, and the Liveshare `./client` face, which mounts the viewer
 * surfaces when the carrier names a share. Every row is the package's own `/client` face registered as a module-table
 * factory. It must be imported only after {@link prepareViewerRemoteFaces} answered the generated
 * `/remote` faces these plugins import.
 *
 * @module @nexcorecode/harness-experimental-liveshare/tests/viewer-page-roster
 */

import * as apiGateway from '@nexcorecode/harness-api-gateway/client'
import * as apiRemoteAccess from '@nexcorecode/harness-api-remote-access/client'
import * as apiRemotes from '@nexcorecode/harness-api-remotes/client'
import * as apiSessionController from '@nexcorecode/harness-api-session-controller/client'
import * as apiWorkspaceController from '@nexcorecode/harness-api-workspace-controller/client'
import * as clientConnection from '@nexcorecode/harness-client-connection/client'
import * as clientFileUpload from '@nexcorecode/harness-client-file-upload/client'
import * as clientLocale from '@nexcorecode/harness-client-locale/client'
import * as clientModules from '@nexcorecode/harness-client-modules/client'
import * as clientResources from '@nexcorecode/harness-client-resources/client'
import * as clientShortcuts from '@nexcorecode/harness-client-shortcuts/client'
import * as uiAttachment from '@nexcorecode/harness-client-ui-attachment/client'
import * as uiChat from '@nexcorecode/harness-client-ui-chat/client'
import * as uiContextMenu from '@nexcorecode/harness-client-ui-context-menu/client'
import * as uiConversation from '@nexcorecode/harness-client-ui-conversation/client'
import * as uiDeliverables from '@nexcorecode/harness-client-ui-deliverables/client'
import * as uiFileDrag from '@nexcorecode/harness-client-ui-file-drag/client'
import * as uiLayout from '@nexcorecode/harness-client-ui-layout/client'
import * as uiRenderer from '@nexcorecode/harness-client-ui-renderer/client'
import * as uiSession from '@nexcorecode/harness-client-ui-session/client'
import * as uiSessionStatus from '@nexcorecode/harness-client-ui-session-status/client'
import * as uiSettings from '@nexcorecode/harness-client-ui-settings/client'
import * as uiSidebar from '@nexcorecode/harness-client-ui-sidebar/client'
import * as uiSidebarRight from '@nexcorecode/harness-client-ui-sidebar-right/client'
import * as uiTheme from '@nexcorecode/harness-client-ui-theme/client'
import * as uiTool from '@nexcorecode/harness-client-ui-tool/client'
import * as uiTrajectory from '@nexcorecode/harness-client-ui-trajectory/client'
import * as uiWorkspace from '@nexcorecode/harness-client-ui-workspace/client'
import * as typertRegistry from '@nexcorecode/harness-typert-registry/client'
import * as liveshare from '../src/client/index.ts'

/** One module-table row: the entry id the Loader creates, and that plugin's client exports. */
export interface ViewerPageRosterRow {
  readonly id: string
  readonly exports: Readonly<Record<string, unknown>>
}

/** Entry id of the module-system bootstrap whose exports the facade hands to the module system. */
export const VIEWER_PAGE_BOOTSTRAP_ID = '@nexcorecode/harness-client-modules'

/** The viewer page roster; Cordis composes these entries by service injection, so order is irrelevant. */
export const VIEWER_PAGE_ROSTER: readonly ViewerPageRosterRow[] = [
  { id: '@nexcorecode/harness-typert-registry', exports: typertRegistry },
  { id: '@nexcorecode/harness-experimental-liveshare', exports: liveshare },
  { id: VIEWER_PAGE_BOOTSTRAP_ID, exports: clientModules },
  { id: '@nexcorecode/harness-client-connection', exports: clientConnection },
  { id: '@nexcorecode/harness-api-gateway', exports: apiGateway },
  { id: '@nexcorecode/harness-api-remote-access', exports: apiRemoteAccess },
  { id: '@nexcorecode/harness-api-remotes', exports: apiRemotes },
  { id: '@nexcorecode/harness-api-session-controller', exports: apiSessionController },
  { id: '@nexcorecode/harness-api-workspace-controller', exports: apiWorkspaceController },
  { id: '@nexcorecode/harness-client-file-upload', exports: clientFileUpload },
  { id: '@nexcorecode/harness-client-locale', exports: clientLocale },
  { id: '@nexcorecode/harness-client-resources', exports: clientResources },
  { id: '@nexcorecode/harness-client-shortcuts', exports: clientShortcuts },
  { id: '@nexcorecode/harness-client-ui-renderer', exports: uiRenderer },
  { id: '@nexcorecode/harness-client-ui-theme', exports: uiTheme },
  { id: '@nexcorecode/harness-client-ui-settings', exports: uiSettings },
  { id: '@nexcorecode/harness-client-ui-layout', exports: uiLayout },
  { id: '@nexcorecode/harness-client-ui-session', exports: uiSession },
  { id: '@nexcorecode/harness-client-ui-session-status', exports: uiSessionStatus },
  { id: '@nexcorecode/harness-client-ui-sidebar', exports: uiSidebar },
  { id: '@nexcorecode/harness-client-ui-conversation', exports: uiConversation },
  { id: '@nexcorecode/harness-client-ui-chat', exports: uiChat },
  { id: '@nexcorecode/harness-client-ui-context-menu', exports: uiContextMenu },
  { id: '@nexcorecode/harness-client-ui-tool', exports: uiTool },
  { id: '@nexcorecode/harness-client-ui-attachment', exports: uiAttachment },
  { id: '@nexcorecode/harness-client-ui-file-drag', exports: uiFileDrag },
  { id: '@nexcorecode/harness-client-ui-sidebar-right', exports: uiSidebarRight },
  { id: '@nexcorecode/harness-client-ui-trajectory', exports: uiTrajectory },
  { id: '@nexcorecode/harness-client-ui-deliverables', exports: uiDeliverables },
  { id: '@nexcorecode/harness-client-ui-workspace', exports: uiWorkspace },
]
