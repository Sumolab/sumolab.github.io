/* Trang vỏ SUMO (12/12/2026): mở app Apps Script qua tên miền công ty, không phụ thuộc tài khoản Google đang đăng nhập.
   Tải giao diện bằng <exec>?vo=1 và thay google.script.run bằng fetch POST – đều KHÔNG kèm cookie Google. */
(function () {
  var EXEC = window.VO_EXEC;
  function cai(EXEC) {
    function goi(fn, args) {
      return fetch(EXEC, { method: 'POST', credentials: 'omit', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args }) })
        .then(function (r) { if (!r.ok) throw new Error('Máy chủ trả lỗi ' + r.status); return r.json(); })
        .then(function (o) { if (o.e) throw new Error(o.e); return o.r; });
    }
    function runner(ok, no, uo) {
      return new Proxy({}, { get: function (_, k) {
        if (k === 'withSuccessHandler') return function (f) { return runner(f, no, uo); };
        if (k === 'withFailureHandler') return function (f) { return runner(ok, f, uo); };
        if (k === 'withUserObject') return function (o) { return runner(ok, no, o); };
        if (typeof k !== 'string') return undefined;
        return function () {
          var a = Array.prototype.slice.call(arguments);
          goi(k, a).then(function (r) { if (ok) ok(r, uo); }, function (e) {
            if (/Failed to fetch|NetworkError|Load failed/i.test(e && e.message)) e = new Error('Mất kết nối mạng – vui lòng thử lại.');
            if (no) no(e, uo); else console.error(e);
          });
        };
      } });
    }
    function viTri() {
      var q = new URLSearchParams(location.search), p = {}, ps = {};
      q.forEach(function (v, k) { if (!(k in p)) p[k] = v; (ps[k] = ps[k] || []).push(v); });
      return { parameter: p, parameters: ps, hash: location.hash.replace(/^#/, '') };
    }
    function datQ(params, hash) {
      var q = new URLSearchParams(); Object.keys(params || {}).forEach(function (k) { [].concat(params[k]).forEach(function (v) { q.append(k, v); }); });
      var s = q.toString(); return location.pathname + (s ? '?' + s : '') + (hash ? '#' + hash : '');
    }
    window.google = window.google || {};
    google.script = {
      get run() { return runner(); },
      url: { getLocation: function (cb) { setTimeout(function () { cb(viTri()); }, 0); } },
      history: {
        push: function (st, p, h) { history.pushState(st, '', datQ(p, h)); },
        replace: function (st, p, h) { history.replaceState(st, '', datQ(p, h)); },
        setChangeHandler: function (f) { window.addEventListener('popstate', function (ev) { var l = viTri(); l.state = ev.state; f(l); }); }
      },
      host: { close: function () { window.close(); }, setHeight: function () {}, setWidth: function () {}, editor: { focus: function () {} }, origin: location.origin }
    };
  }
  cai(EXEC);
  var q = location.search ? location.search.slice(1) + '&' : '';
  fetch(EXEC + '?' + q + 'vo=1', { credentials: 'omit', redirect: 'follow' })
    .then(function (r) { if (!r.ok) throw new Error('Máy chủ trả lỗi ' + r.status); return r.json(); })
    .then(function (o) {
      if (o.e) throw new Error(o.e);
      var them = '<script>(' + cai.toString() + ')(' + JSON.stringify(EXEC) + ');<\/script>';
      them += '<link rel="icon" type="image/png" href="/sumo-32.png"><link rel="apple-touch-icon" href="/sumo-180.png">';
      var html = String(o.html);
      html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, function (m) { return m + them; }) : them + html;
      if (!/name=["']viewport/i.test(html)) html = html.replace(/<head[^>]*>/i, function (m) { return m + '<meta name="viewport" content="width=device-width, initial-scale=1">'; });
      document.open(); document.write(html); document.close();
      if (o.title) document.title = o.title;
    })
    .catch(function (e) {
      var d = document.getElementById('vo-tai');
      if (d) d.innerHTML = '<b>Chưa mở được hệ thống.</b><br>' + String(e && e.message || e).replace(/</g, '&lt;') + '<br><br><button onclick="location.reload()" style="padding:8px 16px;border:0;border-radius:8px;background:#054779;color:#fff;font-size:15px">Thử lại</button>';
    });
})();
