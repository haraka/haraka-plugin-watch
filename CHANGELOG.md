# Changelog

The format is based on [Keep a Changelog](https://keepachangelog.com/).

### Unreleased

### [3.0.0] - 2026-12-06

- change: convert to ESM, require Node 24+
- change: exports map; no deep imports
- feat: .d.ts generated from JSDoc
- dep: haraka-plugin-redis 3
- fix: startup continues while redis is down
- fix: ignore malformed pubsub messages
- fix: clear sticky severity on disconnect
- fix: DENYSOFTDISCONNECT shows as soft
- fix: broadcast the watcher count on close
- fix: skip queue_ok when the txn is gone

### [2.2.4] - 2026-06-28

- fix: prevent Redis pubsub connection drop from crashing Haraka

### [2.2.3] - 2026-06-16

- fix: correctly handle deny when there is no uuid

### [2.2.2] - 2026-06-16

- fix: correctly handle uuid when there is no trx uuid

### [2.2.1] - 2026-06-12

- fix: paint the queue cell yellow on a deferral (denysoft)
- add helo.checks to default sticky cells (#79)

### [2.2.0] - 2026-06-09

- feat: add sticky cells, track worst per-conn plugin score (#76)
- fix: add SRI integrity hash to jQuery CDN script
- fix: use text nodes / .text() for WS msg, watchers, and pi names
- fix: render a zero watcher count instead of leaving a stale value
- fix: paint helo.checks green when all tests pass (#77)
- fix: ignore connection reset

### [2.1.0] - 2026-06-01

- security(client): escape payload fields before building HTML
  - use `.text()` for cell values
- security(client): resolve cell selectors via `.find()`
- fix(client): derive WebSocket scheme from page protocol (ws/wss)
- feat(client): Empty Table fades rows bottom-up, sparing live connections
- refactor(client): move all behavior into client.js
- fix(client): initialize the hint popover on DOM ready
- chore(html): remove the unused login dialog and stale reconnect hint
- refactor: drive result rendering from a plugin registry
- refactor: flatten get_class into small early-return helpers (cuts qlty smells)
- feat: color the asn cell by karma's asn_score (light green/red)
- fix: color access by ACL hit; soft fails (e.g. invalid domain) are yellow
- fix: color spamassassin by `score` (was `hits`)
- fix(p0f): show the OS color on the cell
- fix: keep the port lit on deny; only disconnect clears it
- fix: scale spamassassin/rspamd color by score
- doc: add Security section noting watch has no access control
- test: cover hooks, result handler and format branches (62% -> 97%)
- test: refactored against test-fixtures 1.7.0
- style: replace `wss.clients.forEach` with for..of in `hook_init_wss`

### [2.0.9] - 2026-03-17

- style(client): use more camelCase
- es6: replace ancient AJAX methods with fetch
- es6: forEach -> for ... of
- ci: updated shared workflows
- deps: bump versions to latest
- css: grouped styles by purpose

### [2.0.8] - 2025-02-09

- asn: don't log empty update
- asn: add asn.net as the HTML title

### [2.0.7] - 2025-01-26

- html: bump jquery asset versions, add integrity
- doc(CHANGELOG): fix two URLs
- prettier: move config into package.json
- dep(eslint): upgrade to v9

### [2.0.6] - 2024-11-08

- fix missing error handler on redis client, #67

### [2.0.5] - 2024-10-22

- html/client: updated dnsbl -> dns-list
- deps version bumps:
  - redis 4.7.0
  - ws 8.18.0
- populate [files] in package.json. Delete .npmignore.
- dep: eslint-plugin-haraka -> @haraka/eslint-config
- doc: renamed Changes -> CHANGELOG
- doc: added CONTRIBUTORS.md
- lint: remove duplicate / stale rules from .eslintrc

### [2.0.4] - 2023-12-29

- feat(ignore): ignore configured IPs (useful to suppress monitoring)
- feat(dns-list): added plugin config
- eslint prefer-template #53

### 2.0.3 - 2023-12-12

- deps: bump versions
- ci: test on node 18 & 20 (was 14 & 16)
- rename data.uribl -> uribl

### 2.0.2 - 2022-05-27

- dep: depend directly on redis

### 2.0.1 - 2022-05-27

- fix: plugin.redis_subscribe_pattern is now async

### 2.0.0 - 2022-05-25

- dep(pi-redis): 1 -> 2
- dep(eslint): v6 -> 8
- dep(tipsy): jquery.tipsy 1.0.2 -> 1.3.1
- dep(jquery): 1.10 -> 3.6
- dep(ws): 7.5.7 -> 8
- chore(ci): consolidate CI jobs to ci.yml
- chore(ci): add publish & codeql actions
- chore(client): replace string concat with interp

### 1.0.15 - 2021-01-15

- check that connection.remote exists before accessing
- client: string concat -> es6 interpolated strings

### 1.0.14 - 2020-07-30

- rename data.headers -> headers
- update tipsy.js

### 1.0.13 - 2019-05-22

- update WS to v6.1.2
- es6 updates #26, #27
- dmarc: add support #37
- tls: light up for port 465 #37

### 1.0.12 - 2017-09-11

- update for qmd rename #22
- coalesce outbound to queue #22

### 1.0.11 - 2017-07-30

- update broadcast syntax to be compatible with ws > 1
- some ES6 syntax updates (var/let, arrow funcs)
- remove async dependency (unused)

### 1.0.10 - 2017-06-26

- revert #14, it breaks current and future Haraka deployments

### 1.0.9 - 2017-06-16

- eslint 4 compat fixes

### 1.0.8 - 2017-06-08

- handle malformed haraka results
- enable haraka-results publishing #14

### 1.0.7 - 2017-03-31

- add default config/watch.ini file
- add config section to README
- add repo badges
- remove legacy "walk the connection/transaction to find results" code
- replace some function () { calls with arrow functions
- handle smtp_forward recipient validation results
- collapse dkim sign/verify to a single field

### 1.0.6 - 2017-01-25

- plugins w/o pass results are now light grey (was light green)

### 1.0.5 - 2017-01-24

- added plugin known-senders
- removed grunt

### 1.0.4 - 2017-01-01

- lint fixes

### 1.0.3 - 2016-10-25

- set logs URLs to open in new browser window

### Oct 23 22:23:57 2016

- add new names of plugins published to npm

### Oct 10 20:26:45 2016

- enable more data plugins by default

### Oct 10 19:33:41 2016

- add start of test suite

### Oct 8 23:28:07 2016

- initial import

[2.0.0]: https://github.com/haraka/haraka-plugin-watch/releases/tag/2.0.0
[2.0.1]: https://github.com/haraka/haraka-plugin-watch/releases/tag/2.0.1
[2.0.2]: https://github.com/haraka/haraka-plugin-watch/releases/tag/2.0.2
[2.0.3]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v2.0.3
[2.0.4]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v2.0.4
[2.0.5]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v2.0.5
[2.0.6]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v2.0.6
[2.0.7]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v2.0.7
[2.0.8]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v2.0.8
[2.0.9]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v2.0.9
[2.1.0]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v2.1.0
[2.2.0]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v2.2.0
[2.2.1]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v2.2.1
[2.2.2]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v2.2.2
[2.2.3]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v2.2.3
[2.2.4]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v2.2.4
[3.0.0]: https://github.com/haraka/haraka-plugin-watch/releases/tag/v3.0.0
