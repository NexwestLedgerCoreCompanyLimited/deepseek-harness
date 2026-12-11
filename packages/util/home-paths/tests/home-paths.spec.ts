import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  AGENTS_HOME_DIR_NAME,
  DEFAULT_AGENTS_HOME_DISPLAY,
  DEFAULT_DSH_HOME_DISPLAY,
  DEFAULT_NEXCORE_HOME_DISPLAY,
  DSH_HOME_DIR_NAME,
  NEXCORE_AGENTS_HOME_ENV,
  NEXCORE_HOME_DIR_NAME,
  agentsHomeDisplay,
  canonicalizeWatchPath,
  defaultAgentsHome,
  defaultDshHome,
  dshCachePath,
  dshHomeDisplay,
  dshHomePath,
  dshPath,
  expandHomePath,
  legacyHomeNotice,
  resolveAgentsHome,
  resolveDshHome,
} from '@nexcorecode/harness-home-paths'

afterEach(() => {
  vi.unstubAllEnvs()
})

/** Point the operating-system home at a fresh directory so the default home does not depend on the machine. */
async function isolatedOsHome(): Promise<string> {
  const home = await realpath(await mkdtemp(join(tmpdir(), 'nexcore-os-home-')))
  vi.stubEnv('HOME', home)
  vi.stubEnv('USERPROFILE', home)
  return home
}

describe('dsh path helpers', () => {
  it('owns the default home directory names', async () => {
    expect(NEXCORE_HOME_DIR_NAME).toBe('.nexcore')
    expect(DEFAULT_NEXCORE_HOME_DISPLAY).toBe('~/.nexcore')
    expect(DSH_HOME_DIR_NAME).toBe('.dsh')
    expect(DEFAULT_DSH_HOME_DISPLAY).toBe('~/.dsh')
    const home = await isolatedOsHome()
    try {
      expect(defaultDshHome()).toBe(join(home, '.nexcore'))
    } finally {
      await rm(home, { recursive: true, force: true })
    }
  })

  it('falls back to an existing legacy home only while ~/.nexcore is missing', async () => {
    const home = await isolatedOsHome()
    try {
      expect(legacyHomeNotice({})).toBeUndefined()
      await mkdir(join(home, '.dsh'))
      expect(defaultDshHome()).toBe(join(home, '.dsh'))
      expect(resolveDshHome(undefined, {})).toBe(join(home, '.dsh'))
      expect(dshHomeDisplay(join(home, '.dsh'), {})).toBe('~/.dsh')
      expect(legacyHomeNotice({})).toContain('~/.dsh')
      expect(legacyHomeNotice({ NEXCORE_HOME: join(home, 'elsewhere') })).toBeUndefined()
      expect(legacyHomeNotice({ DSH_HOME: join(home, 'elsewhere') })).toBeUndefined()
      await mkdir(join(home, '.nexcore'))
      expect(defaultDshHome()).toBe(join(home, '.nexcore'))
      expect(dshHomeDisplay(join(home, '.nexcore'), {})).toBe('~/.nexcore')
      expect(legacyHomeNotice({})).toBeUndefined()
    } finally {
      await rm(home, { recursive: true, force: true })
    }
  })

  it('resolves NEXCORE_HOME before the legacy DSH_HOME', () => {
    expect(resolveDshHome(undefined, { NEXCORE_HOME: '~/env-nexcore', DSH_HOME: '~/env-dsh' })).toBe(join(homedir(), 'env-nexcore'))
    expect(resolveDshHome(undefined, { NEXCORE_HOME: '  ', DSH_HOME: '~/env-dsh' })).toBe(join(homedir(), 'env-dsh'))
    expect(resolveDshHome('/tmp/explicit', { NEXCORE_HOME: '~/env-nexcore' })).toBe(resolve('/tmp/explicit'))
  })

  it('expands tilde paths without changing non-tilde paths', () => {
    expect(expandHomePath('~')).toBe(homedir())
    expect(expandHomePath('~/.dsh')).toBe(join(homedir(), '.dsh'))
    expect(expandHomePath('~\\.dsh')).toBe(join(homedir(), '.dsh'))
    expect(expandHomePath('/tmp/.dsh')).toBe('/tmp/.dsh')
    expect(expandHomePath('~other/.dsh')).toBe('~other/.dsh')
  })

  it('resolves explicit path before DSH_HOME and the default', () => {
    const envHome = join(homedir(), 'env-dsh')

    expect(resolveDshHome('/tmp/explicit-dsh', { DSH_HOME: '~/env-dsh' })).toBe(resolve('/tmp/explicit-dsh'))
    expect(resolveDshHome(undefined, { DSH_HOME: '~/env-dsh' })).toBe(envHome)
    expect(resolveDshHome(undefined, {})).toBe(defaultDshHome())
  })

  it('treats an empty or whitespace-only DSH_HOME as unset', () => {
    expect(resolveDshHome(undefined, { DSH_HOME: '' })).toBe(defaultDshHome())
    expect(resolveDshHome(undefined, { DSH_HOME: '   ' })).toBe(defaultDshHome())
  })

  it('joins child segments onto the resolved DSH_HOME', () => {
    vi.stubEnv('DSH_HOME', '~/env-dsh')
    expect(dshHomePath()).toBe(join(homedir(), 'env-dsh'))
    expect(dshHomePath('storages', 'cache')).toBe(join(homedir(), 'env-dsh', 'storages', 'cache'))
  })

  it('labels a resolved home by whether it is the default root', async () => {
    const home = await isolatedOsHome()
    try {
      expect(dshHomeDisplay(resolve(defaultDshHome()), {})).toBe('~/.nexcore')
      expect(dshHomeDisplay('/some/other/root', { NEXCORE_HOME: '/some/other/root' })).toBe('$NEXCORE_HOME')
      expect(dshHomeDisplay('/some/other/root', { DSH_HOME: '/some/other/root' })).toBe('$DSH_HOME')
      expect(dshHomeDisplay('/some/other/root', {})).toBe('$NEXCORE_HOME')
    } finally {
      await rm(home, { recursive: true, force: true })
    }
  })

  it('owns the shared default agents home directory name', () => {
    expect(AGENTS_HOME_DIR_NAME).toBe('.agents')
    expect(DEFAULT_AGENTS_HOME_DISPLAY).toBe('~/.agents')
    expect(defaultAgentsHome()).toBe(join(homedir(), '.agents'))
  })

  it('resolves an explicit agents home before DSH_AGENTS_HOME and the default', () => {
    const envHome = join(homedir(), 'env-agents')

    expect(resolveAgentsHome('/tmp/explicit-agents', { DSH_AGENTS_HOME: '~/env-agents' })).toBe(resolve('/tmp/explicit-agents'))
    expect(resolveAgentsHome(undefined, { DSH_AGENTS_HOME: '~/env-agents' })).toBe(envHome)
    expect(resolveAgentsHome(undefined, {})).toBe(defaultAgentsHome())
  })

  it('treats an empty or whitespace-only DSH_AGENTS_HOME as unset', () => {
    expect(resolveAgentsHome(undefined, { DSH_AGENTS_HOME: '' })).toBe(defaultAgentsHome())
    expect(resolveAgentsHome(undefined, { DSH_AGENTS_HOME: '   ' })).toBe(defaultAgentsHome())
  })

  it('labels a resolved agents home by whether it is the default root', () => {
    expect(agentsHomeDisplay(resolve(defaultAgentsHome()), {})).toBe('~/.agents')
    expect(agentsHomeDisplay('/some/other/root', {})).toBe('$NEXCORE_AGENTS_HOME')
    expect(agentsHomeDisplay('/some/other/root', { NEXCORE_AGENTS_HOME: '/some/other/root' })).toBe('$NEXCORE_AGENTS_HOME')
    expect(agentsHomeDisplay('/some/other/root', { DSH_AGENTS_HOME: '/some/other/root' })).toBe('$DSH_AGENTS_HOME')
    expect(agentsHomeDisplay('/some/other/root', { NEXCORE_AGENTS_HOME: ' ', DSH_AGENTS_HOME: '/some/other/root' })).toBe('$DSH_AGENTS_HOME')
  })

  it('reads NEXCORE_AGENTS_HOME before the legacy DSH_AGENTS_HOME', () => {
    const env = { NEXCORE_AGENTS_HOME: '~/nexcore-agents', DSH_AGENTS_HOME: '~/env-agents' }
    expect(NEXCORE_AGENTS_HOME_ENV).toBe('NEXCORE_AGENTS_HOME')
    expect(resolveAgentsHome(undefined, env)).toBe(join(homedir(), 'nexcore-agents'))
    expect(resolveAgentsHome('/tmp/explicit-agents', env)).toBe(resolve('/tmp/explicit-agents'))
    expect(resolveAgentsHome(undefined, { NEXCORE_AGENTS_HOME: '  ', DSH_AGENTS_HOME: '~/env-agents' })).toBe(join(homedir(), 'env-agents'))
  })

  it.each([
    [undefined, undefined],
    ['', undefined],
    ['   ', undefined],
    ['~/env-dsh', join(homedir(), 'env-dsh')],
    ['./relative-dsh', resolve('./relative-dsh')],
  ] as const)('resolves cache paths with DSH_HOME=%j', (home, configuredHome) => {
    vi.stubEnv('NEXCORE_HOME', undefined)
    vi.stubEnv('DSH_HOME', home)
    const expectedHome = configuredHome ?? defaultDshHome()
    try {
      expect(dshCachePath()).toBe(join(expectedHome, 'cache'))
      expect(dshCachePath('models', 'index.json')).toBe(join(expectedHome, 'cache', 'models', 'index.json'))
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('resolves configured cache homes before the environment', () => {
    vi.stubEnv('DSH_HOME', '~/env-dsh')
    try {
      expect(dshCachePath({ dshHome: '~/explicit-dsh' })).toBe(join(homedir(), 'explicit-dsh', 'cache'))
      expect(dshCachePath({ dshHome: './explicit-dsh' }, 'attachments', 'request-images'))
        .toBe(resolve('./explicit-dsh/cache/attachments/request-images'))
      expect(dshCachePath({}, 'attachments')).toBe(join(homedir(), 'env-dsh', 'cache', 'attachments'))
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it.each([
    [undefined, undefined],
    ['', undefined],
    ['~/env-dsh', join(homedir(), 'env-dsh')],
    ['./relative-dsh', resolve('./relative-dsh')],
  ] as const)('resolves category paths with DSH_HOME=%j', (home, configuredHome) => {
    vi.stubEnv('NEXCORE_HOME', undefined)
    vi.stubEnv('DSH_HOME', home)
    const expectedHome = configuredHome ?? defaultDshHome()
    for (const category of ['config', 'data', 'state', 'cache', 'backup'] as const) {
      expect(dshPath(category)).toBe(join(expectedHome, category))
      expect(dshPath(category, 'owner', 'file.json')).toBe(join(expectedHome, category, 'owner', 'file.json'))
    }
  })

  it('resolves a configured category home before the environment', () => {
    vi.stubEnv('DSH_HOME', '~/env-dsh')
    expect(dshPath({ category: 'state', dshHome: '~/explicit-dsh' }, 'logs')).toBe(join(homedir(), 'explicit-dsh', 'state', 'logs'))
    expect(dshPath({ category: 'data', dshHome: undefined })).toBe(join(homedir(), 'env-dsh', 'data'))
  })

  it('canonicalizes a watcher ancestor while preserving a missing suffix', async () => {
    const root = await mkdtemp(join(tmpdir(), 'dsh-watch-path-'))
    const target = join(root, 'target')
    const alias = join(root, 'alias')
    try {
      await mkdir(target)
      await symlink(target, alias, process.platform === 'win32' ? 'junction' : 'dir')
      await expect(canonicalizeWatchPath(alias)).resolves.toBe(await realpath(target))
      await expect(canonicalizeWatchPath(join(alias, 'later', 'config.yml'))).resolves.toBe(
        join(await realpath(target), 'later', 'config.yml'),
      )
      const file = join(root, 'file')
      await writeFile(file, 'not a directory')
      await expect(canonicalizeWatchPath(join(file, 'child'))).rejects.toMatchObject({ code: 'ENOTDIR' })
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })
})
