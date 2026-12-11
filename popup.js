const $ = (id) => document.getElementById(id);

function toggle() {
  $("customBox").classList.toggle("hidden", $("mode").value !== "custom");
  $("manualBox").classList.toggle("hidden", $("mode").value !== "manual");
}

chrome.storage.sync.get(TVR_DEFAULTS).then((cfg) => {
  $("mode").value = cfg.mode === "manual" ? "manual" : "custom";
  $("brand").value = cfg.brand;
  $("model").value = cfg.model;
  $("manualUA").value = cfg.manualUA || tvrBuildUA(cfg);
  $("quality").value = String(cfg.quality);
  $("fullscreen").checked = !!cfg.fullscreen;
  toggle();
});

$("mode").addEventListener("change", toggle);

$("save").addEventListener("click", async () => {
  await chrome.storage.sync.set({
    mode: $("mode").value,
    brand: $("brand").value,
    model: $("model").value,
    manualUA: $("manualUA").value,
    quality: Number($("quality").value),
    fullscreen: $("fullscreen").checked
  });
  $("ok").textContent = "Guardado ✔ YouTube TV se recarga solo";
});

$("open").addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "openTV" });
  window.close();
});
