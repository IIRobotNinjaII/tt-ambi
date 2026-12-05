// TizenTube + ambilight loader.
// The patched TizenTube Cobalt app loads this file instead of the official script.
// 1. Loads the official TizenTube script, unchanged (it keeps updating as usual).
// 2. Tells the ambilight hub on the home PC which video is playing and where, about once
//    a second. If the PC is off, those requests just fail; nothing else is affected.
(function () {
  var HUB = "http://192.168.1.42:8765/api/tt";

  var url = "https://cdn.jsdelivr.net/npm/@foxreis/tizentube/dist/userScript.js?v=" + Date.now();
  // YouTube's page requires Trusted Types for script URLs (any policy name is allowed)
  if (window.trustedTypes && trustedTypes.createPolicy) {
    try {
      url = trustedTypes.createPolicy("ambi-tt", { createScriptURL: function (u) { return u; } })
        .createScriptURL(url);
    } catch (e) {}
  }
  var s = document.createElement("script");
  s.src = url;
  (document.head || document.documentElement).appendChild(s);

  function videoId() {
    try {
      var p = document.querySelector(".html5-video-player");
      var d = p && p.getVideoData && p.getVideoData();
      if (d && d.video_id) return d.video_id;
    } catch (e) {}
    var m = /[?&]v=([\w-]{11})/.exec(location.hash || location.search || "");
    return m ? m[1] : "";
  }

  function report() {
    var v = document.querySelector("video");
    var id = videoId();
    if (!v || !id || !v.duration) return;
    var q = "?how=state&v=" + id +
      "&t=" + v.currentTime.toFixed(2) +
      "&dur=" + v.duration.toFixed(1) +
      "&paused=" + (v.paused || v.ended ? 1 : 0) +
      "&rate=" + (v.playbackRate || 1) +
      "&r=" + Date.now();
    try { fetch(HUB + q, { mode: "no-cors" }).catch(function () {}); } catch (e) {}
  }

  setInterval(report, 1000);
})();
