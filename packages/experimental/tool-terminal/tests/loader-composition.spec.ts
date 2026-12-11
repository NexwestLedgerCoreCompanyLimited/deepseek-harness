import { executeToolFixture } from '@nexcorecode/harness-tool-testkit'
import * as NativeToolExecutor from '@nexcorecode/harness-tool-executor-native'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { unsupportedModel, provideWorkingDirectoryFixture, unsupportedInbox } from '@nexcorecode/harness-agent-loop-testkit'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@nexcorecode/cordis'
import Loader from '@nexcorecode/cordis-plugin-loader'
import Include from '@nexcorecode/cordis-plugin-include'
import { brandString } from '@nexcorecode/harness-brand'
import type { ToolCallId } from '@nexcorecode/harness-llm'
import { Session, type SessionId } from '@nexcorecode/harness-session'
import AgentRegistry from '@nexcorecode/harness-agent'
import type { Agent } from '@nexcorecode/harness-agent'
import SystemPrompt from '@nexcorecode/harness-system-prompt'
import ToolRuntime from '@nexcorecode/harness-tools'
import TerminalSessionService from '@nexcorecode/harness-terminal'
import SandboxProvider from '@nexcorecode/harness-sandbox'
import type { ConfinedArgv, SandboxPolicy } from '@nexcorecode/harness-sandbox'
import SandboxPolicyService from '@nexcorecode/harness-sandbox-policy'
import SessionProjectionRegistry from '@nexcorecode/harness-session-projection'
import LocalSubprocessRuntime from '@nexcorecode/harness-subprocess-local'
import * as TerminalLocal from '@nexcorecode/harness-terminal-bash'
import * as ToolPty from '@nexcorecode/harness-tool-terminal'

let root: string | undefined
let context: Context | undefined

afterEach(async () => {
  await context?.fiber.dispose()
  context = undefined
  if (root !== undefined) await rm(root, { recursive: true, force: true })
  root = undefined
})

class PassthroughSandbox extends SandboxProvider {
  async confine(argv: readonly string[], _policy: SandboxPolicy): Promise<ConfinedArgv> {
    return { argv: [...argv], enforcement: 'full', denialSignatures: [], runnerFailureRules: [] }
  }
}

async function agent(ctx: Context): Promise<Agent> {
  const scope = ctx.plugin(() => {})
  const id = brandString<SessionId>('pty-loader-agent')
  const session = Session.create(id)
  const value: Agent = {
    id, options: {}, session, model: unsupportedModel(),
    inbox: unsupportedInbox(),
    status: 'idle',
    ctx: scope.ctx,
    send: () => {},
    followup: () => {}, steer: () => {}, inject: () => {}, cancel() {},
    runMaintenance: job => job(new AbortController().signal),
    whenIdle: () => Promise.resolve(),
  }
  await ctx.agents.register(value)
  return value
}

function resultText(result: { content: { type: string; text?: string }[] }): string {
  return result.content.filter(block => block.type === 'text').map(block => block.text).join('')
}

const suite = process.platform === 'linux' || process.platform === 'darwin' ? describe : describe.skip

suite('terminal real Loader composition through cordis.yml', () => {
  it('boots cordis.yml and preserves shell state across real tool calls', async () => {
    root = await mkdtemp(join(tmpdir(), 'dsh-pty-loader-'))
    const configPath = join(root, 'cordis.yml')
    await writeFile(configPath, [
      "- name: '@nexcorecode/harness-agent'",
      "- name: '@nexcorecode/harness-system-prompt'",
      "- name: '@nexcorecode/harness-tools'",
      "- name: '@nexcorecode/harness-tool-executor-native'",
      "- name: '@nexcorecode/harness-terminal'",
      "- name: '@nexcorecode/harness-test-sandbox'",
      "- name: '@nexcorecode/harness-session-projection'",
      "- name: '@nexcorecode/harness-sandbox-policy'",
      '  config:',
      '    mode: danger-full-access',
      `    workspaceRoot: ${JSON.stringify(root)}`,
      "- name: '@nexcorecode/harness-subprocess-local'",
      "- name: '@nexcorecode/harness-terminal-bash'",
      '  config:',
      '    pollIntervalMs: 10',
      '    exactProbeAfterMs: 20',
      '    idleSilenceMs: 250',
      '    handoffGraceMs: 250',
      '    timeoutMs: 2000',
      '    disposeGraceMs: 500',
      "- name: '@nexcorecode/harness-tool-terminal'",
      '',
    ].join('\n'))

    context = new Context()

    provideWorkingDirectoryFixture(context)
    context.baseUrl = pathToFileURL(root).href + '/'
    await context.plugin(Loader)
    context.loader.builtins.include = Include
    const modules = new Map<string, unknown>([
      ['@nexcorecode/harness-agent', AgentRegistry],
      ['@nexcorecode/harness-system-prompt', SystemPrompt],
      ['@nexcorecode/harness-tools', ToolRuntime],
      ['@nexcorecode/harness-tool-executor-native', NativeToolExecutor],
      ['@nexcorecode/harness-terminal', TerminalSessionService],
      ['@nexcorecode/harness-test-sandbox', PassthroughSandbox],
      ['@nexcorecode/harness-session-projection', SessionProjectionRegistry],
      ['@nexcorecode/harness-sandbox-policy', SandboxPolicyService],
      ['@nexcorecode/harness-subprocess-local', LocalSubprocessRuntime],
      ['@nexcorecode/harness-terminal-bash', TerminalLocal],
      ['@nexcorecode/harness-tool-terminal', ToolPty],
    ])
    context.loader.internal = {
      version: 'v2',
      async import(specifier: string) {
        if (!modules.has(specifier)) throw new Error(`unexpected Loader import: ${specifier}`)
        return modules.get(specifier)
      },
    } as unknown as NonNullable<typeof context.loader.internal>
    await context.loader.create({ name: 'cordis:include', config: { path: pathToFileURL(configPath).href } })
    await context.loader.await()

    const owner = await agent(context)
    const signal = new AbortController().signal
    const spawn = await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('spawn'), name: 'terminal_open', arguments: { type: 'shell', name: 'main', cwd: root }, agent: owner,
    })
    expect(resultText(spawn)).toContain('started terminal session pty-1 (main)')

    await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('state'), name: 'terminal_send', arguments: { sessionId: 'pty-1', text: 'export KEEP=loader; cd /' }, agent: owner,
    })
    const read = await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('read'), name: 'terminal_send', arguments: { sessionId: 'pty-1', text: 'printf "cwd=%s keep=%s\\n" "$PWD" "$KEEP"' }, agent: owner,
    })
    expect(resultText(read)).toContain('cwd=/ keep=loader')
    expect(context.terminals.list(owner)).toHaveLength(1)
  }, 15_000)
})
