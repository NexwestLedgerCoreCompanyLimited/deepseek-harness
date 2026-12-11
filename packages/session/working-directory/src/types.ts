/**
 * Import-free type declarations of the `workingDirectory` Session projection, for Client programs that read it.
 * @module @nexcorecode/harness-working-directory/types
 */

import type {} from '@nexcorecode/harness-session-projection/types'

declare module '@nexcorecode/harness-session-projection/types' {
  interface SessionProjectionMap {
    /** Recorded directory of the Session for observations, or null when none is recorded. */
    workingDirectory: string | null
  }
}
