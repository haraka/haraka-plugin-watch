import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { describe, it } from 'node:test'

const require = createRequire(import.meta.url)

describe('package entry', () => {
  it('import() exposes the plugin', async () => {
    const plugin = await import('haraka-plugin-watch')
    assert.equal(typeof plugin.register, 'function')
    assert.equal(typeof plugin.get_plugin_name, 'function')
  })

  it('require() returns the same module, as plugin loaders do', async () => {
    const plugin = require('haraka-plugin-watch')
    const esm = await import('haraka-plugin-watch')
    assert.equal(plugin.get_plugin_name, esm.get_plugin_name)
  })

  it('rejects deep imports', async () => {
    await assert.rejects(import('haraka-plugin-watch/plugins.js'), {
      code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
    })
  })
})
