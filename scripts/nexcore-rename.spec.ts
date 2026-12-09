// SPDX-License-Identifier: SUL-1.0
import { describe, expect, it } from 'vitest'
import { isSkippedPath, moveAllowances, moveFingerprints, renameText, type RenameContext } from './nexcore-rename.ts'
import { findUnknownCasts } from './verify-no-unknown-casts.ts'

const context: RenameContext = {
  sessionFormatVersion: 4,
  pinnedScenarios: new Set(['snapshots/session/pinned']),
  version: '0.2.2-rc.5',
}

function renamed(text: string, file = 'packages/example/src/index.ts'): string {
  return renameText(file, text).text
}

describe('nexcore-rename scope spellings', () => {
  it('renames dsh packages to harness packages and other packages to the new scope', () => {
    expect(renamed("import { x } from '@deepseek-ai/dsh-core'")).toBe("import { x } from '@nexcorecode/harness-core'")
    expect(renamed('"@deepseek-ai/dsh": "workspace:*"')).toBe('"@nexcorecode/harness": "workspace:*"')
    expect(renamed('`@deepseek-ai/dsh-*` packages')).toBe('`@nexcorecode/harness-*` packages')
    expect(renamed("'@deepseek-ai/cordis-plugin-loader'")).toBe("'@nexcorecode/cordis-plugin-loader'")
    expect(renamed('the `@deepseek-ai` scope')).toBe('the `@nexcorecode` scope')
  })

  it('renames regular-expression, Windows-path and split path-segment spellings', () => {
    expect(renamed(String.raw`/^@deepseek-ai\/dsh-typert-protocol\//`)).toBe(String.raw`/^@nexcorecode\/harness-typert-protocol\//`)
    expect(renamed(String.raw`/^@deepseek-ai\//`)).toBe(String.raw`/^@nexcorecode\//`)
    expect(renamed(String.raw`'@deepseek-ai\\/dsh-core'`)).toBe(String.raw`'@nexcorecode\\/harness-core'`)
    expect(renamed(String.raw`'@deepseek-ai\\/cordis'`)).toBe(String.raw`'@nexcorecode\\/cordis'`)
    expect(renamed(String.raw`node_modules\@deepseek-ai\dsh-desktop`)).toBe(String.raw`node_modules\@nexcorecode\harness-desktop`)
    expect(renamed(String.raw`'node_modules\\@deepseek-ai\\dsh-desktop'`)).toBe(String.raw`'node_modules\\@nexcorecode\\harness-desktop'`)
    expect(renamed("join('node_modules', '@deepseek-ai', 'dsh-tool-bash')")).toBe("join('node_modules', '@nexcorecode', 'harness-tool-bash')")
    expect(renamed('join(root, "@deepseek-ai", "dsh")')).toBe('join(root, "@nexcorecode", "harness")')
    expect(renamed("join(root, '@deepseek-ai'), { recursive: true }")).toBe("join(root, '@nexcorecode'), { recursive: true }")
  })

  it('renames dashed slugs and tarball names', () => {
    expect(renamed('#roles-and-policies-deepseek-ai-dsh-api-remote-access')).toBe('#roles-and-policies-nexcorecode-harness-api-remote-access')
    expect(renamed('deepseek-ai-dsh-probe-1.2.3.tgz')).toBe('nexcorecode-harness-probe-1.2.3.tgz')
    expect(renamed('deepseek-ai-node-addon-system')).toBe('nexcorecode-node-addon-system')
    expect(renamed('tool-catalog.zh.md#deepseek-aidsh-tool-ralph')).toBe('tool-catalog.zh.md#nexcorecodeharness-tool-ralph')
    expect(renamed('#deepseek-aicordis')).toBe('#nexcorecodecordis')
  })

  it('keeps the external libreoffice-kit packages in every spelling', () => {
    for (const text of [
      "'@deepseek-ai/libreoffice-kit-wasm'",
      "join('node_modules', '@deepseek-ai', 'libreoffice-kit')",
      String.raw`'@deepseek-ai\\libreoffice-kit-win32-x64'`,
    ]) expect(renamed(text)).toBe(text)
  })

  it('keeps plugin names inside recorded plugin message sources', () => {
    for (const text of [
      "source: { kind: 'plugin', plugin: '@deepseek-ai/dsh-system-prompt' }",
      '{"source":{"kind":"plugin","plugin":"@deepseek-ai/dsh-system-prompt"}}',
      String.raw`'{\"source\":{\"kind\":\"plugin\",\"plugin\":\"@deepseek-ai/dsh-system-prompt\"}}'`,
      "kind: 'plugin',\n  plugin: '@deepseek-ai/dsh-goal'",
    ]) expect(renamed(text)).toBe(text)
    expect(renamed("metadata: { plugin: '@deepseek-ai/dsh-timeline' }")).toBe("metadata: { plugin: '@nexcorecode/harness-timeline' }")
  })

  it('keeps legacy plugin names only inside the Session format migrations', () => {
    const source = "import { x } from '@deepseek-ai/dsh-session'\nconst legacy = '@deepseek-ai/dsh-system-prompt'\n"
    expect(renamed(source, 'packages/session/session-format-v3-to-v4/src/sources.ts'))
      .toBe("import { x } from '@nexcorecode/harness-session'\nconst legacy = '@deepseek-ai/dsh-system-prompt'\n")
    expect(renamed(source)).toBe("import { x } from '@nexcorecode/harness-session'\nconst legacy = '@nexcorecode/harness-system-prompt'\n")
  })

  it('leaves other DeepSeek names unchanged', () => {
    for (const text of [
      'https://github.com/deepseek-ai/deepseek-harness/pull/1',
      'DEEPSEEK_API_KEY',
      'deepseek-official',
      'dsh-v0.2.2',
      'dsh plugin add',
    ]) expect(renamed(text)).toBe(text)
  })

  it('counts replacements and is idempotent', () => {
    const first = renameText('packages/example/src/index.ts', "'@deepseek-ai/dsh-core' '@deepseek-ai/cordis' deepseek-ai-dsh-core")
    expect(first.replacements).toBe(3)
    expect(renameText('packages/example/src/index.ts', first.text)).toEqual({ text: first.text, replacements: 0 })
  })
})

describe('nexcore-rename skipped paths', () => {
  it('skips frozen, licensing, plan and self-describing paths', () => {
    for (const file of [
      'LICENSE',
      'LICENSING.md',
      'licenses/SUL-1.0.md',
      'plans/nexcorecode-rebrand.md',
      '.agents/notes/archived/2026-01-01-old.md',
      'docs/persistence-changes/v3.schema.json',
      'scripts/nexcore-rename.ts',
      'scripts/nexcore-rename.spec.ts',
      'docs/upgrade-guide/v0.2.2-rc.5/package-scope-nexcorecode/guide.zh.md',
      'scripts/dependency-catalog/package-lock.json',
      'scripts/gen-dependency-catalog.ts',
      'docs/dependency-catalog.json',
    ]) expect(isSkippedPath(file, context)).toBe(true)
  })

  it('skips Session fixtures of earlier generations and of pinned scenarios', () => {
    expect(isSkippedPath('snapshots/session/skill-load/session.jsonl', context)).toBe(true)
    expect(isSkippedPath('snapshots/session/skill-load/session.1.jsonl', context)).toBe(true)
    expect(isSkippedPath('snapshots/session/skill-load/session.v3.jsonl', context)).toBe(true)
    expect(isSkippedPath('snapshots/session/skill-load/session.2.v3.jsonl', context)).toBe(true)
    expect(isSkippedPath('snapshots/session/pinned/session.v4.jsonl', context)).toBe(true)
    expect(isSkippedPath('apps/web/tests/fixtures/links/session.v3.jsonl', context)).toBe(true)
    expect(isSkippedPath('apps/cli/tests/expected/inheritance/child.replay.v3.jsonl', context)).toBe(true)
  })

  it('skips the upgrade guides of released versions only', () => {
    expect(isSkippedPath('docs/upgrade-guide/v0.2.2-rc.4/forge-rate-limited-failure/guide.md', context)).toBe(true)
    expect(isSkippedPath('docs/upgrade-guide/v0.1.7-rc.2/schedule-optional-bundle/guide.zh.md', context)).toBe(true)
    expect(isSkippedPath('docs/upgrade-guide/v0.2.2-rc.5/package-scope/guide.md', context)).toBe(false)
  })

  it('renames current-generation fixtures and ordinary files', () => {
    expect(isSkippedPath('snapshots/session/skill-load/session.v4.jsonl', context)).toBe(false)
    expect(isSkippedPath('snapshots/session/skill-load/session.1.v4.jsonl', context)).toBe(false)
    expect(isSkippedPath('snapshots/session/skill-load/cordis.yml', context)).toBe(false)
    expect(isSkippedPath('apps/cli/tests/expected/inheritance/child.replay.v4.jsonl', context)).toBe(false)
    expect(isSkippedPath('packages/example/tests/fixtures/events.jsonl', context)).toBe(false)
    expect(isSkippedPath('packages/core/session/src/index.ts', context)).toBe(false)
  })
})

describe('nexcore-rename recorded inventory allowances', () => {
  const file = 'packages/example/tests/drain.spec.ts'
  const before = [
    "const mocked = await import('@deepseek-ai/dsh-atomic-write') as unknown as { gate: () => void }",
    'const other = value as unknown as { gate: () => void }',
    '',
  ].join('\n')
  const after = renameText(file, before).text

  it('reports only the findings whose syntax tokens hold a renamed spelling', () => {
    const [renamedCast, otherCast] = findUnknownCasts(file, before)
    const moves = moveFingerprints(findUnknownCasts, file, before, after)
    expect(moves).toEqual([{ file, from: renamedCast?.fingerprint, to: findUnknownCasts(file, after)[0]?.fingerprint }])
    expect(moves[0]?.from).not.toBe(moves[0]?.to)
    expect(findUnknownCasts(file, after)[1]?.fingerprint).toBe(otherCast?.fingerprint)
  })

  it('ignores files outside the inventory gates and rejects a changed finding count', () => {
    expect(moveFingerprints(findUnknownCasts, 'vendor/cordis/src/index.ts', before, after)).toEqual([])
    expect(moveFingerprints(findUnknownCasts, 'docs/example.md', before, after)).toEqual([])
    expect(() => moveFingerprints((_file, text) => findUnknownCasts(file, text).slice(text === after ? 1 : 0), file, before, after))
      .toThrow('the rename changed the number of gate findings in packages/example/tests/drain.spec.ts')
  })

  it('moves recorded allowances and grants none to unrecorded findings', () => {
    const [a, b, c, d] = ['a'.repeat(64), 'b'.repeat(64), 'c'.repeat(64), 'd'.repeat(64)] as const
    const baseline = { [file]: { [a]: 2, [c]: 1 } }
    const moved = moveAllowances(baseline, [
      { file, from: a, to: b },
      { file, from: a, to: b },
      { file, from: d, to: c },
      { file: 'packages/example/tests/other.spec.ts', from: a, to: b },
    ])
    expect(moved).toBe(2)
    expect(baseline).toEqual({ [file]: { [b]: 2, [c]: 1 } })
  })
})
