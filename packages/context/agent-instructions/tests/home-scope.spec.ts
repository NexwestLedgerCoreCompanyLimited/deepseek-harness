import { describe, expect, it } from 'vitest'
import { USER_GLOBAL_DIRECTORY, scopeForDisplayPath } from '../src/render.ts'

describe('user-global instruction scope', () => {
  it.each(['~/.nexcore', '$NEXCORE_HOME', '~/.dsh', '$DSH_HOME'])('treats %s/AGENTS.md as the user-global file', (home) => {
    expect(scopeForDisplayPath(`${home}/AGENTS.md`)).toBe(USER_GLOBAL_DIRECTORY)
  })

  it('keeps a project file in its own directory', () => {
    expect(scopeForDisplayPath('pkg/.nexcore/AGENTS.md')).toBe('pkg/.nexcore')
  })
})
