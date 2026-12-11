/** Package terminal launch scripts that reuse the installed Electron runtime. */

import { chmodSync, copyFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

/** Command names the launcher is installed under; `dsh` is a deprecated alias of `nexcore` for one release. */
export const DESKTOP_COMMAND_NAMES = ['nexcore', 'dsh'] as const

/**
 * Copy the platform launcher into the application's public command directory under each command name.
 * @param destination - Physical runtime/cli directory prepared for the application.
 * @param platform - Target Desktop operating system.
 */
export function prepareDesktopCli(destination: string, platform: 'darwin' | 'win32'): void {
  const extension = platform === 'win32' ? '.cmd' : ''
  mkdirSync(join(destination, 'bin'), { recursive: true })
  for (const name of DESKTOP_COMMAND_NAMES) {
    const command = join(destination, 'bin', name + extension)
    copyFileSync(join(import.meta.dirname, '..', 'cli', 'nexcore' + extension), command)
    if (platform === 'darwin') chmodSync(command, 0o755)
  }
}
