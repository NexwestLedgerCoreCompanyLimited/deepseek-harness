/** Turns on the official endpoint report credential failures on the model request, after the prompt is recorded. */
import { afterEach, expect, it, vi } from 'vitest'
import { Context } from '@nexcorecode/cordis'
import LlmRuntime, { createUserMessage } from '@nexcorecode/harness-llm'
import AgentRegistry from '@nexcorecode/harness-agent'
import AgentLoop from '@nexcorecode/harness-agent-loop'
import SessionStore, { type SessionId } from '@nexcorecode/harness-session'
import SessionProjectionRegistry from '@nexcorecode/harness-session-projection'
import SystemPrompt from '@nexcorecode/harness-system-prompt'
import ToolRuntime from '@nexcorecode/harness-tools'
import * as NativeToolExecutor from '@nexcorecode/harness-tool-executor-native'
import * as DeepSeek from '@nexcorecode/harness-llm-deepseek-api-key'
import DeepSeekAuth from '@nexcorecode/harness-deepseek-auth'
import { brandString } from '@nexcorecode/harness-brand'

const contexts: Context[] = []
afterEach(async () => {
  for (const ctx of contexts.splice(0)) await ctx.fiber.dispose()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

it('records the prompt and fails the request when the official endpoint has a malformed key', async () => {
  vi.stubEnv('DEEPSEEK_API_KEY', 'invalid\nheader')
  const fetch = vi.spyOn(globalThis, 'fetch')
  const ctx = new Context()
  contexts.push(ctx)
  for (const plugin of [LlmRuntime, SessionStore, SessionProjectionRegistry, SystemPrompt, ToolRuntime, AgentRegistry]) {
    await ctx.plugin(plugin)
  }
  await ctx.plugin(NativeToolExecutor)
  await ctx.plugin(AgentLoop, { agents: [] })
  await ctx.plugin(DeepSeekAuth)
  await ctx.plugin(DeepSeek, {})
  const agent = await ctx.agentLoop.create(brandString<SessionId>('malformed-official-key'), { provider: 'deepseek-official', model: 'deepseek-flash' })
  agent.followup(createUserMessage({ content: [{ type: 'text', text: 'hello' }], source: { kind: 'user' } }))
  await agent.whenIdle()
  const events = agent.session.snapshotEvents()
  expect(events.map(event => event.type)).toContain('user/message')
  expect(events.find(event => event.type === 'assistant/attempt')?.data).toMatchObject({
    stream: [{ chunk: { type: 'finish', reason: { kind: 'error', failure: { code: 'INVALID_CREDENTIAL' } } } }],
  })
  expect(fetch).not.toHaveBeenCalled()
})
