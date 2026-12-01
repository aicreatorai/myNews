/* 客户端面试题库 · 离线缓存 Service Worker
   策略：进入题库自动缓存全部试题；缓存按版本号分区（CACHE_NAME 一变即整体换新）。
   进度通过 postMessage 汇报给页面；分批缓存，单项失败不影响其他。 */
var CACHE_NAME = 'iq-questions-v2';
var MANIFEST = 'assets/manifest.json';
var BATCH = 12;
var running = false;
var stat = { done: 0, total: 0, failed: 0, running: false, ts: 0, error: '' };

function abs(u) { return new URL(u, self.registration.scope).href; }

function broadcast(extra) {
  var msg = { type: 'IQ_CACHE_MSG', status: stat };
  if (extra) for (var k in extra) msg[k] = extra[k];
  self.clients.matchAll({ includeUncontrolled: true, type: 'window' }).then(function (list) {
    list.forEach(function (c) { try { c.postMessage(msg); } catch (e) {} });
  });
}

// 安装即激活，不做重活（重活由页面指令触发，分批进行）
self.addEventListener('install', function (e) { self.skipWaiting(); });

// 激活时清掉旧版本缓存：页面内容已更新，旧缓存必须作废，否则手机端一直看到老版式
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE_NAME && k.indexOf('iq-questions-') === 0) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

// 同源 GET：只查当前版本缓存，未命中则联网并顺手写入缓存
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u;
  try { u = new URL(req.url); } catch (err) { return; }
  if (u.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { cacheName: CACHE_NAME }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});

self.addEventListener('message', function (e) {
  var d = e.data || {};
  if (d.type === 'IQ_CACHE_START') startCache();
  else if (d.type === 'IQ_CACHE_STATUS') broadcast();
});

function startCache() {
  if (running) { broadcast(); return; }   // 去重：已在跑则只汇报进度
  running = true;
  stat = { done: 0, total: 0, failed: 0, running: true, ts: Date.now(), error: '' };
  var cache;
  caches.open(CACHE_NAME).then(function (c) {
    cache = c;
    return fetch(abs(MANIFEST), { cache: 'no-store' });
  }).then(function (r) {
    if (!r.ok) throw new Error('manifest HTTP ' + r.status);
    return r.json();
  }).then(function (list) {
    stat.total = list.length;
    return cache.keys().then(function (keys) {
      var have = {};
      keys.forEach(function (k) { have[k.url] = 1; });
      var todo = [], already = 0;
      list.forEach(function (p) {
        if (have[abs(p)]) already++; else todo.push(p);
      });
      stat.done = already;
      broadcast();
      var i = 0;
      function next() {
        if (i >= todo.length) {
          running = false; stat.running = false; stat.ts = Date.now();
          broadcast({ finished: true });
          return;
        }
        var batch = todo.slice(i, i + BATCH);
        i += BATCH;
        Promise.all(batch.map(function (p) {
          var url = abs(p);
          return fetch(url, { cache: 'no-store' }).then(function (res) {
            if (!res.ok) throw new Error(res.status);
            return cache.put(url, res.clone());
          }).then(function () { stat.done++; }, function () { stat.failed++; });
        })).then(function () {
          broadcast();
          next();
        });
      }
      next();
    });
  }).catch(function (err) {
    running = false; stat.running = false; stat.error = String(err);
    broadcast({ finished: true });
  });
}
