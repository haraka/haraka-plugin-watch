import path from 'node:path'

import redis from 'redis'
import WebSocket from 'ws'

import * as display from './plugins.js'

let wss = { broadcast() {} }
let watchers = 0

// Background classes a "bad" verdict can carry, least → most severe.
const SEVERITY_RANK = {
  bg_lred: 1,
  bg_red: 2,
  bg_dred: 3,
}

// Default sticky cells when [sticky]cells is absent from watch.ini.
const STICKY_CELLS = new Set(['uribl', 'helo.checks'])

const base_uuid = (uuid) => uuid.replace(/\.\d+$/, '')

// Floor each sticky cell to the worst severity seen on this connection, so a
// later/weaker transaction result can't visually downgrade an earlier verdict.
// State lives on the plugin instance (base uuid → cell → class) and is cleared
// on disconnect.
function stick_severity(plugin, uuid, cells) {
  const store = (plugin.sticky_severity ??= new Map())
  const base = base_uuid(uuid)
  for (const name of plugin.sticky_cells ?? STICKY_CELLS) {
    const cell = cells[name]
    if (!cell?.classy) continue

    let worst = store.get(base)
    const prev = worst?.get(name)
    const rank = SEVERITY_RANK[cell.classy]

    if (!rank) {
      if (prev) cell.classy = prev // unranked class: inherit prior worst
      continue
    }
    if (!prev || rank >= SEVERITY_RANK[prev]) {
      if (!worst) store.set(base, (worst = new Map()))
      worst.set(name, cell.classy)
    } else {
      cell.classy = prev
    }
  }
}

export function register() {
  this.inherits('haraka-plugin-redis')

  this.load_watch_ini()

  this.register_hook('init_master', 'redis_subscribe_all_results')
  this.register_hook('init_child', 'redis_subscribe_all_results')

  this.register_hook('deny', 'w_deny')
  this.register_hook('queue_ok', 'queue_ok')
  this.register_hook('disconnect', 'clear_sticky')
}

export function load_watch_ini() {
  this.cfg = this.config.get(
    'watch.ini',
    {
      booleans: ['-main.sampling'],
    },
    () => {
      this.load_watch_ini()
    },
  )

  if (this.cfg.ignore === undefined) this.cfg.ignore = {}

  const cells = this.cfg.sticky?.cells
  this.sticky_cells = cells
    ? new Set(
        String(cells)
          .split(',')
          .map((name) => name.trim())
          .filter(Boolean),
      )
    : STICKY_CELLS
}

export function hook_init_http(next, server) {
  server.http.app.use('/watch/wss_conf', (req, res) => {
    const client = { sampling: this.cfg.main.sampling }
    if (this.cfg.wss && this.cfg.wss.url) {
      client.wss_url = this.cfg.wss.url
    }
    res.end(JSON.stringify(client))
  })

  let htdocs = path.join(import.meta.dirname, 'html')
  if (this.cfg.wss && this.cfg.wss.htdocs) {
    htdocs = this.cfg.wss.htdocs
  }
  server.http.app.use('/watch/', server.http.express.static(htdocs))

  this.loginfo('watch init_http done')
  next()
}

export function hook_init_wss(next, server) {
  const plugin = this
  plugin.loginfo('watch init_wss')

  wss = server.http.wss

  wss.on('error', (error) => {
    plugin.loginfo(`server error: ${error}`)
  })

  wss.on('connection', (ws) => {
    watchers++

    wss.broadcast({ watchers })

    plugin.logdebug(`wss client connected: ${Object.keys(ws)}`)

    ws.on('error', (error) => {
      plugin.logerror(`client error: ${error}`)
    })

    ws.on('close', (code, message) => {
      plugin.loginfo(`client closed: ${message.toString()} (${code})`)
      watchers--
      wss.broadcast({ watchers })
    })
  })

  wss.broadcast = function broadcast(data) {
    const msg = JSON.stringify(data)
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(msg)
      }
    }
  }

  plugin.loginfo('watch init_wss done')
  next()
}

export function w_deny(next, connection, params) {
  const pi_code = params[0]
  const pi_name = params[2]
  const pi_hook = params[5]

  if (!connection.uuid) return next() // outbound

  connection.logdebug(this, `watch deny saw: ${pi_name} deny from ${pi_hook}`)

  // a deny colors the offending plugin's cell; it does not end the
  // connection, so leave local_port lit until the disconnect result arrives
  const req = {
    uuid: connection.transaction?.uuid ?? connection.uuid,
    remote_host: display.get_remote_host(connection),
  }

  const bg_class = [DENYSOFT, DENYSOFTDISCONNECT].includes(pi_code)
    ? 'bg_dyellow'
    : 'bg_dred'
  const report_as = display.get_plugin_name(pi_name)
  if (req[report_as]) req[report_as].classy = bg_class
  if (!req[report_as]) req[report_as] = { classy: bg_class }
  stick_severity(this, req.uuid, req)

  wss.broadcast(req)
  next()
}

export function queue_ok(next, connection, msg) {
  if (!connection.transaction) return next()
  // required b/c outbound doesn't emit results - 2017-03
  wss.broadcast({
    uuid: connection.transaction.uuid,
    queue: {
      classy: 'bg_green',
      title: msg,
    },
  })
  next()
}

// Connection-phase results update connection-level cells (and may emit several
// broadcasts), so they're handled here rather than via the plugin registry. A
// handler returns true when it consumed the result; false falls through to the
// registry's default rendering.
const phase_handlers = {
  local(uuid, r) {
    if (!r.port) return false
    wss.broadcast({ uuid, local_port: { newval: r.port } })
    if (r.port === 465) wss.broadcast({ uuid, tls: { classy: 'bg_green' } })
    return true
  },
  remote(uuid, r) {
    if (!r.ip) return false
    wss.broadcast(display.format_remote_host(uuid, r))
    return true
  },
  helo(uuid, r) {
    if (!r.host) return false
    wss.broadcast(display.format_helo(uuid, r))
    return true
  },
  reset(uuid, r) {
    if (!r.duration) return false
    wss.broadcast({ uuid, queue: { newval: r.duration.toFixed(1) } })
    return true
  },
  disconnect(uuid, r) {
    if (!r.duration) return false
    this.sticky_severity?.delete(base_uuid(uuid))
    wss.broadcast({
      uuid,
      queue: { newval: r.duration.toFixed(1) },
      local_port: { classy: 'bg_white', title: 'disconnected' },
    })
    return true
  },
  'queue/smtp_forward'(uuid, r) {
    if (r.pass) {
      wss.broadcast({ uuid, 'queue/smtp_forward': { classy: 'bg_green' } })
    }
    return true
  },
  outbound(uuid) {
    wss.broadcast({ uuid, queue: { classy: 'bg_green' } })
    return true
  },
}

// the disconnect result from pubsub also clears it, but can be lost
export function clear_sticky(next, connection) {
  this.sticky_severity?.delete(connection.uuid)
  next()
}

export function shutdown() {
  if (this.pubsub?.isOpen) {
    this.pubsub.quit().catch((err) => this.logerror(err.message))
  }
}

// node-redis retries a failed connect forever, so startup waits this long for
// the subscription, then lets it finish in the background
const PUBSUB_STARTUP_WAIT_MS = 5000

export async function redis_subscribe_all_results(next) {
  if (this.pubsub?.isOpen) return next()

  this.pubsub = redis.createClient({
    ...this.redisCfg.pubsub,
    socket: {
      ...this.redisCfg.pubsub?.socket,
      // retry indefinitely so a transient network drop never crashes Haraka
      reconnectStrategy: (retries) => Math.min(retries * 100, 5000),
    },
  })
  this.pubsub.on('error', (err) => {
    this.logerror(err.message)
  })

  let timer
  const waited = new Promise((resolve) => {
    timer = setTimeout(resolve, PUBSUB_STARTUP_WAIT_MS)
  })
  await Promise.race([this.subscribe_results(), waited])
  clearTimeout(timer)
  next()
}

export async function subscribe_results() {
  const { pubsub } = this
  try {
    await pubsub.connect()
  } catch (err) {
    this.logerror(`pubsub connect failed: ${err.message}`)
    if (this.pubsub === pubsub) this.pubsub = null
    return
  }

  try {
    await pubsub.pSubscribe('result-*', (message, channel) =>
      this.on_result(message, channel),
    )
    this.logdebug('pSubscribed to result-*')
  } catch (err) {
    this.logerror(`pubsub pSubscribe failed: ${err.message}`)
  }
}

/**
 * Broadcasts a result published on a result-* channel to the watchers.
 * @param {string} message
 * @param {string} channel
 */
export function on_result(message, channel) {
  const match = /result-([A-F0-9\-.]+)$/.exec(channel) // uuid
  if (!match) {
    this.logerror('pattern: result-*')
    return
  }

  let m
  try {
    m = JSON.parse(message)
  } catch {
    this.logerror(`garbage was published on ${channel}`)
    return
  }

  if (typeof m?.result !== 'object' || m.result === null) {
    this.logerror(`garbage was published on ${channel}: ${m?.result}`)
    return
  }

  if (this.cfg.ignore[m.result.ip] !== undefined) return

  const uuid = match[1]

  const phase = phase_handlers[m.plugin]
  if (phase && phase.call(this, uuid, m.result)) return

  // cross-plugin cells (e.g. karma asn_score -> asn) light up even when the
  // result is dropped for its own cell
  const cells = display.extra_cells(m.plugin, m.result)
  if (!display.should_drop(m.plugin, m.result)) {
    cells[display.get_plugin_name(m.plugin)] = display.format_result(
      m.plugin,
      m.result,
    )
  }
  stick_severity(this, uuid, cells)

  if (Object.keys(cells).length) wss.broadcast({ uuid, ...cells })
}

// re-exported from the display registry for tests and backward compatibility
export {
  get_plugin_name,
  format_result as format_any,
  format_result,
  format_recipient,
  format_default,
  format_fcrdns,
  format_asn,
  format_p0f,
  format_bounce,
  format_helo,
  format_remote_host,
  format_results,
  get_class,
  get_title,
} from './plugins.js'
