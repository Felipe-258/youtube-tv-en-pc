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
  toggle();
});

$("mode").addEventListener("change", toggle);

$("save").addEventListener("click", async () => {
  await chrome.storage.sync.set({
    mode: $("mode").value,
    brand: $("brand").value,
    model: $("model").value,
    manualUA: $("manualUA").value
  });
  $("ok").textContent = "Guardado ✔ Recargá youtube.com/tv";
});

$("open").addEventListener("click", () => {
  chrome.tabs.create({ url: "https://www.youtube.com/tv" });
});
