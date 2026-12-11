// Corre dentro de la página, antes que YouTube.
(() => {
  const KEY = "__tvremota_cfg";
  const readCfg = () => {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  };
  const cfg = readCfg();
  const def = (obj, prop, getter) => {
    try { Object.defineProperty(obj, prop, { get: getter, configurable: true }); } catch (e) {}
  };

  // 1) User-Agent de TV, para que el JavaScript de YouTube también vea una tele.
  if (cfg.ua) {
    def(Navigator.prototype, "userAgent", () => cfg.ua);
    def(Navigator.prototype, "appVersion", () => cfg.ua.replace(/^Mozilla\//, ""));
    def(Navigator.prototype, "userAgentData", () => undefined);
  }

  // 2) Resolución de pantalla. YouTube TV limita la calidad según el tamaño de
  //    pantalla que detecta (por eso a veces se queda en 480p). Le informamos
  //    al menos 1080p, o más si elegiste 1440p/2160p.
  const q = Number(cfg.quality) || 0;
  const H = q >= 1440 ? q : 1080;
  const W = Math.round((H * 16) / 9);
  if (screen.height < H) {
    def(Screen.prototype, "width", () => W);
    def(Screen.prototype, "height", () => H);
    def(Screen.prototype, "availWidth", () => W);
    def(Screen.prototype, "availHeight", () => H);
  }
  const dprDesc =
    Object.getOwnPropertyDescriptor(Window.prototype, "devicePixelRatio") ||
    Object.getOwnPropertyDescriptor(window, "devicePixelRatio");
  const realDPR = () => (dprDesc && dprDesc.get ? dprDesc.get.call(window) : 1);
  def(window, "devicePixelRatio", () =>
    Math.max(realDPR(), H / (window.innerHeight || H))
  );

  // 3) Formatos de video. YouTube TV consulta códecs con parámetros propios de
  //    las teles (width, height, framerate, eotf...). Chromium no los entiende y
  //    puede contestar "no" y dejar solo calidades bajas. Acá se responde con
  //    el códec real y se descarta HDR.
  const MS = window.MediaSource;
  if (MS && MS.isTypeSupported) {
    const orig = MS.isTypeSupported.bind(MS);
    MS.isTypeSupported = function (type) {
      try {
        const parts = String(type).split(";");
        const p = {};
        parts.slice(1).forEach((s) => {
          const i = s.indexOf("=");
          if (i > 0) p[s.slice(0, i).trim().toLowerCase()] = s.slice(i + 1).trim().replace(/"/g, "");
        });
        if (p.eotf && /smpte2084|arib/i.test(p.eotf)) return false;
        if (p.height && Number(p.height) > 2160) return false;
        if (p.width && Number(p.width) > 3840) return false;
        if (p.framerate && Number(p.framerate) > 60) return false;
        const base = [parts[0]].concat(parts.slice(1).filter((s) => /^\s*codecs\s*=/i.test(s)));
        return orig(base.join(";"));
      } catch (e) {
        return orig(type);
      }
    };
  }

  // 4) Calidad por defecto: se aplica una vez por video, así después podés
  //    cambiarla desde el teléfono sin que la extensión te la pise.
  const HEIGHTS = { highres: 4320, hd2880: 2880, hd2160: 2160, hd1440: 1440, hd1080: 1080, hd720: 720, large: 480, medium: 360, small: 240, tiny: 144 };
  let doneKey = null;
  let seenKey = null;
  let tries = 0;
  setInterval(() => {
    const want = Number(readCfg().quality) || 0;
    if (!want) return;
    const pl = document.querySelector("#movie_player, .html5-video-player");
    if (!pl || typeof pl.getAvailableQualityLevels !== "function") return;
    const vd = typeof pl.getVideoData === "function" ? pl.getVideoData() || {} : {};
    const key = (vd.video_id || "") + "|" + want;
    if (key === doneKey) return;
    if (key !== seenKey) { seenKey = key; tries = 0; }

    const levels = (pl.getAvailableQualityLevels() || []).filter((l) => HEIGHTS[l]);
    if (!levels.length) return;
    const target = levels
      .filter((l) => HEIGHTS[l] <= want)
      .sort((a, b) => HEIGHTS[b] - HEIGHTS[a])[0] || levels.sort((a, b) => HEIGHTS[a] - HEIGHTS[b])[0];

    try {
      if (typeof pl.setPlaybackQualityRange === "function") pl.setPlaybackQualityRange(target, target);
      if (typeof pl.setPlaybackQuality === "function") pl.setPlaybackQuality(target);
    } catch (e) {}

    tries++;
    const current = typeof pl.getPlaybackQuality === "function" ? pl.getPlaybackQuality() : target;
    if (current === target || tries >= 15) doneKey = key;
  }, 1000);
})();
