// Hostinger (LiteSpeed lsnode) entry: logs startup diagnostics and errors, then boots the Next standalone server.
const http = require('http');
const log = (...a) => console.log('[hostinger]', ...a);
process.on('uncaughtException', (e) => log('uncaughtException', e && e.stack));
process.on('unhandledRejection', (e) => log('unhandledRejection', e && e.stack));
process.on('exit', (c) => log('exit', c, JSON.stringify(process.memoryUsage())));
for (const s of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(s, () => { log('signal', s); process.exit(0); });
const origListen = http.Server.prototype.listen;
http.Server.prototype.listen = function (...args) {
  log('listen', JSON.stringify(args.filter((a) => typeof a !== 'function')));
  this.on('request', (req) => log('req', req.method, req.headers.host, req.url));
  this.on('error', (e) => log('server error', e && e.stack));
  return origListen.apply(this, args);
};
log('node', process.version, 'PORT', process.env.PORT, 'cwd', process.cwd(), 'mem', JSON.stringify(process.memoryUsage()));
require('./.next/standalone/server.js');
