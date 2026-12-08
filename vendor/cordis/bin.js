#!/usr/bin/env node

import { Context } from '@nexcorecode/cordis'
import { pathToFileURL } from 'node:url'
import Loader from '@nexcorecode/cordis-plugin-loader'

const ctx = new Context()
ctx.baseUrl = pathToFileURL(process.cwd()).href + '/'

await ctx.plugin(Loader)
await ctx.loader.create({
  name: '@nexcorecode/cordis-plugin-include',
  config: {
    path: './cordis.yml',
  },
})
