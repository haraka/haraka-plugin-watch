import * as watch from 'haraka-plugin-watch'

const name: string = watch.get_plugin_name('connect.fcrdns')

const hooks: Array<(...args: any[]) => unknown> = [
  watch.register,
  watch.hook_init_http,
  watch.hook_init_wss,
  watch.redis_subscribe_all_results,
  watch.w_deny,
  watch.queue_ok,
]

// @ts-expect-error get_plugin_name takes a plugin name
watch.get_plugin_name()

export { name, hooks }
