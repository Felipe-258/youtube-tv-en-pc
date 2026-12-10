// Copia el User-Agent elegido a localStorage para que page_ua.js lo lea
// de forma sincrónica antes de que cargue YouTube. Si cambió, recarga una vez.
(async () => {
  const { currentUA } = await chrome.storage.local.get("currentUA");
  if (!currentUA) return;
  const KEY = "__tvremota_ua";
  const prev = localStorage.getItem(KEY);
  if (prev !== currentUA) {
    localStorage.setItem(KEY, currentUA);
    if (!sessionStorage.getItem("__tvremota_reloaded")) {
      sessionStorage.setItem("__tvremota_reloaded", "1");
      location.reload();
    }
  }
})();
