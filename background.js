importScripts("ua.js");

const TV_URL = "https://www.youtube.com/tv";
const TV_MATCH = ["*://www.youtube.com/tv*", "*://youtube.com/tv*"];

async function apply() {
  const cfg = await chrome.storage.sync.get(TVR_DEFAULTS);
  const ua = tvrBuildUA(cfg);
  await chrome.storage.local.set({ currentUA: ua });

  const remove = [
    "sec-ch-ua", "sec-ch-ua-mobile", "sec-ch-ua-platform",
    "sec-ch-ua-full-version-list", "sec-ch-ua-model", "sec-ch-ua-platform-version"
  ].map((header) => ({ header, operation: "remove" }));

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [1],
    addRules: [{
      id: 1,
      priority: 1,
      action: {
        type: "modifyHeaders",
        requestHeaders: [{ header: "user-agent", operation: "set", value: ua }, ...remove]
      },
      condition: {
        urlFilter: "||youtube.com/tv",
        resourceTypes: ["main_frame", "sub_frame"]
      }
    }]
  });
}

// Abre YouTube TV (o reutiliza la pestaña si ya está abierta), en pantalla completa si corresponde.
async function openTV() {
  const { fullscreen } = await chrome.storage.sync.get(TVR_DEFAULTS);
  const tabs = await chrome.tabs.query({ url: TV_MATCH });

  if (tabs.length) {
    const tab = tabs[0];
    await chrome.tabs.update(tab.id, { active: true });
    const win = await chrome.windows.get(tab.windowId);
    await chrome.windows.update(tab.windowId, fullscreen ? { focused: true, state: "fullscreen" } : { focused: true });
    // Si cambió el tamaño de la ventana, recargar para que YouTube detecte la resolución nueva.
    if (fullscreen && win.state !== "fullscreen") setTimeout(() => chrome.tabs.reload(tab.id), 800);
    return;
  }
  await chrome.windows.create({ url: TV_URL, focused: true, state: fullscreen ? "fullscreen" : "maximized" });
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === "openTV") openTV();
});

chrome.runtime.onInstalled.addListener(apply);
chrome.runtime.onStartup.addListener(apply);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync") apply();
});
