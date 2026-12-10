// Corre dentro de la página: hace que el JavaScript de YouTube vea el User-Agent de TV.
(() => {
  let ua = null;
  try { ua = localStorage.getItem("__tvremota_ua"); } catch (e) {}
  if (!ua) return;
  const def = (obj, prop, value) => {
    try { Object.defineProperty(obj, prop, { get: () => value, configurable: true }); } catch (e) {}
  };
  def(Navigator.prototype, "userAgent", ua);
  def(Navigator.prototype, "appVersion", ua.replace(/^Mozilla\//, ""));
  def(Navigator.prototype, "userAgentData", undefined);
})();
