// Pasa la configuración a localStorage para que page_ua.js la lea de forma
// sincrónica antes de que cargue YouTube. Si algo cambió, recarga una vez.
const TVR_KEY = "__tvremota_cfg";
const TVR_RELOADED = "__tvremota_reloaded";

async function tvrSync() {
  const cfg = await chrome.storage.sync.get(TVR_DEFAULTS);
  const data = { ua: tvrBuildUA(cfg), quality: Number(cfg.quality) || 0 };
  let prev = {};
  try { prev = JSON.parse(localStorage.getItem(TVR_KEY) || "{}"); } catch (e) {}
  localStorage.setItem(TVR_KEY, JSON.stringify(data));
  localStorage.removeItem("__tvremota_ua"); // clave de la versión anterior

  const changed = prev.ua !== data.ua || prev.quality !== data.quality;
  if (!changed) {
    sessionStorage.removeItem(TVR_RELOADED);
  } else if (!sessionStorage.getItem(TVR_RELOADED)) {
    sessionStorage.setItem(TVR_RELOADED, "1");
    location.reload();
  }
}

tvrSync();
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync") tvrSync();
});
