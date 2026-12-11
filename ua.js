// Arma el User-Agent según la configuración.
const TVR_DEFAULTS = {
  mode: "custom",          // "custom" | "manual"
  brand: "MiCasa",
  model: "PC de la tele",
  manualUA: "",
  quality: 1080,           // calidad por defecto: 0 = automática
  fullscreen: true         // abrir YouTube TV en pantalla completa
};

function tvrClean(s, fallback) {
  // Sin comas, paréntesis ni barras: romperían el formato del User-Agent.
  const out = String(s || "").replace(/[(),/;]/g, " ").replace(/\s+/g, " ").trim();
  return out || fallback;
}

function tvrBuildUA(cfg) {
  const c = Object.assign({}, TVR_DEFAULTS, cfg || {});
  if (c.mode === "manual" && c.manualUA.trim()) return c.manualUA.trim();
  const brand = tvrClean(c.brand, "MiCasa");
  const model = tvrClean(c.model, "PC de la tele");
  const integrator = brand.replace(/[^A-Za-z0-9]/g, "") || "MiCasa";
  // Formato de User-Agent de Cobalt (el motor de YouTube en TVs):
  // ..., Integrador_Chipset_Año/Firmware (Marca, Modelo, Conexión)
  return (
    "Mozilla/5.0 (X11; Linux x86_64) Cobalt/25.lts.30.1034943-gold (unlike Gecko) " +
    "v8/12.4.254.21-jit gles Starboard/16, " +
    integrator + "_PC_2026/1.0 (" + brand + ", " + model + ", Wired)"
  );
}
